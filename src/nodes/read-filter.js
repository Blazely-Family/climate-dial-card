/**
 * read-filter: how much life the device's filters have left, as a percent (0 = replace).
 * Found by itself: percent sensors with "filter" in their id on the entity's related devices
 * (e.g. a HEPA filter condition and a carbon filter condition). The card setting
 * filter_sensors (a list of sensor ids) replaces that.
 * In:  hass, config (uses config.entity, config.filter_sensors)
 * Out: null when there are none, else { percent } (the filter with the least life left)
 */
import { relatedDevices, entitiesOn } from "./related-devices.js";

export function readFilter(hass, config) {
  const ids = Array.isArray(config.filter_sensors) && config.filter_sensors.length
    ? config.filter_sensors
    : entitiesOn(hass, relatedDevices(hass, config.entity))
      .filter((id) => id.startsWith("sensor.") && id.includes("filter") && hass.states[id]?.attributes.unit_of_measurement === "%");
  let percent = null;
  for (const id of ids) {
    const value = Number(hass.states[id]?.state);
    if (hass.states[id]?.state === "" || Number.isNaN(value)) continue;
    percent = percent == null ? value : Math.min(percent, value);
  }
  return percent == null ? null : { percent };
}
