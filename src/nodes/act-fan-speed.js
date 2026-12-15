/**
 * act-fan-speed: the fan speed control behind the dial and its − / + buttons when the dial
 * shows the fan (the "fan" face). Works in speed numbers 1..N (N = how many speeds, Auto not
 * counted). Shows a new speed at once ("pending") and picks the level once the presses stop.
 * In:  createFanSpeedControl(onChange) -> control; onChange() is called whenever pending changes
 * Out: control = {
 *        pending,                       // speed number or null
 *        nudge(hass, levels, steps),    // − / + : move by whole speeds, pick after a pause
 *        preview(speed),                // dial being dragged: show only
 *        commit(hass, levels, speed),   // dial let go: pick now
 *        sync(levels) }                 // drop pending once HA reports that speed back
 *      levels = view.levels ({ items, currentItem }); a level's run(hass) picks it.
 */
const SEND_AFTER_MS = 700;
const FORGET_AFTER_MS = 5000;

const speedsOf = (levels) => levels.items.filter((l) => !l.auto);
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
  const sendNow = (hass, levels) => {
    clearTimeout(sendTimer);
    sendTimer = null;
    const level = speedsOf(levels)[pending - 1];
    if (level) level.run(hass);
    forgetLater();
  };

  return {
    get pending() { return pending; },
    nudge(hass, levels, steps) {
      if (!levels) return;
      const count = speedsOf(levels).length;
      const base = pending ?? currentSpeed(levels);
      const next = Math.min(count, Math.max(1, base + steps));
      if (next === base) return;
      set(next);
      clearTimeout(sendTimer);
      sendTimer = setTimeout(() => sendNow(hass, levels), SEND_AFTER_MS);
    },
    preview(speed) { set(speed); },
    commit(hass, levels, speed) { set(speed); sendNow(hass, levels); },
    sync(levels) {
      if (pending != null && !sendTimer && currentSpeed(levels) === pending) {
        clearTimeout(forgetTimer);
        pending = null;
      }
    },
  };
}
