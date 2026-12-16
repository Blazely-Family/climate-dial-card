/**
 * pick-fan-device-gauge: how full the speed wedge on a plain fan (purifier) card's header is.
 * In:  fan facts (from read-fan)
 * Out: share 0..1 of full speed, or null when there is nothing to show (off, unavailable, or the
 *      fan reports no speed, which some do while on a preset such as Auto)
 */
export function pickFanDeviceGauge(fan) {
  if (!fan || !fan.available || !fan.on || !(fan.percentage > 0)) return null;
  return Math.min(1, fan.percentage / 100);
}
