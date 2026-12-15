/**
 * render-readings: the dial's "readings" face: the room temperature and humidity shown big,
 * for when there is no target to set (off, fan only, dry).
 * In:  create(); update(el, view) with view.readout, view.running, view.tone
 * Out: a div.readings
 */
import { ICONS } from "../icons.js";

export function create() {
  const el = document.createElement("div");
  el.className = "readings";
  el.innerHTML = `<div class="name"></div><div class="word"></div><div class="big"><span class="value"></span><span class="unit">°</span></div><div class="hum"><span></span></div>`;
  const drop = document.createElement("ha-svg-icon");
  drop.path = ICONS.water;
  el.querySelector(".hum").prepend(drop);
  return el;
}

export function update(el, view) {
  const r = view.readout;
  if (!r) return;
  el.querySelector(".name").textContent = r.name;
  const word = el.querySelector(".word");
  word.textContent = r.word;
  word.style.color = view.running ? view.tone : "";
  el.querySelector(".big").hidden = r.current == null;
  el.querySelector(".big .value").textContent = r.current == null ? "" : String(r.current);
  const hum = el.querySelector(".hum");
  hum.hidden = r.humidity == null;
  hum.lastChild.textContent = r.humidity == null ? "" : `${Math.round(r.humidity)}%`;
}
