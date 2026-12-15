/**
 * pick-fan-dial: what the dial shows on its "fan" face: the ring runs from the first speed to
 * the top speed, and the middle shows the speed as its number (1 to N), even when the device
 * names its speeds ("Mid", "Medium low"), so the middle is always the same width. With no
 * speed set it shows the device's own word ("Auto").
 * In:  levels (from pick-items), pending speed number (from act-fan-speed, or null)
 * Out: null when there are no speeds, else
 *      { min: 1, max: N, value: speed number or undefined (Auto), text, numeric,
 *        canLower, canRaise }
 */
import { currentSpeed } from "./act-fan-speed.js";

export function pickFanDial(levels, pending) {
  const speeds = levels ? levels.items.filter((l) => !l.auto) : [];
  if (speeds.length < 2) return null;
  const speed = pending ?? currentSpeed(levels);
  const word = levels.currentItem ? levels.currentItem.name : "–";
  const text = speed > 0 ? String(speed) : word;
  return {
    min: 1,
    max: speeds.length,
    value: speed > 0 ? speed : undefined,
    text,
    numeric: /^\d+$/.test(text),
    canLower: speed > 1,
    canRaise: speed < speeds.length,
  };
}
