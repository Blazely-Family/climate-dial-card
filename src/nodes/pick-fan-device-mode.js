/**
 * pick-fan-device-mode: which button is lit on a plain fan (purifier) card.
 * In:  fan facts (from read-fan)
 * Out: "off" | "preset:<name>" | "speed:<n>" | null (unavailable, or on at a speed with no button)
 */
export function pickFanDeviceMode(fan) {
  if (!fan || !fan.available) return null;
  if (!fan.on) return "off";
  if (fan.preset) return `preset:${fan.preset}`;
  if (fan.stepPct > 0 && fan.percentage > 0) return `speed:${Math.round(fan.percentage / fan.stepPct)}`;
  return null;
}
