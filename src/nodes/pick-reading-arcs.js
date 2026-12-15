/**
 * pick-reading-arcs: what the two reading arcs show on the "readings" face (when there is
 * nothing to set): the room temperature up the left half of the ring, the humidity up the
 * right half. Each arc fills from the ring's bottom end towards the top.
 * In:  readout (from pick-readout: current, humidity), unit ("°C" or "°F")
 * Out: { temp: { share 0..1, tone } | null, hum: { share 0..1 } | null }
 *      tone: "cold" below a comfortable room, "warm" above it, else "mild"
 * Scales: temperature 10 to 35 °C (50 to 95 °F), humidity 0 to 100 %.
 */
const SCALES = { "°F": { low: 50, high: 95, cold: 64, warm: 77 }, "°C": { low: 10, high: 35, cold: 18, warm: 25 } };

const share = (v, low, high) => Math.min(1, Math.max(0, (v - low) / (high - low)));

export function pickReadingArcs(readout, unit) {
  if (!readout) return { temp: null, hum: null };
  const s = SCALES[unit] || SCALES["°C"];
  const t = readout.current;
  const h = readout.humidity;
  return {
    temp: t == null ? null : { share: share(t, s.low, s.high), tone: t < s.cold ? "cold" : t > s.warm ? "warm" : "mild" },
    hum: h == null ? null : { share: share(h, 0, 100) },
  };
}
