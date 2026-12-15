/**
 * render-centre: the words inside the dial: name, mode word, target, room temperature + humidity.
 * In:  create() ; update(el, view) with view.readout and view.tone
 * Out: a div; it has a .chip-slot child where the card places the fan chip
 * The whole block ignores presses (they fall through to the card), except the fan chip.
 */
import { ICONS } from "../icons.js";

const icon = (path) => { const i = document.createElement("ha-svg-icon"); i.path = path; return i; };

export function create() {
  const el = document.createElement("div");
  el.className = "centre";
  el.innerHTML = `<div class="name"></div><div class="word"></div><div class="target"><span class="value"></span><span class="unit"></span></div><div class="line"><span class="temp"></span><span class="hum"></span></div><div class="chip-slot"></div>`;
  el.querySelector(".temp").append(icon(ICONS.thermometer), document.createElement("span"));
  el.querySelector(".hum").append(icon(ICONS.water), document.createElement("span"));
  return el;
}

export function update(el, view) {
  const r = view.readout;
  if (!r) return;
  el.querySelector(".name").textContent = r.name;
  const word = el.querySelector(".word");
  word.textContent = r.word;
  word.style.color = view.running ? view.tone : "";
  el.querySelector(".target .value").textContent = r.targetText;
  el.querySelector(".target .unit").textContent = r.unit;
  const temp = el.querySelector(".temp");
  temp.hidden = r.current == null;
  temp.lastChild.textContent = r.current == null ? "" : `${r.current}°`;
  const hum = el.querySelector(".hum");
  hum.hidden = r.humidity == null;
  hum.lastChild.textContent = r.humidity == null ? "" : `${Math.round(r.humidity)}%`;
}
