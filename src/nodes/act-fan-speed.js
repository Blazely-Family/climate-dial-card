/**
 * act-fan-speed: the fan speed control behind the dial and its − / + buttons when the dial
 * shows the fan (the "fan" face). Works in speed numbers 1..N (N = how many speeds), with 0
 * meaning Auto on devices that have it: − from speed 1 goes to Auto, + from Auto goes to 1.
 * Shows a new speed at once ("pending") and picks the level once the presses stop.
 * In:  createFanSpeedControl(onChange) -> control; onChange() is called whenever pending changes
 * Out: control = {
 *        pending,                       // speed number (0 = Auto) or null
 *        nudge(hass, levels, steps),    // − / + : move by whole speeds, pick after a pause
 *        preview(speed),                // dial being dragged: show only
 *        commit(hass, levels, speed),   // dial let go: pick now
 *        sync(levels) }                 // drop pending once HA reports that speed back
 *      levels = view.levels ({ items, currentItem }); a level's run(hass) picks it.
 */
const SEND_AFTER_MS = 700;
const FORGET_AFTER_MS = 5000;

const speedsOf = (levels) => levels.items.filter((l) => !l.auto);
const autoOf = (levels) => levels.items.find((l) => l.auto) || null;
/** The lowest speed number − can reach: 0 (Auto) when the device has Auto, else 1. */
export function lowestSpeed(levels) {
  return levels && autoOf(levels) ? 0 : 1;
}
/** The level a speed number stands for: Auto for 0, else that speed. */
const levelAt = (levels, speed) => (speed === 0 ? autoOf(levels) : speedsOf(levels)[speed - 1]);
/** The current speed number, or 0 for Auto / nothing. */
export function currentSpeed(levels) {
  const cur = levels?.currentItem;
  return cur && !cur.auto ? speedsOf(levels).indexOf(cur) + 1 : 0;
}

export function createFanSpeedControl(onChange) {
  let pending = null;
  let sendTimer = null;
  let forgetTimer = null;

  const set = (speed) => { pending = speed; onChange(); };
  const forgetLater = () => {
    clearTimeout(forgetTimer);
    forgetTimer = setTimeout(() => { if (!sendTimer) set(null); }, FORGET_AFTER_MS);
  };
  /* Sends the speed it is given, not "whatever pending is by then" (a redraw can drop pending
     when HA already reports that speed; same fix as act-temperature 0.3.5). */
  const sendNow = (hass, levels, speed) => {
    clearTimeout(sendTimer);
    sendTimer = null;
    const level = speed == null ? null : levelAt(levels, speed);
    if (level) level.run(hass);
    forgetLater();
  };

  return {
    get pending() { return pending; },
    nudge(hass, levels, steps) {
      if (!levels) return;
      const count = speedsOf(levels).length;
      const base = pending ?? currentSpeed(levels);
      const next = Math.min(count, Math.max(lowestSpeed(levels), base + steps));
      if (next === base || (steps < 0 && next > base)) return;
      clearTimeout(sendTimer);
      sendTimer = setTimeout(() => sendNow(hass, levels, next), SEND_AFTER_MS); /* armed before set(), so sync() keeps it */
      set(next);
    },
    preview(speed) { set(speed); },
    commit(hass, levels, speed) { sendNow(hass, levels, speed); set(speed); },
    sync(levels) {
      if (pending != null && !sendTimer && currentSpeed(levels) === pending) {
        clearTimeout(forgetTimer);
        pending = null;
      }
    },
  };
}
