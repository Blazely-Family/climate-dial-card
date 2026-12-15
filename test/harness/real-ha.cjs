/**
 * real-ha: visual check. Draws the built card inside a REAL Home Assistant frontend page, fed
 * with the made-up devices from ../fixtures.js, and saves a screenshot. Use this (not stand-in
 * elements) to judge looks: the card is built from HA's own controls, and only a real HA
 * frontend draws them the way a dashboard will.
 * In:  node test/harness/real-ha.cjs [out.png]
 *      HA_URL    a test Home Assistant to borrow the frontend from (default http://localhost:8123)
 *      HA_STATE  Playwright storage-state file of a signed-in session on it (default ./ha-state.json)
 * Out: a PNG: the fan heater in each state, the other devices, and a narrow tablet-width row.
 * Nothing is sent to that Home Assistant: the cards get a copy of its hass object whose states
 * are the fixtures and whose callService only edits that copy, so the buttons work for clicking
 * around but control nothing.
 */
const path = require("path");
const { chromium } = require("playwright");

const OUT = process.argv[2] || "real-ha.png";
const HA_URL = process.env.HA_URL || "http://localhost:8123";
const HA_STATE = process.env.HA_STATE || "ha-state.json";
const BUNDLE = path.resolve(__dirname, "../../dist/climate-dial-card.js");

