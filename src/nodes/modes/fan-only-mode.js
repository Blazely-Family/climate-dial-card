/**
 * modes/fan-only-mode: adds a "Fan" mode when a companion fan entity is set and the climate
 * entity has no fan only mode of its own (e.g. a heater with a separate fan entity).
 * In:  facts
 * Out: [] or [{ value: "fan_only", label, path, virtual: true }]
 */
import { MODE_ICONS } from "../icons.js";
import { modeName } from "../names.js";

export function detect(facts) {
  if (!facts.fan || !facts.climate || facts.climate.modes.includes("fan_only")) return [];
  return [{ value: "fan_only", label: modeName("fan_only"), path: MODE_ICONS.fan_only, virtual: true }];
}
