/**
 * pick-reading-arcs: what the two reading arcs show on the "readings" face (when there is
 * nothing to set): the room temperature up the left half of the ring, the humidity up the
 * right half. Each arc fills from the ring's bottom end upwards.
 * In:  readout (from pick-readout: current, humidity), unit ("°C" or "°F")
 * Out: { temp: { share 0..1 } | null, hum: { share 0..1 } | null }
 * Scales: temperature 16 to 28 °C (61 to 82 °F), humidity 30 to 70 %: room readings, so the
 * scales are tight enough that rooms a few degrees apart look clearly different.
 */
const SCALES = { "°F": { low: 61, high: 82 }, "°C": { low: 16, high: 28 } };
const HUMIDITY = { low: 30, high: 70 };

const share = (v, low, high) => Math.min(1, Math.max(0, (v - low) / (high - low)));

export function pickReadingArcs(readout, unit) {
  if (!readout) return { temp: null, hum: null };
  const s = SCALES[unit] || SCALES["°C"];
  const t = readout.current;
  const h = readout.humidity;
  return {
    temp: t == null ? null : { share: share(t, s.low, s.high) },
    hum: h == null ? null : { share: share(h, HUMIDITY.low, HUMIDITY.high) },
  };
}
