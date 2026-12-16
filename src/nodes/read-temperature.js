/**
 * read-temperature: room temperature from a picked sensor, for devices whose own reading is
 * missing or poor (e.g. a heater measuring its own warm casing).
 * In:  hass, config (uses config.temperature_entity)
 * Out: number or null, rounded to the sensor's display precision (as set in its HA settings),
 *      or to one decimal when it has none (an averaging helper can report 21.3333...).
 *      pick-readout uses it in place of the climate's current_temperature.
 */
const DEFAULT_DECIMALS = 1;

export function readTemperature(hass, config) {
  if (!config.temperature_entity) return null;
  const st = hass.states[config.temperature_entity];
  const value = st ? Number(st.state) : NaN;
  if (!st || st.state === "" || Number.isNaN(value)) return null;
  const set = hass.entities?.[config.temperature_entity]?.display_precision;
  const decimals = Number.isInteger(set) ? set : DEFAULT_DECIMALS;
  return Number(value.toFixed(decimals));
}
