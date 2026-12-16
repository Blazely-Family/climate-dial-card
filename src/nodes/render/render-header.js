/**
 * render-header: the top line of a plain fan (purifier) card, set like a tile card: an icon,
 * the name, and one line of words under it, e.g. "Auto · Air good", with a filter icon at the
 * end only when a filter is due. Pressing the icon turns the fan on or off. Pressing the name
 * asks for the mode row (handlers.openRow); the card only acts on it when it is one row tall,
 * where the header and the mode row take turns.
 * In:  create(handlers) with handlers.toggleFan(), handlers.openRow() (returns true when it opened)
 *      update(el, view) with view.name, view.look ({ word, path }), view.air, view.filter,
 *      view.tone, view.running
 * Out: a div.header (the card shows it only on the "fan" layout)
 */
import { ICONS } from "../icons.js";

export function create(handlers) {
  const el = document.createElement("div");
  el.className = "header";
  el.innerHTML = `<button class="fan-icon-button" data-control="fan-toggle"><ha-svg-icon></ha-svg-icon></button>`
    + `<div class="info"><div class="name"></div><div class="words"><span class="word"></span>`
    + `<span class="sep">·</span><span class="air"></span><ha-svg-icon class="filter-due"></ha-svg-icon></div></div>`;
  el.querySelector(".filter-due").path = ICONS.filter;
  el.querySelector("button").addEventListener("click", (e) => { e.stopPropagation(); handlers.toggleFan(); });
  el.querySelector(".info").addEventListener("click", (e) => { if (handlers.openRow()) e.stopPropagation(); });
  return el;
}

export function update(el, view) {
  if (view.layout !== "fan") return;
  const look = view.look;
  el.querySelector(".name").textContent = view.name;
  el.querySelector(".word").textContent = look.word;
  const button = el.querySelector("button");
  button.querySelector("ha-svg-icon").path = look.path;
  button.setAttribute("aria-label", `${view.name}: turn ${view.running ? "off" : "on"}`);
  button.style.setProperty("--cdc-icon-color", view.running ? view.tone : "var(--disabled-text-color, var(--secondary-text-color))");
  button.classList.toggle("on", view.running);
  const air = el.querySelector(".air");
  air.textContent = view.air ? view.air.word : "";
  air.style.color = view.air ? view.air.color : "";
  el.querySelector(".sep").hidden = !view.air;
  air.hidden = !view.air;
  el.querySelector(".filter-due").hidden = !view.filter?.due;
}
