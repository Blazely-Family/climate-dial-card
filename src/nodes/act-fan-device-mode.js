/**
 * act-fan-device-mode: what a mode button does on a plain fan (purifier) card.
 * In:  hass, facts, mode value ("off" | "preset:<name>" | "speed:<n>")
 * Out: promise of the service call
 */
import { callService } from "./call-service.js";

export function setFanDeviceMode(hass, facts, mode) {
  const fan = facts.fan;
  if (!fan) return Promise.resolve();
  const [kind, arg] = String(mode).split(":");
  if (kind === "off") return callService(hass, "fan.turn_off", fan.id);
  if (kind === "preset") return callService(hass, "fan.set_preset_mode", fan.id, { preset_mode: arg });
  if (kind === "speed") return callService(hass, "fan.set_percentage", fan.id, { percentage: Math.min(100, Math.round(Number(arg) * fan.stepPct)) });
  return Promise.resolve();
}
