/**
 * render-fan-picker: the fan picker. It takes the dial's place when the fan button is pressed.
 *   Top:    what the fan is doing ("Speed 5 of 10", "Auto", a level's name) and a close button.
 *   Middle: HA's slider, one detent per speed with a mark at each (only when view.picker is
 *           "slider", i.e. more speeds than fit as buttons).
 *   Bottom: buttons: Auto plus every speed ("buttons"), or Auto plus the shortcuts ("slider").
 * In:  create(handlers) with handlers.pickLevel(key, { close }), handlers.closePicker(),
 *      handlers.touchPicker()
 *      update(el, view) with view.levels, view.picker, view.shortcuts, view.fanOn
 * Out: a div.fan-picker
 */
import { ICONS, MODE_ICONS } from "../icons.js";

const speedsOf = (view) => view.levels.items.filter((l) => !l.auto);
const isNumber = (s) => /^\d+$/.test(String(s));

/** "Auto", "Speed 5 of 10", or the level's own name (e.g. "Medium high"). */
function statusText(view, previewIndex) {
  const speeds = speedsOf(view);
  const cur = previewIndex != null ? speeds[previewIndex - 1] : view.levels.currentItem;
  if (previewIndex == null && (!view.fanOn || !cur)) return "Fan off";
  if (!cur) return "";
  if (cur.auto) return "Auto";
  return isNumber(cur.name) ? `Speed ${speeds.indexOf(cur) + 1} of ${speeds.length}` : cur.name;
}

function closeButton(handlers) {
  const b = document.createElement("ha-control-button");
  b.className = "close";
  b.label = "Close";
  const x = document.createElement("ha-svg-icon");
  x.path = ICONS.close;
  b.append(x);
  b.addEventListener("click", (e) => { e.stopPropagation(); handlers.closePicker(); });
  return b;
}

export function create(handlers) {
  const el = document.createElement("div");
  el.className = "fan-picker";
  el.dataset.control = "fan-picker";
  el.innerHTML = `<div class="head"><span class="status"><span class="text"></span></span></div>`;
  const fan = document.createElement("ha-svg-icon");
  fan.path = MODE_ICONS.fan_only;
  el.querySelector(".status").prepend(fan);
  el.querySelector(".head").append(closeButton(handlers));

  const slider = document.createElement("ha-control-slider");
  slider.className = "speed";
  slider.min = 1;
  slider.step = 1;
  slider.showHandle = true;
  slider.tooltipMode = "never";
  slider.innerHTML = `<div slot="background" class="ticks"></div>`;
  slider.addEventListener("slider-moved", (e) => {
    e.stopPropagation();
    handlers.touchPicker();
    el._preview = e.detail?.value ?? null;
    el.querySelector(".status .text").textContent = statusText(el._view, el._preview);
  });
  slider.addEventListener("value-changed", (e) => {
    e.stopPropagation();
    el._preview = null;
    const level = speedsOf(el._view)[e.detail.value - 1];
    if (level) handlers.pickLevel(level.key, { close: false });
  });

  const select = document.createElement("ha-control-select");
  select.className = "shortcuts";
  select.addEventListener("value-changed", (e) => { e.stopPropagation(); handlers.pickLevel(e.detail.value, { close: true }); });
  el.append(slider, select);
  return el;
}

/** One mark per speed, spaced the way the slider's handle travels. */
function drawTicks(ticks, count) {
  if (ticks.dataset.count === String(count)) return;
  ticks.replaceChildren(...Array.from({ length: count }, (_, i) => {
    const t = document.createElement("span");
    t.style.setProperty("--at", String(count > 1 ? i / (count - 1) : 0.5));
    return t;
  }));
  ticks.dataset.count = String(count);
}

export function update(el, view) {
  el._view = view;
  if (!view.levels) return;
  const speeds = speedsOf(view);
  const cur = view.levels.currentItem;
  if (el._preview == null) el.querySelector(".status .text").textContent = statusText(view, null);

  const slider = el.querySelector(".speed");
  slider.hidden = view.picker !== "slider";
  slider.max = Math.max(2, speeds.length);
  slider.value = view.fanOn && cur && !cur.auto ? speeds.indexOf(cur) + 1 : undefined;
  slider.label = "Fan speed";
  slider.disabled = view.dial.disabled;
  drawTicks(slider.querySelector(".ticks"), speeds.length);

  const auto = view.levels.items.find((l) => l.auto);
  const picks = view.picker === "slider"
    ? view.shortcuts.map((s) => ({ value: s.key, label: s.name }))
    : speeds.map((l) => ({ value: l.key, label: l.name }));
  const options = [...(auto ? [{ value: auto.key, label: auto.name }] : []), ...picks];
  const select = el.querySelector(".shortcuts");
  select.options = options;
  select.hidden = options.length === 0;
  select.disabled = view.dial.disabled;
  select.value = view.fanOn && cur && options.some((o) => o.value === cur.key) ? cur.key : undefined;
}
