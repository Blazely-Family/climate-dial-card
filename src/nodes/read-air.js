/**
 * read-air: the air-quality readings (fine dust) that belong with the card's device.
 * Found by itself: sensors with device class pm25 or pm10 on the entity's related devices
 * (see related-devices). The card setting air_sensors (a list of sensor ids) replaces that.
 * In:  hass, config (uses config.entity, config.air_sensors)
 * Out: null when there are none, else { pm25: number | null, pm10: number | null }
 *      (the worst of each kind when there are several)
 */
import { relatedDevices, entitiesOn } from "./related-devices.js";

const KINDS = { pm25: "pm25", pm10: "pm10" };

export function readAir(hass, config) {
  const ids = Array.isArray(config.air_sensors) && config.air_sensors.length
    ? config.air_sensors
    : entitiesOn(hass, relatedDevices(hass, config.entity)).filter((id) => id.startsWith("sensor."));
  const air = { pm25: null, pm10: null };
  let any = false;
  for (const id of ids) {
    const st = hass.states[id];
    const kind = st && KINDS[st.attributes.device_class];
    const value = st ? Number(st.state) : NaN;
    if (!kind || st.state === "" || Number.isNaN(value)) continue;
    air[kind] = air[kind] == null ? value : Math.max(air[kind], value);
    any = true;
  }
  return any ? air : null;
}
