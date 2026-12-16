/**
 * pick-readout: the words and numbers inside the dial.
 * In:  facts, mode, config, pending (a target the user has just set but HA hasn't confirmed, or null)
 * Out: { name, word, target, targetText, unit, current, humidity, dual }
 */
import { MODE_WORDS, modeName } from "./names.js";

const fmt = (v, step) => (v == null ? "–" : Number(v).toFixed(step < 1 ? 1 : 0));

const oneDecimal = (v) => (v == null ? v : Math.round(v * 10) / 10);

export function pickReadout(facts, mode, config, pending) {
  const c = facts.climate;
  if (!c) return null;
  const dual = c.target == null && c.low != null && c.high != null;
  const target = pending ?? (dual ? c.low : c.target);
  return {
    name: config.name || c.name,
    word: c.available ? (MODE_WORDS[mode] || modeName(mode)) : "Unavailable",
    target,
    targetText: dual && pending == null ? `${fmt(c.low, c.step)}–${fmt(c.high, c.step)}` : fmt(target, c.step),
    unit: "°",
    current: oneDecimal(facts.temperature ?? c.current), /* room readings: one decimal at most */
    humidity: facts.humidity ?? c.humidity,
    dual,
  };
}
