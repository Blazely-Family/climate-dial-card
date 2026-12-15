/**
 * render-fan-picker: the fan picker for fans with many speeds. While open it takes the place of
 * the dial and the fan row (only possible while the fan is running).
 *   Top:    the readout, laid out like the dial's face: "Fan speed", the speed big, "of 10".
 *           On a short card it folds into one line. Close button in the corner.
 *   Middle: HA's slider at the row height, one detent per speed with a mark at each.
 *   Bottom: buttons: Auto plus the shortcuts.
 * Fans with only a few speeds use the strip in the fan row instead (render-fan-strip).
 * In:  create(handlers) with handlers.pickLevel(key, { close }), handlers.closePicker(),
 *      handlers.touchPicker()
 *      update(el, view) with view.levels, view.picker, view.shortcuts, view.fanOn
 * Out: a div.fan-picker
 */
import { ICONS } from "../icons.js";

const speedsOf = (view) => view.levels.items.filter((l) => !l.auto);
const isNumber = (s) => /^\d+$/.test(String(s));

/** What the readout says: { value: "5", of: "of 10" }, or a word ("Auto", "Medium high") with no "of". */
function readoutOf(view, previewIndex) {
  const speeds = speedsOf(view);
  const cur = previewIndex != null ? speeds[previewIndex - 1] : view.levels.currentItem;
  if (!cur || (previewIndex == null && !view.fanOn)) return { value: "Off", of: "" };
  if (cur.auto || !isNumber(cur.name)) return { value: cur.name, of: "" };
  return { value: String(speeds.indexOf(cur) + 1), of: `of ${speeds.length}` };
}

function drawReadout(el, view, previewIndex) {
  const { value, of } = readoutOf(view, previewIndex);
  const v = el.querySelector(".readout .value");
  v.textContent = value;
  v.classList.toggle("word", !isNumber(value));
  el.querySelector(".readout .of").textContent = of;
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
  el.innerHTML = `<div class="readout"><span class="caption">Fan speed</span><span class="value"></span><span class="of"></span></div>`;
  el.append(closeButton(handlers));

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
    drawReadout(el, el._view, el._preview);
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
  if (!view.levels || view.picker !== "slider") return;
  const speeds = speedsOf(view);
  const cur = view.levels.currentItem;
  if (el._preview == null) drawReadout(el, view, null);

  const slider = el.querySelector(".speed");
  slider.max = Math.max(2, speeds.length);
  slider.value = view.fanOn && cur && !cur.auto ? speeds.indexOf(cur) + 1 : undefined;
  slider.label = "Fan speed";
  slider.disabled = view.dial.disabled;
  drawTicks(slider.querySelector(".ticks"), speeds.length);

  const auto = view.levels.items.find((l) => l.auto);
  const picks = view.shortcuts.map((s) => ({ value: s.key, label: s.name }));
  const options = [...(auto ? [{ value: auto.key, label: auto.name }] : []), ...picks];
  const select = el.querySelector(".shortcuts");
  select.options = options;
  select.hidden = options.length === 0;
  select.disabled = view.dial.disabled;
  select.value = view.fanOn && cur && options.some((o) => o.value === cur.key) ? cur.key : undefined;
}
