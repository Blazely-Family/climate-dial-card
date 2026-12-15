/**
 * remember-mode-targets: remembers the last target each mode reported (many units keep a
 * separate set point per mode, e.g. 25 for cool and 24 for heat). When the user picks a mode
 * and the device hasn't answered yet, the dial can show that mode's remembered target
 * straight away instead of the old mode's, and HA's answer corrects it if it differs.
 * Kept in memory only, so it starts empty when the page loads.
 * In:  createModeTargets() -> memory
 * Out: memory = { note(mode, target),   // call with what HA reports now
 *                 get(mode) }           // remembered target, or null
 */
export function createModeTargets() {
  const targets = new Map();
  return {
    note(mode, target) {
      if (mode && mode !== "off" && typeof target === "number") targets.set(mode, target);
    },
    get(mode) {
      return targets.has(mode) ? targets.get(mode) : null;
    },
  };
}
