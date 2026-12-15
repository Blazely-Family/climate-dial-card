/**
 * render-fan-strip: the fan picker for fans with only a few speeds. It takes the fan row's
 * place while open (the dial stays where it is): one button per speed, plus Auto when the
 * device has it, and a close button. Picking a speed closes it.
 * Fans with more speeds use the slider picker instead (render-fan-picker).
 * In:  create(handlers) with handlers.pickLevel(key, { close }), handlers.closePicker()
 *      update(el, view) with view.levels, view.picker, view.fanOn, view.dial.disabled
 * Out: a div.fan-strip (shown by the card while the picker is open)
 */
import { ICONS } from "../icons.js";

export function create(handlers) {
  const el = document.createElement("div");
  el.className = "fan-strip";
  el.dataset.control = "fan-strip";

  const select = document.createElement("ha-control-select");
  select.addEventListener("value-changed", (e) => { e.stopPropagation(); handlers.pickLevel(e.detail.value, { close: true }); });

  const close = document.createElement("ha-control-button");
  close.className = "close";
  close.label = "Close";
  const x = document.createElement("ha-svg-icon");
  x.path = ICONS.close;
  close.append(x);
  close.addEventListener("click", (e) => { e.stopPropagation(); handlers.closePicker(); });

  el.append(select, close);
  return el;
}

export function update(el, view) {
  if (!view.levels || view.picker !== "buttons") return;
  const cur = view.levels.currentItem;
  const select = el.querySelector("ha-control-select");
  select.options = view.levels.items.map((l) => ({ value: l.key, label: l.name }));
  select.disabled = view.dial.disabled;
  select.value = view.fanOn && cur ? cur.key : undefined;
}
