/**
 * pick-options-ready: can the option toggles (swing, reverse, presets) be pressed right now?
 * Only while the device is running. While it is off the toggles are drawn disabled; one the
 * device still reports as on keeps its filled button, in grey instead of the option colour.
 * In:  running (boolean: the device is in any mode but off)
 * Out: boolean
 */
export function pickOptionsReady(running) {
  return Boolean(running);
}
