/**
 * render-fan-button: the fan button at the start of the row under the dial: a fan icon, then
 * the speed as a wedge that fills up (fan-gauge), then an arrow. When there is no speed to
 * gauge it says so in words instead of the wedge: "Auto", or "Off".
 * Pressing it opens or closes the fan picker (the arrow flips).
 * Hidden when the device has no fan levels; dimmed and not pressable while the fan is off.
 * In:  create(handlers) with handlers.togglePicker()
 *      update(el, view) with view.levels, view.fanLabel, view.fanGauge, view.fanReady,
 *      view.dial.disabled
 * Out: an ha-control-button.fan-button
 */
import { ICONS, MODE_ICONS } from "../icons.js";
import { fanGauge, setFanGauge } from "./fan-gauge.js";

export function create(handlers) {
  const el = document.createElement("ha-control-button");
  el.className = "fan-button";
  el.dataset.control = "fan-button";
  el.innerHTML = `<span class="label"><span class="text"></span></span>`;
  const fan = document.createElement("ha-svg-icon");
  fan.className = "fan-icon";
  fan.path = MODE_ICONS.fan_only;
  el.querySelector(".label").prepend(fan, fanGauge());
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
  setFanGauge(el.querySelector(".gauge"), view.fanGauge);
  const text = el.querySelector(".text");
  text.textContent = view.fanLabel;
  text.hidden = view.fanGauge != null;
  el.label = `Fan ${view.fanLabel}`;
  el.disabled = view.dial.disabled;
  el.classList.toggle("idle", !view.fanReady);
}
