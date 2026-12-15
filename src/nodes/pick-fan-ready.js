/**
 * pick-fan-ready: can the fan level be picked right now? Only while the fan is running: a
 * level picked on a device that is off would not show or do anything, so the card keeps the
 * fan picker shut and the fan button dimmed until the device is on.
 * In:  levels (from pick-items, or null), fanOn (boolean)
 * Out: boolean
 */
export function pickFanReady(levels, fanOn) {
  return Boolean(levels) && Boolean(fanOn);
}
