/**
 * bars-path: draws "signal bars" fan-level icons as one SVG path for ha-svg-icon (24 x 24).
 * In:  lit (how many bars are lit), count (how many bars in all)
 * Out: SVG path string: lit bars solid, the rest as outlines (or short stubs when too thin)
 * Bars always span the same width and grow from short to full height, whatever the count,
 * so 3 levels and 10 levels look like the same icon.
 */
const LEFT = 3;
const WIDTH = 18;
const BASE = 21;
const MIN_H = 5;
const MAX_H = 18;
const LINE = 1.4;

const r = (v) => Math.round(v * 100) / 100;
const rect = (x, y, w, h) => `M${r(x)} ${r(y)}h${r(w)}v${r(h)}h${r(-w)}Z`;
/** Same rectangle drawn the other way round, so it cuts a hole (outline effect). */
const hole = (x, y, w, h) => `M${r(x)} ${r(y)}v${r(h)}h${r(w)}v${r(-h)}Z`;

export function barsPath(lit, count) {
  const n = Math.max(1, count);
  const gap = n > 6 ? 1 : 2;
  const w = (WIDTH - gap * (n - 1)) / n;
  let d = "";
  for (let i = 0; i < n; i++) {
    const h = n === 1 ? MAX_H : MIN_H + (i * (MAX_H - MIN_H)) / (n - 1);
    const x = LEFT + i * (w + gap);
    const y = BASE - h;
    if (i < lit) d += rect(x, y, w, h);
    else if (w >= 3.5) d += rect(x, y, w, h) + hole(x + LINE, y + LINE, w - 2 * LINE, h - 2 * LINE);
    else d += rect(x, BASE - 2, w, 2);
  }
  return d;
}
