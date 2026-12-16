/**
 * read-fan: turns the fan into plain facts: the optional companion fan entity of a climate
 * device, or the card's own entity when that is a fan (a purifier, with no climate side).
 * In:  hass, config (uses config.fan_entity, else config.entity when it is a fan.* entity)
 * Out: { id, name, available, on, percentage, stepPct, steps, preset, presets[], oscillating,
 *        direction, canSpeed, canOscillate, canDirection, canPreset } or null when not set
 * Feature bits are Home Assistant's FanEntityFeature values.
 */
const FEATURE = { SET_SPEED: 1, OSCILLATE: 2, DIRECTION: 4, PRESET_MODE: 8 };

export function readFan(hass, config) {
  const id = config.fan_entity || (String(config.entity).startsWith("fan.") ? config.entity : null);
  if (!id) return null;
  const st = hass.states[id];
  if (!st) return null;
  const a = st.attributes;
  const features = Number(a.supported_features) || 0;
  const stepPct = Number(a.percentage_step) || 0;
  return {
    id,
    name: a.friendly_name || id,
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
