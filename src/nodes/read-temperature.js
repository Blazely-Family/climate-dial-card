/**
 * read-temperature: room temperature from a picked sensor, for devices whose own reading is
 * missing or poor (e.g. a heater measuring its own warm casing).
 * In:  hass, config (uses config.temperature_entity)
 * Out: number or null. pick-readout uses it in place of the climate's current_temperature.
 */
export function readTemperature(hass, config) {
  if (!config.temperature_entity) return null;
  const st = hass.states[config.temperature_entity];
  const value = st ? Number(st.state) : NaN;
  return Number.isNaN(value) ? null : value;
}
