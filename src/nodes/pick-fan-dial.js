/**
 * pick-fan-dial: what the dial shows on its "fan" face: the ring runs from the first speed to
 * the top speed, and the middle shows the speed as its number (1 to N), even when the device
 * names its speeds ("Mid", "Medium low"), so the middle is always the same width. A device
 * with Auto gets one more stop below 1 at the ring's start, shown as its own word ("Auto").
 * In:  levels (from pick-items), pending speed number (from act-fan-speed, or null)
 * Out: null when there are no speeds, else
 *      { min: 0 (with Auto) or 1, max: N, value: speed number (0 = Auto), or undefined when
 *        nothing is set, text, numeric,
 *        canLower, canRaise }
 */
import { currentSpeed, lowestSpeed } from "./act-fan-speed.js";

export function pickFanDial(levels, pending) {
  const speeds = levels ? levels.items.filter((l) => !l.auto) : [];
  if (speeds.length < 2) return null;
  const min = lowestSpeed(levels);
  const speed = pending ?? currentSpeed(levels);
  const auto = levels.items.find((l) => l.auto);
  const onAuto = Boolean(auto) && (pending === 0 || (pending == null && Boolean(levels.currentItem?.auto)));
  const word = onAuto ? auto.name : levels.currentItem ? levels.currentItem.name : "–";
  const text = speed > 0 ? String(speed) : word;
  return {
    min,
    max: speeds.length,
    value: speed > 0 ? speed : onAuto ? 0 : undefined,
    text,
    numeric: /^\d+$/.test(text),
    canLower: speed > min,
    canRaise: speed < speeds.length,
  };
}
