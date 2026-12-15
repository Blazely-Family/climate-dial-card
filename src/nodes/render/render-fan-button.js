/**
 * render-fan-button: the fan button at the start of the row under the dial: a fan icon, the
 * current fan level in words ("5", "Auto", "Mid", "Off") and an arrow. Pressing it opens or
 * closes the fan picker (the arrow flips).
 * Hidden when the device has no fan levels; dimmed and not pressable while the fan is off.
 * In:  create(handlers) with handlers.togglePicker()
 *      update(el, view) with view.levels, view.fanLabel, view.fanReady, view.dial.disabled
 * Out: an ha-control-button.fan-button
 */
import { ICONS, MODE_ICONS } from "../icons.js";

export function create(handlers) {
  const el = document.createElement("ha-control-button");
  el.className = "fan-button";
  el.dataset.control = "fan-button";
  el.innerHTML = `<span class="label"><span class="text"></span></span>`;
  const fan = document.createElement("ha-svg-icon");
  fan.className = "fan-icon";
  fan.path = MODE_ICONS.fan_only;
  el.querySelector(".label").prepend(fan);
  const chevron = document.createElement("ha-svg-icon");
  chevron.className = "chevron";
  chevron.path = ICONS.chevronDown;
  el.querySelector(".label").append(chevron);
  el.addEventListener("click", (e) => { e.stopPropagation(); handlers.togglePicker(); });
  return el;
}

export function update(el, view) {
  el.hidden = !view.levels;
  if (el.hidden) return;
  el.querySelector(".text").textContent = view.fanLabel;
  el.label = `Fan ${view.fanLabel}`;
  el.disabled = view.dial.disabled;
  el.classList.toggle("idle", !view.fanReady);
}
