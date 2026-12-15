/**
 * act-hold: keeps what the user just picked on screen until Home Assistant agrees, the way
 * HA's own tile features do. Without it, every hass update (any entity in the house) redraws
 * the card from the old state, so a picked mode or option jumps back and then forward again.
 * In:  createHolds(onChange) -> holds; onChange() is called when a hold ends on its own
 * Out: holds = {
 *        held,                              // { key: value } for every hold still standing
 *        hold(key, value, work, recheck),   // show value for key; work = promise of the service
 *                                           // calls; recheck() = optional promise that asks HA
 *                                           // to read the device again
 *        sync(actual) }                     // actual = { key: value } as HA reports it now;
 *                                           // drops holds it matches, true if it dropped any
 *      keys: "mode", "level", "option:<option key>"
 * A hold ends as soon as HA reports the picked value. If it hasn't, recheck() runs after each
 * wait in RECHECK_AFTER_MS (counted from when the calls finished), and the hold ends SETTLE_MS
 * after the last one: the device has had its say, so the card shows the truth even when the
 * pick didn't take. MAX_MS caps it all.
 */
const RECHECK_AFTER_MS = [1000, 2000];
const SETTLE_MS = 500;
const MAX_MS = 10000;

const wait = (ms, timers) => new Promise((resolve) => timers.push(setTimeout(resolve, ms)));

export function createHolds(onChange) {
  const holds = new Map(); /* key -> { value, timers } */

  const standing = (key, entry) => holds.get(key) === entry;
  const release = (key, entry) => {
    if (!standing(key, entry)) return; /* HA agreed already, or a newer pick replaced it */
    entry.timers.forEach(clearTimeout);
    holds.delete(key);
    onChange();
  };

  return {
    get held() { return Object.fromEntries([...holds].map(([k, e]) => [k, e.value])); },
    hold(key, value, work, recheck) {
      const old = holds.get(key);
      if (old) old.timers.forEach(clearTimeout);
      const entry = { value, timers: [] };
      holds.set(key, entry);
      entry.timers.push(setTimeout(() => release(key, entry), MAX_MS));
      let chain = Promise.resolve(work).catch(() => {});
      for (const ms of RECHECK_AFTER_MS) {
        chain = chain
          .then(() => (standing(key, entry) ? wait(ms, entry.timers) : null))
          .then(() => (standing(key, entry) && recheck ? recheck() : null))
          .catch(() => {});
      }
      chain.then(() => wait(SETTLE_MS, entry.timers)).then(() => release(key, entry));
      onChange();
    },
    sync(actual) {
      let dropped = false;
      for (const [key, entry] of holds) {
        if (actual[key] === entry.value) {
          entry.timers.forEach(clearTimeout);
          holds.delete(key);
          dropped = true;
        }
      }
      return dropped;
    },
  };
}
