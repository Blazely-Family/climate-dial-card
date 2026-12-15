/**
 * render-fan-picker: the fan speed picker for fans with many speeds. It slides up over the dial
 * when the fan chip is tapped: what the fan is doing, HA's slider (one detent per speed, with
 * marks under the shortcut speeds), then Auto and the shortcuts (Low / Med / High by default).
 * In:  create(handlers) with handlers.pickLevel(key), handlers.closePicker(), handlers.touchPicker()
 *      update(el, view) with view.levels, view.shortcuts, view.fanOn, view.readout
 * Out: a div.fan-picker
 */
import { ICONS } from "../icons.js";
import { MODE_ICONS } from "../icons.js";

const speedsOf = (view) => view.levels.items.filter((l) => !l.auto);
const isNumber = (s) => /^\d+$/.test(String(s));

/** "Auto", "Speed 5 of 10", or the level's own name (e.g. "Medium high"). */
function statusText(view, previewIndex) {
  const speeds = speedsOf(view);
  const cur = previewIndex != null ? speeds[previewIndex - 1] : view.levels.currentItem;
  if (!view.fanOn || !cur) return "Off";
  if (cur.auto) return "Auto";
  const i = speeds.indexOf(cur) + 1;
  return isNumber(cur.name) ? `Speed ${i} of ${speeds.length}` : cur.name;
}

export function create(handlers) {
  const el = document.createElement("div");
  el.className = "fan-picker";
  el.dataset.control = "fan-picker";
  el.innerHTML = `<div class="head"><span class="title"></span></div><div class="status"><span></span></div><div class="slider-wrap"><div class="ticks"></div></div>`;
  const fan = document.createElement("ha-svg-icon");
  fan.path = MODE_ICONS.fan_only;
  el.querySelector(".status").prepend(fan);

  const close = document.createElement("ha-control-button");
  close.className = "close";
  close.label = "Close";
  const x = document.createElement("ha-svg-icon");
  x.path = ICONS.close;
  close.append(x);
  close.addEventListener("click", (e) => { e.stopPropagation(); handlers.closePicker(); });
  el.querySelector(".head").append(close);

  const slider = document.createElement("ha-control-slider");
  slider.className = "speed";
  slider.min = 1;
  slider.step = 1;
  slider.setAttribute("tooltip-mode", "never");
  slider.addEventListener("slider-moved", (e) => {
    e.stopPropagation();
    handlers.touchPicker();
    el._preview = e.detail?.value ?? null;
    el.querySelector(".status span").textContent = statusText(el._view, el._preview);
  });
  slider.addEventListener("value-changed", (e) => {
    e.stopPropagation();
    el._preview = null;
    const level = speedsOf(el._view)[e.detail.value - 1];
    if (level) handlers.pickLevel(level.key, { close: false });
  });
  el.querySelector(".slider-wrap").prepend(slider);

  const select = document.createElement("ha-control-select");
  select.className = "shortcuts";
  select.addEventListener("value-changed", (e) => { e.stopPropagation(); handlers.pickLevel(e.detail.value, { close: true }); });
  el.append(select);
  return el;
}

export function update(el, view) {
  el._view = view;
  if (!view.levels) return;
  const speeds = speedsOf(view);
  el.querySelector(".title").textContent = view.readout?.name || "";
  if (el._preview == null) el.querySelector(".status span").textContent = statusText(view, null);

  const slider = el.querySelector(".speed");
  slider.max = Math.max(2, speeds.length);
  const cur = view.levels.currentItem;
  slider.value = view.fanOn && cur && !cur.auto ? speeds.indexOf(cur) + 1 : undefined;
  slider.label = "Fan speed";

  const ticks = el.querySelector(".ticks");
  const marks = view.shortcuts.map((s) => speeds.findIndex((l) => l.key === s.key)).filter((i) => i >= 0);
  const sig = marks.join(",") + "/" + speeds.length;
  if (ticks.dataset.sig !== sig) {
    ticks.replaceChildren(...marks.map((i) => {
      const t = document.createElement("span");
      t.style.left = `${speeds.length > 1 ? (i / (speeds.length - 1)) * 100 : 50}%`;
      return t;
    }));
    ticks.dataset.sig = sig;
  }

  const auto = view.levels.items.find((l) => l.auto);
  const select = el.querySelector(".shortcuts");
  const options = [
    ...(auto ? [{ value: auto.key, label: "Auto" }] : []),
    ...view.shortcuts.map((s) => ({ value: s.key, label: s.name })),
  ];
  select.options = options;
  const exact = view.fanOn && cur && options.some((o) => o.value === cur.key);
  select.value = exact ? cur.key : undefined;
}
