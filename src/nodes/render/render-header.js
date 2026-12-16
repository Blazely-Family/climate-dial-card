/**
 * render-header: the top line of a plain fan (purifier) card, set like a tile card. Left to right:
 *   HA's own tile icon (ha-tile-icon, so themes shape and light it like a tile's) |
 *   the name on its own line (full width), and under it the state word ("Off", "Auto", "Sleep",
 *   "Manual") followed by the speed wedge (fan-gauge, the dial card's fan-button wedge) whenever
 *   the fan reports a speed, then on the same line "· Air good" and a filter icon only when a
 *   filter is due (all one flowing line, e.g. "Manual ◢ · Air good").
 * The state words rise in when they change. Pressing the icon turns the fan on or off. Pressing
 * the name asks for the mode row (handlers.openRow); the card only acts on it when it is one row
 * tall, where the header and the mode row take turns.
 * In:  create(handlers) with handlers.toggleFan(), handlers.openRow() (returns true when it opened)
 *      update(el, view) with view.name, view.look ({ word, icon }), view.air, view.filter,
 *      view.speedGauge, view.tone, view.running
 * Out: a div.header (the card shows it only on the "fan" layout)
 */
import { ICONS } from "../icons.js";
import { fanGauge, setFanGauge } from "./fan-gauge.js";

export function create(handlers) {
  const el = document.createElement("div");
  el.className = "header";
  el.innerHTML = `<ha-tile-icon class="fan-icon" data-control="fan-toggle"><ha-state-icon slot="icon"></ha-state-icon></ha-tile-icon>`
    + `<div class="info"><div class="name"></div><div class="words"><span class="word"></span>`
    + `<span class="aside"><span class="sep">·</span><span class="air"></span><ha-svg-icon class="filter-due"></ha-svg-icon></span></div></div>`;
  el.querySelector(".filter-due").path = ICONS.filter;
  el.querySelector(".word").after(fanGauge());
  const icon = el.querySelector("ha-tile-icon");
  icon.interactive = true;
  icon.addEventListener("click", (e) => e.stopPropagation()); /* the icon's own press, not a card tap */
  icon.addEventListener("action", (e) => { e.stopPropagation(); handlers.toggleFan(); });
  el.querySelector(".info").addEventListener("click", (e) => { if (handlers.openRow()) e.stopPropagation(); });
  return el;
}

export function update(el, view) {
  if (view.layout !== "fan") return;
  const look = view.look;
  el.querySelector(".name").textContent = view.name;
  el.querySelector(".word").textContent = look.word;
  const icon = el.querySelector("ha-tile-icon");
  icon.querySelector("ha-state-icon").icon = look.icon;
  icon.accessibleLabel = `${view.name}: turn ${view.running ? "off" : "on"}`;
  /* The tile card's own colours: the state colour while on, HA's inactive grey while off. */
  icon.style.setProperty("--tile-icon-color", view.running ? view.tone : "var(--state-inactive-color, var(--disabled-color))");
  icon.dataset.domain = "fan";
  icon.dataset.state = view.running ? "on" : "off";
  const air = el.querySelector(".air");
  air.textContent = view.air ? view.air.word : "";
  air.style.color = view.air ? view.air.color : "";
  air.hidden = !view.air;
  el.querySelector(".sep").hidden = !view.air;
  el.querySelector(".filter-due").hidden = !view.filter?.due;
  /* When the state word changes (Off -> Auto -> Manual), replay its rise. */
  const words = el.querySelector(".word");
  const said = look.word;
  if (el.dataset.said && el.dataset.said !== said) {
    words.classList.remove("changed");
    void words.offsetWidth; /* restart the animation */
    words.classList.add("changed");
  }
  el.dataset.said = said;
  const gauge = el.querySelector(".gauge");
  setFanGauge(gauge, view.speedGauge);
  gauge.style.color = view.tone;
}
