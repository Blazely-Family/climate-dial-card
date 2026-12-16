/**
 * act-mode: what pressing a mode button does, across the climate, fan and power entities.
 * In:  hass, facts, mode value
 * Out: promise; service calls in order
 * Rules:
 *   off      -> climate off, fan off, power off (each only if configured / needed)
 *   fan_only -> the climate's own fan only mode if it has one; else climate off + fan on
 *   others   -> power on first (if a power switch is set and off), then set the climate mode
 */
import { callService } from "./call-service.js";
import { setFanDeviceMode } from "./act-fan-device-mode.js";

async function powerOn(hass, facts) {
  if (facts.power && !facts.power.on) await callService(hass, "switch.turn_on", facts.power.id);
}

export async function setMode(hass, facts, mode) {
  const c = facts.climate;
  if (!c) return setFanDeviceMode(hass, facts, mode); /* a plain fan (purifier) */
  const fan = facts.fan;

  if (mode === "off") {
    const calls = [];
    if (c.mode !== "off") calls.push(callService(hass, "climate.set_hvac_mode", c.id, { hvac_mode: "off" }));
    if (fan && fan.on) calls.push(callService(hass, "fan.turn_off", fan.id));
    await Promise.all(calls);
    if (facts.power && facts.power.on) await callService(hass, "switch.turn_off", facts.power.id);
    return;
  }

  await powerOn(hass, facts);

  if (mode === "fan_only" && !c.modes.includes("fan_only")) {
    if (c.mode !== "off") await callService(hass, "climate.set_hvac_mode", c.id, { hvac_mode: "off" });
    if (fan && !fan.on) await callService(hass, "fan.turn_on", fan.id);
    return;
  }

  await callService(hass, "climate.set_hvac_mode", c.id, { hvac_mode: mode });
}
