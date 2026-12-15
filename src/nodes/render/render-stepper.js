/**
 * render-stepper: the − and + buttons that sit either side of the target number, inside the dial.
 * One target step per press.
 * In:  create(handlers) with handlers.nudge(steps); update(el, view) with view.dial.disabled
 * Out: a div.target-row: [− button] [.target-slot] [+ button]. The card moves the centre's
 *      target number into .target-slot.
 */
import { ICONS } from "../icons.js";

function button(path, label, onPress) {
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
  el.className = "target-row";
  const slot = document.createElement("div");
  slot.className = "target-slot";
  el.append(button(ICONS.minus, "Lower target", () => handlers.nudge(-1)), slot, button(ICONS.plus, "Raise target", () => handlers.nudge(1)));
  return el;
}

export function update(el, view) {
  for (const b of el.querySelectorAll("ha-control-button")) b.disabled = view.dial.disabled;
}
