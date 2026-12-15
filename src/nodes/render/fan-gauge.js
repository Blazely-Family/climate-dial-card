/**
 * fan-gauge: the small wedge on the fan button, the shape of a volume ramp: low at the left,
 * rising to the right. A faint wedge shows the whole range; a solid one on top is cut off at
 * the current speed. Drawn in the button's own text colour, and sized so its base sits on the
 * baseline of the word that takes its place ("Auto"): the two read as one line.
 * In:  fanGauge() makes one; setFanGauge(el, share) with share 0..1, or null to hide it
 * Out: a span.gauge
 */
const WEDGE = `<svg viewBox="0 0 34 12" aria-hidden="true"><path d="M1.5 10.5 L32.5 10.5 L32.5 1.5 Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;

export function fanGauge() {
  const el = document.createElement("span");
  el.className = "gauge";
  el.innerHTML = `<span class="range">${WEDGE}</span><span class="level">${WEDGE}</span>`;
  return el;
}

export function setFanGauge(el, share) {
  el.hidden = share == null;
  if (share != null) el.style.setProperty("--share", String(Math.min(1, Math.max(0, share))));
}
