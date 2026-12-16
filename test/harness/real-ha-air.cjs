/**
 * real-ha-air: visual check of the air-quality parts, drawn inside a REAL Home Assistant
 * frontend page (see real-ha.cjs for why), fed with the made-up devices from ../fixtures.js:
 *   - a plain air purifier (the "fan" layout): full size and one row tall, in each state
 *   - a combined fan heater whose air and filter sensors sit on the hardware behind it
 *   - a kitchen-style column: a ducted unit (air read from the purifier beside it) above a
 *     one-row purifier card
 * In:  node test/harness/real-ha-air.cjs [out.png]   (HA_URL, HA_STATE, HA_THEME as in real-ha.cjs;
 *      HA_THEME = a theme name the test Home Assistant has, optional)
 * Out: a PNG. Nothing is sent to that Home Assistant.
 */
const path = require("path");
const { chromium } = require("playwright");

const OUT = process.argv[2] || "real-ha-air.png";
const HA_URL = process.env.HA_URL || "http://localhost:8123";
const HA_STATE = process.env.HA_STATE || "ha-state.json";
const HA_THEME = process.env.HA_THEME || "";
const BUNDLE = path.resolve(__dirname, "../../dist/climate-dial-card.js");

async function drawCards(fx) {
  const real = document.querySelector("home-assistant").hass;
  const fakeHass = (states, entities = {}, devices = {}) => {
    const hass = { ...real, states: {}, entities, devices, cards: [] };
    for (const [id, s] of Object.entries(states)) hass.states[id] = { entity_id: id, ...s };
    hass.callService = async () => {};
    return hass;
  };
  const with_ = (base, change) => { const st = structuredClone(base); change(st); return st; };
  const P = "fan.den_purifier";
  const pur = (change = () => {}) => fakeHass(with_(fx.purifier, change), fx.purifierEntities);
  const purAuto = pur((s) => { s[P].attributes.percentage = null; }); /* many purifiers report no speed on Auto */
  const purSpeed = pur((s) => { s[P].attributes.preset_mode = null; s[P].attributes.percentage = 67; });
  const purOff = pur((s) => { s[P].state = "off"; s[P].attributes.preset_mode = null; });
  const purSpeedModerate = pur((s) => { s[P].attributes.preset_mode = null; s[P].attributes.percentage = 33; s["sensor.den_purifier_pm2_5"].state = "22"; });
  const purDue = pur((s) => { s[P].attributes.percentage = null; s["sensor.den_purifier_filter_progress"].state = "6"; s["sensor.den_purifier_pm2_5"].state = "22"; });
  const heaterAll = { ...fx.combinedHeater, ...fx.combinedHeaterHardware };
  const heaterEnts = { ...fx.combinedHeaterEntities, ...fx.combinedHeaterHardwareEntities };
  const heater = (change = () => {}) => fakeHass(with_(heaterAll, change), heaterEnts, fx.combinedHeaterDevices);
  const heaterOff = heater((s) => { s["climate.nook_heater"].state = "off"; });
  const heaterHeat = heater((s) => { s["climate.nook_heater"].state = "heat"; });
  const kitchen = (change = () => {}) => fakeHass(with_({ ...fx.ducted, ...fx.purifier }, change), fx.purifierEntities);
  const ductedOff = kitchen((s) => { s["climate.hall_ac"].state = "off"; s["climate.hall_ac"].attributes.current_humidity = 52; });
  const ductedCool = kitchen();

  const purCfg = { entity: P, name: "Den", glow: false };
  const hallCfg = { entity: "climate.hall_ac", name: "Ground Floor", glow: false, air_sensors: ["sensor.den_purifier_pm2_5", "sensor.den_purifier_pm10"] };
  const nookCfg = { entity: "climate.nook_heater", name: "Nook", glow: false };
  const ROW = 56, GAP = 8;
  const h = (rows) => rows * ROW + (rows - 1) * GAP;

  // [title, [[config, hass, width, height] | column of them]]
  const rows = [
    ["Purifier, 2 rows (bedroom size, 9 columns of 36): Auto, Speed 2, Off, filter due + moderate air", [[purCfg, purAuto, 232, h(2)], [purCfg, purSpeed, 232, h(2)], [purCfg, purOff, 232, h(2)], [purCfg, purDue, 232, h(2)]]],
    ["Purifier, 1 row (kitchen size, 6 columns of 12): Auto, Speed 1 + moderate air, Off, filter due; last one after a tap on its name", [[{ ...purCfg, name: "Master Bedroom" }, purAuto, 232, h(1)], [{ ...purCfg, name: "Master Bedroom" }, purSpeedModerate, 232, h(1)], [purCfg, purOff, 232, h(1)], [purCfg, purDue, 232, h(1)], [purCfg, pur(), 232, h(1)]]],
    ["Kitchen column: ducted unit (air from the purifier) over the 1-row purifier  |  Fan heater with its own air + filter sensors: off (triptych), fan only, heating", [
      [[hallCfg, ductedOff, 232, h(4)], [purCfg, ductedOff, 232, h(1)]],
      [[hallCfg, ductedCool, 232, h(4)], [purCfg, ductedCool, 232, h(1)]],
      [nookCfg, heaterOff, 232, h(5)], [nookCfg, heater(), 232, h(5)], [nookCfg, heaterHeat, 232, h(5)],
    ]],
  ];

  const root = document.createElement("div");
  root.style.cssText = "position:fixed;inset:0;z-index:9999;background:var(--primary-background-color);padding:16px;overflow:auto;font-family:Roboto,sans-serif;color:var(--primary-text-color)";
  document.querySelector("home-assistant").shadowRoot.append(root);
  const place = (parent, [config, hass, width, height]) => {
    const box = document.createElement("div");
    box.style.cssText = `width:${width}px;height:${height}px;flex:none`;
    const card = document.createElement("climate-dial-card");
    card.setConfig(config);
    box.append(card);
    parent.append(box);
    hass.cards.push(card);
    card.hass = hass;
  };
  for (const [title, items] of rows) {
    const heading = document.createElement("div");
    heading.textContent = title;
    heading.style.cssText = "font-size:13px;margin:10px 0 6px";
    const row = document.createElement("div");
    row.style.cssText = "display:flex;gap:8px;align-items:flex-start";
    root.append(heading, row);
    for (const item of items) {
      if (Array.isArray(item[0])) {
        const col = document.createElement("div");
        col.style.cssText = `display:flex;flex-direction:column;gap:${GAP}px`;
        row.append(col);
        for (const sub of item) place(col, sub);
      } else place(row, item);
    }
  }
  await new Promise((r) => setTimeout(r, 2500));
  // Open the mode row on the fifth one-row purifier card (a tap on its name).
  const oneRow = [...root.querySelectorAll("climate-dial-card")].filter((c) => c.parentElement.style.height === `${h(1)}px`);
  oneRow[4]?.shadowRoot.querySelector(".header .info")?.click();
  await new Promise((r) => setTimeout(r, 600));
}

(async () => {
  const fx = await import(path.resolve(__dirname, "../fixtures.js"));
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2, storageState: HA_STATE });
  const page = await context.newPage();
  page.on("console", (m) => { if (m.type() === "error") console.log("page error:", m.text().slice(0, 300)); });
  await page.addInitScript((theme) => localStorage.setItem("selectedTheme", JSON.stringify(theme ? { theme, dark: true } : { dark: true })), HA_THEME);
  await page.goto(`${HA_URL}/lovelace/0`);
  await page.waitForFunction(() => window.loadCardHelpers && document.querySelector("home-assistant")?.hass?.states, null, { timeout: 30000 });
  await page.addScriptTag({ path: BUNDLE, type: "module" });
  await page.waitForFunction(() => customElements.get("climate-dial-card"));
  await page.evaluate(drawCards, JSON.parse(JSON.stringify(fx)));
  await page.screenshot({ path: OUT });
  await browser.close();
  console.log(`Saved ${OUT}`);
})();
