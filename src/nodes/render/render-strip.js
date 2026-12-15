/**
 * render-strip: the fan-level picker that takes the -/+ buttons' place when the chip is tapped.
 * Auto first (shown as "A"), then one cell per level as signal bars, or as names when the
 * card's level display is set to names. More than 5 speeds always show as names (numbers by
 * default), because 6+ sets of bars are too small to tell apart.
 * In:  create(handlers) with handlers.pickLevel(key); update(el, view) with view.levels, view.levelDisplay
 * Out: an ha-control-select
 */
import { barsPath } from "../bars-path.js";

const MAX_BAR_CELLS = 5;

export function create(handlers) {
  const el = document.createElement("ha-control-select");
  el.className = "strip";
  el.dataset.control = "strip";
  el.addEventListener("value-changed", (e) => { e.stopPropagation(); handlers.pickLevel(e.detail.value); });
  return el;
}

export function update(el, view) {
  const lv = view.levels;
  if (!lv) return;
  const speeds = lv.items.filter((l) => !l.auto);
  const names = view.levelDisplay === "names" || speeds.length > MAX_BAR_CELLS;
  el.options = lv.items.map((l) => {
    if (l.auto) return { value: l.key, label: view.levelDisplay === "names" ? l.name : "A", ariaLabel: l.name };
    if (names) return { value: l.key, label: l.name };
    return { value: l.key, path: barsPath(speeds.indexOf(l) + 1, speeds.length), ariaLabel: l.name };
  });
  el.value = view.fanOn ? lv.current ?? undefined : undefined;
  el.style.setProperty("--control-select-color", "var(--cdc-option-color)");
}
