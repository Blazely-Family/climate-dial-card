/**
 * act-fan-toggle: the header icon on a plain fan (purifier) card: on when off, off when on.
 * In:  hass, facts (uses facts.fan)
 * Out: promise of the service call
 */
import { callService } from "./call-service.js";

export function toggleFan(hass, facts) {
  if (!facts.fan) return Promise.resolve();
  return callService(hass, facts.fan.on ? "fan.turn_off" : "fan.turn_on", facts.fan.id);
}