/** Runs in the page: builds fake hass objects and lays the cards out over the HA page. */
async function drawCards(fixtures) {
  const real = document.querySelector("home-assistant").hass;
  const { ducted, splitSystem, fanHeater, panelHeater } = fixtures;

  /** A hass copy whose states are `states`; callService edits the copy and redraws its cards. */
  const fakeHass = (states) => {
    const hass = { ...real, states: {}, cards: [] };
    for (const [id, s] of Object.entries(states)) hass.states[id] = { entity_id: id, ...s };
    const EDITS = {
      "climate.set_hvac_mode": (s, d) => { s.state = d.hvac_mode; },
      "climate.set_temperature": (s, d) => { s.attributes.temperature = d.temperature; },
      "climate.set_fan_mode": (s, d) => { s.attributes.fan_mode = d.fan_mode; },
      "climate.set_swing_mode": (s, d) => { s.attributes.swing_mode = d.swing_mode; },
      "climate.set_preset_mode": (s, d) => { s.attributes.preset_mode = d.preset_mode; },
      "fan.set_percentage": (s, d) => { s.attributes.percentage = d.percentage; s.attributes.preset_mode = null; s.state = d.percentage ? "on" : "off"; },
      "fan.set_preset_mode": (s, d) => { s.attributes.preset_mode = d.preset_mode; s.state = "on"; },
      "fan.turn_on": (s) => { s.state = "on"; },
      "fan.turn_off": (s) => { s.state = "off"; },
      "fan.oscillate": (s, d) => { s.attributes.oscillating = d.oscillating; },
      "fan.set_direction": (s, d) => { s.attributes.direction = d.direction; },
      "switch.turn_on": (s) => { s.state = "on"; },
      "switch.turn_off": (s) => { s.state = "off"; },
    };
    hass.callService = async (domain, service, data, target) => {
      const id = (target && target.entity_id) || data.entity_id;
      const old = hass.states[id];
      const edit = EDITS[`${domain}.${service}`];
      if (!old || !edit) return;
      const next = { ...old, attributes: { ...old.attributes } };
      edit(next, data);
      hass.states = { ...hass.states, [id]: next };
      for (const card of hass.cards) card.hass = hass;
    };
    return hass;
  };

  const heater = { entity: "climate.study_heater", fan_entity: "fan.study_heater", power_entity: "switch.study_heater_power", humidity_entity: "sensor.study_humidity", name: "Study Room" };
  const heaterWith = (change) => { const st = structuredClone(fanHeater); change(st); return fakeHass(st); };
  const heating = () => heaterWith((st) => { st["climate.study_heater"].state = "heat"; st["fan.study_heater"].attributes.preset_mode = null; st["fan.study_heater"].attributes.percentage = 50; });
  const fanOnly = () => heaterWith(() => {});
  const off = () => heaterWith((st) => { st["fan.study_heater"].state = "off"; st["switch.study_heater_power"].state = "off"; });
  const others = (change = () => {}) => { const st = structuredClone({ ...ducted, ...splitSystem, ...panelHeater }); change(st); return fakeHass(st); };
  const hallOff = () => others((st) => { st["climate.hall_ac"].state = "off"; });
  const loftHeat = () => others((st) => { st["climate.loft_ac"].state = "heat"; });
  const hall = { entity: "climate.hall_ac" };
  const loft = { entity: "climate.loft_ac" };

  // [title, card width, card height, [[config, hass, "open" to show the fan picker]]]
  const rows = [
    ["Fan heater: heating, fan only, off, fan picker open", 232, 330, [[heater, heating()], [heater, fanOnly()], [heater, off()], [heater, heating(), "open"]]],
    ["Other devices: ducted cooling, ducted off, split heating, panel heater, ducted fan picker open", 232, 330, [[hall, others()], [hall, hallOff()], [loft, loftHeat()], [{ entity: "climate.den_panel" }, others()], [hall, others(), "open"]]],
    ["Narrow (tablet) width", 184, 330, [[heater, heating()], [heater, fanOnly()], [heater, off()], [heater, heating(), "open"], [loft, loftHeat()], [loft, loftHeat(), "open"]]],
  ];

  const root = document.createElement("div");
  root.style.cssText = "position:fixed;inset:0;z-index:9999;background:var(--primary-background-color);padding:16px;overflow:auto;font-family:Roboto,sans-serif;color:var(--primary-text-color)";
  document.querySelector("home-assistant").shadowRoot.append(root);
  const toOpen = [];
  for (const [title, width, height, cards] of rows) {
    const heading = document.createElement("div");
    heading.textContent = title;
    heading.style.cssText = "font-size:13px;margin:10px 0 6px";
    const row = document.createElement("div");
    row.style.cssText = "display:flex;gap:8px;align-items:flex-start";
    root.append(heading, row);
    for (const [config, hass, open] of cards) {
      const box = document.createElement("div");
      box.style.cssText = `width:${width}px;height:${height}px`;
      const card = document.createElement("climate-dial-card");
      card.setConfig(config);
      box.append(card);
      row.append(box);
      hass.cards.push(card);
      card.hass = hass;
      if (open) toOpen.push(card);
    }
  }
  await new Promise((r) => setTimeout(r, 2500));
  for (const card of toOpen) card.shadowRoot.querySelector('[data-control="fan-button"]')?.click();
  await new Promise((r) => setTimeout(r, 900));
}

(async () => {
  const fixtures = await import(path.resolve(__dirname, "../fixtures.js"));
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1180, height: 1120 }, deviceScaleFactor: 2, storageState: HA_STATE });
  const page = await context.newPage();
  page.on("console", (m) => { if (m.type() === "error") console.log("page error:", m.text().slice(0, 300)); });
  await page.addInitScript(() => localStorage.setItem("selectedTheme", JSON.stringify({ dark: true })));
  await page.goto(`${HA_URL}/lovelace/0`); // a dashboard page, so HA loads its card helpers
  await page.waitForFunction(() => window.loadCardHelpers && document.querySelector("home-assistant")?.hass?.states, null, { timeout: 30000 });
  await page.addScriptTag({ path: BUNDLE, type: "module" });
  await page.waitForFunction(() => customElements.get("climate-dial-card"));
  await page.evaluate(drawCards, { ducted: fixtures.ducted, splitSystem: fixtures.splitSystem, fanHeater: fixtures.fanHeater, panelHeater: fixtures.panelHeater });
  await page.screenshot({ path: OUT });
  await browser.close();
  console.log(`Saved ${OUT}`);
})();
