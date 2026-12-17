/**
 * act-temperature: the target temperature control behind the dial and the -/+ buttons.
 * Shows a new target at once ("pending") and sends one service call once the presses stop.
 * In:  createTargetControl(onChange) -> control; onChange() is called whenever pending changes
 * Out: control = {
 *        pending,                          // number or null
 *        nudge(hass, facts, steps),        // -/+ : move by whole steps, send after a pause
 *        preview(value),                   // dial being dragged: show only
 *        commit(hass, facts, value),       // dial let go: send now
 *        sync(facts) }                     // drop pending once HA reports it back
 */
import { callService } from "./call-service.js";
import { dialValue } from "./dial-value.js";

const SEND_AFTER_MS = 700;
const FORGET_AFTER_MS = 5000;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const roundTo = (v, step) => Math.round(v / step) * step;

function send(hass, facts, value) {
  const c = facts.climate;
  if (dialValue(value) == null || !c) return undefined; /* never send a target HA can't read */
  const dual = c.target == null && c.low != null && c.high != null;
  if (dual) {
    const shift = value - c.low;
    return callService(hass, "climate.set_temperature", c.id, { target_temp_low: value, target_temp_high: c.high + shift });
  }
  return callService(hass, "climate.set_temperature", c.id, { temperature: value });
}

export function createTargetControl(onChange) {
  let pending = null;
  let sendTimer = null;
  let forgetTimer = null;

  const set = (value) => { pending = dialValue(value); onChange(); };
  const forgetLater = () => {
    clearTimeout(forgetTimer);
    forgetTimer = setTimeout(() => { if (!sendTimer) set(null); }, FORGET_AFTER_MS);
  };
  /* Sends the value it is given, never "whatever pending is by then": showing a new target
     redraws the card, and that redraw may already have dropped pending because HA happens to
     report the same number (that sent an empty target before 0.3.5). */
  const sendNow = (hass, facts, value) => {
    clearTimeout(sendTimer);
    sendTimer = null;
    send(hass, facts, value);
    forgetLater();
  };

  return {
    get pending() { return pending; },
    nudge(hass, facts, steps) {
      const c = facts.climate;
      if (!c) return;
      const base = [pending, c.target, c.low, c.min].find((v) => dialValue(v) != null);
      if (base == null) return;
      const next = clamp(roundTo(base + steps * c.step, c.step), c.min, c.max);
      clearTimeout(sendTimer);
      sendTimer = setTimeout(() => sendNow(hass, facts, next), SEND_AFTER_MS); /* armed before set(), so sync() keeps it */
      set(next);
    },
    preview(value) { set(value); },
    commit(hass, facts, value) {
      if (dialValue(value) == null) return;
      sendNow(hass, facts, value);
      set(value);
    },
    sync(facts) {
      const c = facts.climate;
      if (pending != null && !sendTimer && c && (c.target === pending || c.low === pending)) {
        clearTimeout(forgetTimer);
        pending = null;
      }
    },
  };
}
