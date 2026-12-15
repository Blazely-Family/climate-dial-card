/**
 * pick-face: which face the dial shows.
 *   "controls" -> the thermostat dial with − target + (modes that hold a target temperature)
 *   "readings" -> the room temperature and humidity, big (off, fan only, dry, or no target)
 * In:  mode, facts
 * Out: "controls" | "readings"
 */
const TARGET_MODES = ["heat", "cool", "heat_cool", "auto"];

export function pickFace(mode, facts) {
  const c = facts.climate;
  if (!c || !TARGET_MODES.includes(mode)) return "readings";
  if (c.target == null && c.low == null) return "readings";
  return "controls";
}
