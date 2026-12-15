/**
 * read-power: reads the optional power switch (some devices have one beside climate and fan).
 * In:  hass, config (uses config.power_entity)
 * Out: { id, on } or null when not set
 */
export function readPower(hass, config) {
  if (!config.power_entity) return null;
  const st = hass.states[config.power_entity];
  if (!st) return null;
  return { id: config.power_entity, on: st.state === "on" };
}
