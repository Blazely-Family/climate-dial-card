/**
 * modes/climate-modes: the climate entity's own HVAC modes (off, heat, cool, fan only ...).
 * In:  facts
 * Out: [{ value, label, path }] one per mode the climate entity lists
 */
import { MODE_ICONS } from "../icons.js";
import { modeName } from "../names.js";

export function detect(facts) {
  if (!facts.climate) return [];
  return facts.climate.modes.map((value) => ({ value, label: modeName(value), path: MODE_ICONS[value] || MODE_ICONS.auto }));
}
