/**
 * related-devices: the devices that belong with the card's entity. A "combined device" (for
 * example a climate entity built by an integration that joins a heater's parts) sits on its
 * own device that points at the real hardware through via_device, and its features name the
 * entities they mirror (source_entity). The real hardware is where sensors such as air quality
 * and filter life live, so readers look at all of these devices, not only the entity's own.
 * In:  hass (uses hass.entities and hass.devices, the registries the frontend holds), entityId
 * Out: Set of device ids: the entity's device, the device it is "via", and the devices of the
 *      entities its features mirror. Empty when the entity has no device.
 */
export function relatedDevices(hass, entityId) {
  const out = new Set();
  const entities = hass.entities || {};
  const own = entities[entityId]?.device_id;
  if (!own) return out;
  out.add(own);
  const via = hass.devices?.[own]?.via_device_id;
  if (via) out.add(via);
  for (const entry of Object.values(entities)) {
    if (entry.device_id !== own) continue;
    const source = hass.states[entry.entity_id]?.attributes?.source_entity;
    const sourceDevice = source && entities[source]?.device_id;
    if (sourceDevice) out.add(sourceDevice);
  }
  return out;
}

/** Every entity id on the given devices. In: hass, Set of device ids. Out: array of entity ids. */
export function entitiesOn(hass, devices) {
  if (!devices.size) return [];
  return Object.values(hass.entities || {}).filter((e) => devices.has(e.device_id)).map((e) => e.entity_id);
}
