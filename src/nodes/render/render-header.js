/**
 * render-header: the top line of a plain fan (purifier) card, set like a tile card: HA's own
 * tile icon (ha-tile-icon, so it has the tile card's shape and themes light it up the same
 * way when the fan is on), the name, and one line of words under it, e.g. "Auto · Air good", with a filter icon at the
 * end only when a filter is due. On the right, the fan's speed as the same wedge the dial card's
 * fan button uses (fan-gauge), while the fan runs and reports a speed; styles.js shows it on
 * one-row cards only. Pressing the icon turns the fan on or off. Pressing the name
 * asks for the mode row (handlers.openRow); the card only acts on it when it is one row tall,
 * where the header and the mode row take turns.
 * The icon is HA's tile icon with HA's state icon in it, exactly as the tile card builds it, so a
 * theme that styles tile icons (shape, a solid chip while on) styles this one too.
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
    + `<span class="sep">·</span><span class="air"></span><ha-svg-icon class="filter-due"></ha-svg-icon></div></div>`;
  el.querySelector(".filter-due").path = ICONS.filter;
  el.append(fanGauge());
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
  /* One-row cards show a hand-picked speed as the wedge alone, so it isn't said twice
     (styles.js hides .word.speed there, where the wedge shows). */
  const word = el.querySelector(".word");
  word.textContent = look.word;
  word.classList.toggle("speed", view.speedGauge != null && !!look.speed);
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
  el.querySelector(".sep").hidden = !view.air;
  air.hidden = !view.air;
  el.querySelector(".filter-due").hidden = !view.filter?.due;
  /* When the state words change (Off -> Auto, Auto -> Speed 2, air word), replay their rise. */
  const words = el.querySelector(".words");
  const said = `${look.word}|${view.air?.word || ""}`;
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
