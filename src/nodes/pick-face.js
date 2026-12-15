/**
 * pick-face: which face the dial shows.
 *   "controls" -> the thermostat dial with − target + (modes that hold a target temperature)
 *   "fan"      -> the dial sets the fan speed, − speed + in the middle (no target to set, the
 *                 fan is running and has at least two speeds)
 *   "readings" -> the room temperature and humidity, big (off, or nothing to set)
 * In:  mode, facts, fanDial (from pick-fan-dial, or null), fanReady (the fan is running)
 * Out: "controls" | "fan" | "readings"
 */
const TARGET_MODES = ["heat", "cool", "heat_cool", "auto"];

function hasTarget(mode, c) {
  return Boolean(c) && TARGET_MODES.includes(mode) && (c.target != null || c.low != null);
}

export function pickFace(mode, facts, fanDial, fanReady) {
  if (hasTarget(mode, facts.climate)) return "controls";
  if (fanDial && fanReady && mode && mode !== "off") return "fan";
  return "readings";
}
