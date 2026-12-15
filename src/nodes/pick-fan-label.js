/**
 * pick-fan-label: the words on the fan button: "Fan 5", "Fan Auto", "Fan Mid", "Fan Off".
 * In:  levels (from pick-items: { currentItem } or null), fanOn (boolean)
 * Out: string, or null when the device has no fan levels
 */
export function pickFanLabel(levels, fanOn) {
  if (!levels) return null;
  const cur = levels.currentItem;
  return `Fan ${fanOn && cur ? cur.name : "Off"}`;
}
