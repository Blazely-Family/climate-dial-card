/**
 * levels/climate-fan-modes: fan levels from the climate entity's own fan modes
 * (e.g. Low / Mid / High, or auto, minimum ... max). A Sleep fan mode goes just before Auto
 * (see sleep-before-auto).
 * In:  facts
 * Out: null when the climate has no fan modes, else
 *      { levels: [{ key, name, auto, run(hass) }], current: key | null }
 */
import { tidyName } from "../names.js";
import { callService } from "../call-service.js";
import { sleepBeforeAuto } from "../sleep-before-auto.js";

const isAuto = (mode) => String(mode).toLowerCase() === "auto";

export function detect(facts) {
  const c = facts.climate;
  if (!c || c.fanModes.length === 0) return null;
  const levels = sleepBeforeAuto(c.fanModes, (mode) => mode).map((mode) => ({
    key: String(mode),
    name: isAuto(mode) ? "Auto" : tidyName(mode),
    auto: isAuto(mode),
    run: (hass) => callService(hass, "climate.set_fan_mode", c.id, { fan_mode: mode }),
  }));
  return { levels, current: c.fanMode != null ? String(c.fanMode) : null };
}
