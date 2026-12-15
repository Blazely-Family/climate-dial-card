/**
 * render-reading-arcs: two bars drawn on top of HA's dial ring on the "readings" face: the room
 * temperature fills up the left half of the ring and the humidity up the right half, each from
 * the ring's bottom end towards the top, where the halves meet. The ring itself stays whole
 * behind them as the track. When the card switches to the readings face the bars grow in;
 * when it leaves, they drain away. Values that change slide to their new length.
 * Geometry matches ha-control-circular-slider: radius 145 in a 320 box, the ring's ends 45°
 * below level, track 24 wide.
 * In:  create(); update(el, view) with view.arcs (from pick-reading-arcs), view.face
 * Out: an svg.reading-arcs (the card lays it on top of the dial; CSS shows it on the readings face)
 */
const R = 145;
const HALF_DEG = 135; // each bar can fill half of the ring (270° in all), meeting at the top
const LENGTH = (Math.PI * R * HALF_DEG) / 180;

/** A point on the ring, angle in degrees clockwise from 3 o'clock. */
const at = (deg) => {
  const r = (deg * Math.PI) / 180;
  return `${(160 + R * Math.cos(r)).toFixed(2)} ${(160 + R * Math.sin(r)).toFixed(2)}`;
};
/** Left half: from the bottom-left end (135°) clockwise up towards the top. Right half: from the bottom-right end (45°) anticlockwise. */
const LEFT = `M ${at(135)} A ${R} ${R} 0 0 1 ${at(135 + HALF_DEG)}`;
const RIGHT = `M ${at(45)} A ${R} ${R} 0 0 0 ${at(45 - HALF_DEG)}`;

export function create() {
  const ns = "http://www.w3.org/2000/svg";
  const el = document.createElementNS(ns, "svg");
  el.setAttribute("class", "reading-arcs");
  el.setAttribute("viewBox", "0 0 320 320");
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = [
    ["fill temp", LEFT], ["fill hum", RIGHT],
  ].map(([cls, d]) => `<path class="${cls}" d="${d}" pathLength="${LENGTH.toFixed(2)}" />`).join("");
  el.style.setProperty("--arc-length", LENGTH.toFixed(2));
  return el;
}

export function update(el, view) {
  const arcs = view.arcs || { temp: null, hum: null };
  // The first time the card draws on the readings face, start the arcs empty and let them
  // grow in a moment later, so they animate on page load too, not only on a switch.
  const first = !el._drawn && view.face === "readings";
  el._drawn = true;
  if (first) requestAnimationFrame(() => requestAnimationFrame(() => update(el, view)));
  const shown = view.face === "readings" && !first;
  for (const key of ["temp", "hum"]) {
    const a = arcs[key];
    const fill = el.querySelector(`.fill.${key}`);
    fill.classList.toggle("none", !a);
    // Drained while hidden, so the arcs grow in each time the readings face appears.
    fill.style.setProperty("--share", String(a && shown ? a.share : 0));
  }
}
