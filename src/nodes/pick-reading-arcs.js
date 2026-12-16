/**
 * pick-reading-arcs: what the two reading bars show on the "readings" face (when there is
 * nothing to set): the room temperature up the left half of the ring, the humidity up the
 * right half. Each bar fills from the ring's bottom end upwards; a reading outside its range
 * shows as empty or full.
 * With an air-quality reading as well (a purifier), the ring is shared three ways: temperature
 * up the left, a short air-quality cap in its colour at the top (solid, no level), and
 * humidity up the right.
 * In:  readout (from pick-readout: current, humidity), unit ("°C" or "°F"), air (from pick-air, or null),
 *      config: temperature_bar_min / temperature_bar_max (in the device's unit) and
 *      humidity_bar_min / humidity_bar_max (%), each optional
 * Out: { split: 2 | 3, temp: { share 0..1 } | null, hum: { share 0..1 } | null, air: { color } | null }
 * Default ranges: 5 to 35 °C (41 to 95 °F), humidity 30 to 70 %. A range whose min is not
 * below its max falls back to the default.
 */
const TEMPERATURE = { "°F": { low: 41, high: 95 }, "°C": { low: 5, high: 35 } };
const HUMIDITY = { low: 30, high: 70 };

const share = (v, low, high) => Math.min(1, Math.max(0, (v - low) / (high - low)));

/** The configured range, or the default where a setting is missing or the two don't make a range. */
function range(config, minKey, maxKey, fallback) {
  const num = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
  const low = num(config?.[minKey]) ?? fallback.low;
  const high = num(config?.[maxKey]) ?? fallback.high;
  return low < high ? { low, high } : fallback;
}

export function pickReadingArcs(readout, unit, config, air = null) {
  if (!readout) return { split: 2, temp: null, hum: null, air: null };
  const t = range(config, "temperature_bar_min", "temperature_bar_max", TEMPERATURE[unit] || TEMPERATURE["°C"]);
  const h = range(config, "humidity_bar_min", "humidity_bar_max", HUMIDITY);
  return {
    split: air ? 3 : 2,
    air: air ? { color: air.color } : null,
    temp: readout.current == null ? null : { share: share(readout.current, t.low, t.high) },
    hum: readout.humidity == null ? null : { share: share(readout.humidity, h.low, h.high) },
  };
}
