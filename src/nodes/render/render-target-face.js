/**
 * render-target-face: the dial's "controls" face: − target + on one row, with the room
 * temperature and humidity on a small line underneath. One target step per press.
 * In:  create(handlers) with handlers.nudge(steps)
 *      update(el, view) with view.readout, view.dial.disabled
 * Out: a div.face.face-controls
 */
import { ICONS } from "../icons.js";
import { lineItem, setLineItem } from "./line-item.js";

function stepButton(path, label, onPress) {
  const b = document.createElement("ha-control-button");
  b.className = "step";
  b.label = label;
  b.dataset.control = "step";
  const i = document.createElement("ha-svg-icon");
  i.path = path;
  b.append(i);
  b.addEventListener("click", (e) => { e.stopPropagation(); onPress(); });
  return b;
}

export function create(handlers) {
  const el = document.createElement("div");
  el.className = "face face-controls";
  el.innerHTML = `<div class="big-row"><div class="number target"><span class="value"></span><span class="unit"></span></div></div><div class="line"></div>`;
  const row = el.querySelector(".big-row");
  row.prepend(stepButton(ICONS.minus, "Lower target", () => handlers.nudge(-1)));
  row.append(stepButton(ICONS.plus, "Raise target", () => handlers.nudge(1)));
  el.querySelector(".line").append(lineItem("temp", ICONS.thermometer), lineItem("hum", ICONS.water));
  return el;
}

export function update(el, view) {
  const r = view.readout;
  if (!r) return;
  el.querySelector(".target .value").textContent = r.targetText;
  el.querySelector(".target").classList.toggle("decimal", String(r.targetText).includes("."));
  el.querySelector(".target .unit").textContent = r.unit;
  setLineItem(el.querySelector(".temp"), r.current == null ? null : `${r.current}°`);
  setLineItem(el.querySelector(".hum"), r.humidity == null ? null : `${Math.round(r.humidity)}%`);
  for (const b of el.querySelectorAll(".step")) b.disabled = view.dial.disabled || view.face !== "controls";
}
