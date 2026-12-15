/**
 * pick-fan-label: the words on the fan button, beside its fan icon: "5", "Auto", "Mid", "Off".
 * In:  levels (from pick-items: { currentItem } or null), fanOn (boolean)
 * Out: string, or null when the device has no fan levels
 */
export function pickFanLabel(levels, fanOn) {
  if (!levels) return null;
  const cur = levels.currentItem;
  return fanOn && cur ? cur.name : "Off";
}
