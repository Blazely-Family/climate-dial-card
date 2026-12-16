/**
 * read-air: the air-quality readings (fine dust) that belong with the card's device.
 * Found by itself: sensors with device class pm25 or pm10 on the entity's related devices
 * (see related-devices). The card setting air_sensors (a list of sensor ids) replaces that.
 * Borrowed readings (air_sensors from another device, e.g. a purifier in the same room) follow
 * their purifier: while the fan on that sensor's device is off its reading is skipped, because
 * many purifiers stop sampling in standby and the last value would be stale. The card's own
 * device's sensors are always read (a fan heater that keeps reporting while off).
 * In:  hass, config (uses config.entity, config.air_sensors)
 * Out: null when there are none, else { pm25: number | null, pm10: number | null }
 *      (the worst of each kind when there are several)
 */
import { relatedDevices, entitiesOn } from "./related-devices.js";

const KINDS = { pm25: "pm25", pm10: "pm10" };

/** True when the sensor sits on a device whose fan entity is off (its purifier is in standby). */
function purifierOff(hass, sensorId) {
  const device = hass.entities?.[sensorId]?.device_id;
  if (!device) return false;
  return Object.values(hass.entities).some((e) => e.device_id === device && e.entity_id.startsWith("fan.") && hass.states[e.entity_id]?.state === "off");
}

export function readAir(hass, config) {
  const borrowed = Array.isArray(config.air_sensors) && config.air_sensors.length > 0;
  const ids = borrowed
    ? config.air_sensors.filter((id) => !purifierOff(hass, id))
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
