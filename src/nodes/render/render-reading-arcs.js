/**
 * render-reading-arcs: bars drawn on top of HA's dial ring on the "readings" face: the room
 * temperature fills up the left of the ring and the humidity up the right, each from the
 * ring's bottom end towards the top. With an air-quality reading the ring is shared three ways
 * and a short cap at the top shows the air-quality colour (always full). The ring itself stays whole
 * behind them as the track. When the card switches to the readings face the bars grow in;
 * when it leaves, they drain away. Values that change slide to their new length.
 * Geometry matches ha-control-circular-slider: radius 145 in a 320 box, the ring's ends 45°
 * below level, track 24 wide.
 * In:  create(); update(el, view) with view.arcs (from pick-reading-arcs), view.face
 * Out: an svg.reading-arcs (the card lays it on top of the dial; CSS shows it on the readings face)
 */
const R = 145;
const GAP_DEG = 9; // either side of the air-quality cap on a three-way ring (the round ends need a little room)
const lengthOf = (deg) => (Math.PI * R * deg) / 180;

/** A point on the ring, angle in degrees clockwise from 3 o'clock. */
const at = (deg) => {
  const r = (deg * Math.PI) / 180;
  return `${(160 + R * Math.cos(r)).toFixed(2)} ${(160 + R * Math.sin(r)).toFixed(2)}`;
};
/** An arc from one angle, `deg` degrees clockwise (sweep 1) or anticlockwise (sweep 0). */
const arc = (from, deg, sweep) => `M ${at(from)} A ${R} ${R} 0 0 ${sweep} ${at(sweep ? from + deg : from - deg)}`;

/**
 * The bars for each way of sharing the ring (270° from the bottom-left end, 135°, clockwise
 * to the bottom-right end, 45°). Temperature always grows up from the bottom-left end and
 * humidity from the bottom-right end; the air bar runs across the top, always full.
 *   2: two halves of 135°, meeting at the top
 *   3: temperature and humidity bars with a short air-quality cap between them at the top,
 *      a small gap either side of it
 */
const AIR_DEG = 50;
const SIDE = (270 - AIR_DEG - 2 * GAP_DEG) / 2;
const SPLITS = {
  2: { temp: [arc(135, 135, 1), 135], hum: [arc(45, 135, 0), 135], air: null },
  3: { temp: [arc(135, SIDE, 1), SIDE], hum: [arc(45, SIDE, 0), SIDE], air: [arc(135 + SIDE + GAP_DEG, AIR_DEG, 1), AIR_DEG] },
};

export function create() {
  const ns = "http://www.w3.org/2000/svg";
  const el = document.createElementNS(ns, "svg");
  el.setAttribute("class", "reading-arcs");
  el.setAttribute("viewBox", "0 0 320 320");
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = ["temp", "hum", "air"].map((key) => `<path class="fill ${key}" />`).join("");
  return el;
}

/** Points one bar at its place on the ring for this split; returns false when the split has no such bar. */
function place(fill, shape) {
  if (!shape) return false;
  const [d, deg] = shape;
  if (fill.getAttribute("d") !== d) {
    fill.setAttribute("d", d);
    fill.setAttribute("pathLength", lengthOf(deg).toFixed(2));
    /* In px, not a bare number: Firefox drops a unitless calc() for stroke-dashoffset, which
       left every bar drawn full. One px is one unit of the 320 box here, so Chrome is unchanged. */
    fill.style.setProperty("--arc-length", `${lengthOf(deg).toFixed(2)}px`);
  }
  return true;
}

export function update(el, view) {
  const arcs = view.arcs || { split: 2, temp: null, hum: null, air: null };
  const split = SPLITS[arcs.split] || SPLITS[2];
  // The first time the card draws on the readings face, start the arcs empty and let them
  // grow in a moment later, so they animate on page load too, not only on a switch.
  const first = !el._drawn && view.face === "readings";
  el._drawn = true;
  if (first) requestAnimationFrame(() => requestAnimationFrame(() => update(el, view)));
  const shown = view.face === "readings" && !first;
  for (const key of ["temp", "hum", "air"]) {
    const a = arcs[key];
    const fill = el.querySelector(`.fill.${key}`);
    const placed = place(fill, split[key]);
    fill.classList.toggle("none", !a || !placed);
    if (key === "air" && a) fill.style.setProperty("--air-color", a.color);
    // Drained while hidden, so the arcs grow in each time the readings face appears.
    const value = key === "air" ? 1 : a?.share;
    fill.style.setProperty("--share", String(a && shown ? value : 0));
  }
}
