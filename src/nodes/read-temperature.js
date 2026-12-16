/**
 * read-temperature: room temperature from a picked sensor, for devices whose own reading is
 * missing or poor (e.g. a heater measuring its own warm casing).
 * In:  hass, config (uses config.temperature_entity)
 * Out: number or null, rounded to the sensor's display precision (as set in its HA settings)
 *      but never more than one decimal (an averaging helper can report 25.525...).
 *      pick-readout uses it in place of the climate's current_temperature.
 */
const MAX_DECIMALS = 1;

export function readTemperature(hass, config) {
  if (!config.temperature_entity) return null;
  const st = hass.states[config.temperature_entity];
  const value = st ? Number(st.state) : NaN;
  if (!st || st.state === "" || Number.isNaN(value)) return null;
  const set = hass.entities?.[config.temperature_entity]?.display_precision;
  const decimals = Number.isInteger(set) ? Math.min(set, MAX_DECIMALS) : MAX_DECIMALS;
  return Number(value.toFixed(decimals));
}
