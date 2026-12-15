/**
 * render-chip: the small fan-level chip in the dial's open bottom. Shows signal bars lit up
 * to the current level; "A" and pale bars on Auto; grey when the fan is off. Tapping it opens
 * the speed picker. Hidden when the device has no fan levels or is off.
 * In:  create(handlers) with handlers.toggleStrip(); update(el, view) with view.levels, view.fanOn
 * Out: an ha-control-button
 */
import { barsPath } from "../bars-path.js";

export function create(handlers) {
  const el = document.createElement("ha-control-button");
  el.className = "chip";
  el.dataset.control = "chip";
  el.innerHTML = `<span class="auto">A</span><span class="name"></span>`;
  const bars = document.createElement("ha-svg-icon");
  bars.className = "bars";
  el.append(bars);
  el.addEventListener("click", (e) => { e.stopPropagation(); handlers.toggleStrip(); });
  return el;
}

export function update(el, view) {
  const lv = view.levels;
  el.hidden = !lv || view.mode === "off";
  if (el.hidden) return;
  const speeds = lv.items.filter((l) => !l.auto);
  const cur = lv.currentItem;
  const auto = Boolean(cur && cur.auto);
  const lit = auto ? speeds.length : cur ? speeds.indexOf(cur) + 1 : 0;
  el.classList.toggle("is-auto", auto);
  el.classList.toggle("is-off", !view.fanOn || !cur);
  el.classList.toggle("show-names", view.levelDisplay === "names");
  el.querySelector(".auto").hidden = !auto || view.levelDisplay === "names";
  el.querySelector(".name").textContent = cur ? cur.name : "Off";
  el.querySelector(".bars").path = barsPath(lit, Math.max(1, speeds.length));
  el.label = cur ? `Fan ${cur.name}` : "Fan off";
}
