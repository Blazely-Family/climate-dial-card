/**
 * pick-fan-gauge: how full the fan button's wedge is: the current speed's place in the list of
 * speeds, as a share of the top speed (5 of 10 -> 0.5, Mid of Low / Mid / High -> 0.67).
 * In:  levels (from pick-items: { items[], currentItem } or null), fanOn (boolean)
 * Out: number above 0 and up to 1, or null when there is nothing to gauge (no levels, fan off,
 *      or the fan is on Auto, which has no fixed speed)
 */
export function pickFanGauge(levels, fanOn) {
  if (!levels || !fanOn) return null;
  const cur = levels.currentItem;
  if (!cur || cur.auto) return null;
  const speeds = levels.items.filter((l) => !l.auto);
  return (speeds.indexOf(cur) + 1) / speeds.length;
}
