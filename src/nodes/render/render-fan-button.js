/**
 * render-fan-button: the fan button at the start of the row under the dial: a fan icon, then
 * the speed as a wedge that fills up (fan-gauge). When there is no speed to gauge it says so
 * in words instead of the wedge: "Auto", or "Off". The wedge and the word share one slot of a
 * fixed width (.value), so the button's contents never shift when one replaces the other.
 * Pressing it opens the fan picker, which takes this row's place until it is closed.
 * Hidden when the device has no fan levels; idle (greyed, not pressable) while the fan is off.
 * In:  create(handlers) with handlers.togglePicker()
 *      update(el, view) with view.levels, view.fanLabel, view.fanGauge, view.fanReady,
 *      view.dial.disabled
 * Out: an ha-control-button.fan-button
 */
import { MODE_ICONS } from "../icons.js";
import { fanGauge, setFanGauge } from "./fan-gauge.js";

export function create(handlers) {
  const el = document.createElement("ha-control-button");
  el.className = "fan-button";
  el.dataset.control = "fan-button";
  el.innerHTML = `<span class="label"><span class="value"><span class="text"></span></span></span>`;
  const fan = document.createElement("ha-svg-icon");
  fan.className = "fan-icon";
  fan.path = MODE_ICONS.fan_only;
  el.querySelector(".label").prepend(fan);
  el.querySelector(".value").prepend(fanGauge());
  el.addEventListener("click", (e) => { e.stopPropagation(); if (!el.classList.contains("idle")) handlers.togglePicker(); });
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
  const idle = view.dial.disabled || !view.fanReady;
  el.classList.toggle("idle", idle);
  el.setAttribute("aria-disabled", String(idle));
}
