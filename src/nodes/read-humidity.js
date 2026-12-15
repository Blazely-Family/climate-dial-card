/**
 * read-humidity: room humidity for the line under the target number.
 * In:  hass, config (uses config.humidity_entity), climate facts are NOT used here
 * Out: number (percent) or null. The picked sensor wins; pick-readout falls back to the
 *      climate's own current_humidity when no sensor is set.
 */
export function readHumidity(hass, config) {
  if (!config.humidity_entity) return null;
  const st = hass.states[config.humidity_entity];
  const value = st ? Number(st.state) : NaN;
  return Number.isNaN(value) ? null : value;
}
