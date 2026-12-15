/**
 * read-fan: turns the optional companion fan entity into plain facts.
 * In:  hass, config (uses config.fan_entity)
 * Out: { id, available, on, percentage, stepPct, steps, preset, presets[], oscillating,
 *        direction, canSpeed, canOscillate, canDirection, canPreset } or null when not set
 * Feature bits are Home Assistant's FanEntityFeature values.
 */
const FEATURE = { SET_SPEED: 1, OSCILLATE: 2, DIRECTION: 4, PRESET_MODE: 8 };

export function readFan(hass, config) {
  if (!config.fan_entity) return null;
  const st = hass.states[config.fan_entity];
  if (!st) return null;
  const a = st.attributes;
  const features = Number(a.supported_features) || 0;
  const stepPct = Number(a.percentage_step) || 0;
  return {
    id: config.fan_entity,
    available: st.state !== "unavailable" && st.state !== "unknown",
    on: st.state === "on",
    percentage: Number(a.percentage) || 0,
    stepPct,
    steps: stepPct > 0 ? Math.round(100 / stepPct) : 0,
    preset: a.preset_mode ?? null,
    presets: Array.isArray(a.preset_modes) ? a.preset_modes : [],
    oscillating: a.oscillating === true,
    direction: a.direction ?? null,
    canSpeed: Boolean(features & FEATURE.SET_SPEED),
    canOscillate: Boolean(features & FEATURE.OSCILLATE),
    canDirection: Boolean(features & FEATURE.DIRECTION),
    canPreset: Boolean(features & FEATURE.PRESET_MODE),
  };
}
