/**
 * render-fan-face: the dial's "fan" face, for when there is no temperature to set but the fan
 * runs (fan only, dry): − speed + on one row (the speed's number, or "Auto", or the level's
 * own name), with the room temperature and humidity on the small line in the ring's gap.
 * One speed per press.
 * In:  create(handlers) with handlers.nudgeFan(steps)
 *      update(el, view) with view.fanDial, view.readout, view.face, view.dial.disabled
 * Out: a div.face.face-fan
 */
import { ICONS } from "../icons.js";
import { lineItem, setLineItem } from "./line-item.js";

function stepButton(path, label, onPress) {
  const b = document.createElement("ha-control-button");
  b.className = "step";
  b.label = label;
  b.dataset.control = "fan-step";
  const i = document.createElement("ha-svg-icon");
  i.path = path;
  b.append(i);
  b.addEventListener("click", (e) => { e.stopPropagation(); onPress(); });
  return b;
}

export function create(handlers) {
  const el = document.createElement("div");
  el.className = "face face-fan";
  el.innerHTML = `<div class="big-row"><div class="number speed"><span class="value"></span></div></div><div class="line"></div>`;
  const row = el.querySelector(".big-row");
  row.prepend(stepButton(ICONS.minus, "Slower", () => handlers.nudgeFan(-1)));
  row.append(stepButton(ICONS.plus, "Faster", () => handlers.nudgeFan(1)));
  el.querySelector(".line").append(lineItem("temp", ICONS.thermometer), lineItem("hum", ICONS.water));
  return el;
}

export function update(el, view) {
  const f = view.fanDial;
  const r = view.readout;
  if (!f || !r) return;
  const value = el.querySelector(".speed");
  value.querySelector(".value").textContent = f.text;
  value.classList.toggle("word", !f.numeric);
  setLineItem(el.querySelector(".temp"), r.current == null ? null : `${r.current}°`);
  setLineItem(el.querySelector(".hum"), r.humidity == null ? null : `${Math.round(r.humidity)}%`);
  const [lower, raise] = el.querySelectorAll(".step");
  const off = view.dial.disabled || view.face !== "fan";
  lower.disabled = off || !f.canLower;
  raise.disabled = off || !f.canRaise;
}
