/**
 * render-stepper: the joined -/+ buttons in the dial's open bottom; one target step per press.
 * In:  create(handlers) with handlers.nudge(steps); update(el, view) with view.dial.disabled
 * Out: a div.joined holding two ha-control-buttons (styled like HA's select controls)
 */
import { ICONS } from "../icons.js";

function button(path, label, onPress) {
  const b = document.createElement("ha-control-button");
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
  el.className = "joined stepper";
  el.dataset.control = "stepper";
  el.append(button(ICONS.minus, "Lower target", () => handlers.nudge(-1)), button(ICONS.plus, "Raise target", () => handlers.nudge(1)));
  return el;
}

export function update(el, view) {
  for (const b of el.querySelectorAll("ha-control-button")) b.disabled = view.dial.disabled;
}
