/**
 * read-climate: turns the climate entity into plain facts.
 * In:  hass, config (uses config.entity)
 * Out: null when the card's entity is not a climate entity, else { id, name, available, mode, modes[], target, low, high, min, max, step, current,
 *        humidity, fanMode, fanModes[], swingMode, swingModes[], preset, presets[] } or null
 */
const num = (v) => (v === null || v === undefined || v === "" || Number.isNaN(Number(v)) ? null : Number(v));
const list = (v) => (Array.isArray(v) ? v : []);

export function readClimate(hass, config) {
  if (!String(config.entity).startsWith("climate.")) return null; /* a plain fan (purifier): no dial */
  const st = hass.states[config.entity];
  if (!st) return null;
  const a = st.attributes;
  return {
    id: config.entity,
    name: a.friendly_name || config.entity,
    available: st.state !== "unavailable" && st.state !== "unknown",
    mode: st.state,
    modes: list(a.hvac_modes),
    target: num(a.temperature),
    low: num(a.target_temp_low),
    high: num(a.target_temp_high),
    min: num(a.min_temp) ?? 7,
    max: num(a.max_temp) ?? 35,
    step: num(a.target_temp_step) ?? (a.temperature_unit === "°F" ? 1 : 0.5),
    unit: a.temperature_unit || hass.config?.unit_system?.temperature || "°C",
    current: num(a.current_temperature),
    humidity: num(a.current_humidity),
    fanMode: a.fan_mode ?? null,
    fanModes: list(a.fan_modes),
    swingMode: a.swing_mode ?? null,
    swingModes: list(a.swing_modes),
    preset: a.preset_mode ?? null,
    presets: list(a.preset_modes),
  };
}
