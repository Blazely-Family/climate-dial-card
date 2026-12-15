/**
 * render-readings-face: the dial's "readings" face, for when there is nothing to set (off, or
 * fan only / dry with no fan speed to set): the room temperature big on the left and the
 * humidity big on the right, each over its bar on the ring (render-reading-arcs). With only one
 * reading, it sits alone in the middle. Each reading has its icon in front (thermometer,
 * water drop), the same icons as the small line of room readings.
 * In:  create(); update(el, view) with view.readout
 * Out: a div.face.face-readings
 */
import { ICONS } from "../icons.js";

export function create() {
  const el = document.createElement("div");
  el.className = "face face-readings";
  el.innerHTML = `<div class="big-row">`
    + `<div class="number big temp"><ha-svg-icon class="icon"></ha-svg-icon><span class="value"></span><span class="unit">°</span></div>`
    + `<div class="number big hum"><ha-svg-icon class="icon"></ha-svg-icon><span class="value"></span><span class="unit">%</span></div>`
    + `</div>`;
  el.querySelector(".temp .icon").path = ICONS.thermometer;
  el.querySelector(".hum .icon").path = ICONS.water;
  return el;
}

/** Shows one reading, or hides its slot when there is none. */
function show(slot, text) {
  slot.hidden = text == null;
  slot.querySelector(".value").textContent = text ?? "";
}

export function update(el, view) {
  const r = view.readout;
  if (!r) return;
  show(el.querySelector(".temp"), r.current == null ? null : String(r.current));
  show(el.querySelector(".hum"), r.humidity == null ? null : String(Math.round(r.humidity)));
}
