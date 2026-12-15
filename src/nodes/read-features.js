/**
 * read-features: finds the extra controls that sit on the same device as the climate entity,
 * for climate entities built by a "combined device" integration (one that gathers a heater's
 * climate, fan and power switch into one device and adds features that mirror one attribute
 * of another entity). Each such feature carries the attributes source_entity and
 * source_attribute, so it is recognised by what it mirrors, not by its name.
 * Recognised today: the fan's direction (a select: forward / reverse) and its percentage
 * (a number). Anything else on the device is left alone.
 * In:  hass (uses hass.entities, the entity registry the frontend holds), config.entity
 * Out: null when the device has none, else { direction?, speed? }
 *        direction: { id, available, value, options[] }
 *        speed:     { id, available, value, min, max, step }
 */
const num = (v, fallback) => (v === null || v === undefined || v === "" || Number.isNaN(Number(v)) ? fallback : Number(v));
const isUp = (st) => st.state !== "unavailable" && st.state !== "unknown";

/** source_attribute -> how to read the feature entity. One reader per recognised feature. */
const FEATURES = {
  direction: (id, st) => (id.startsWith("select.") ? {
    direction: { id, available: isUp(st), value: st.state, options: Array.isArray(st.attributes.options) ? st.attributes.options : [] },
  } : {}),
  percentage: (id, st) => (id.startsWith("number.") ? {
    speed: { id, available: isUp(st), value: num(st.state, null), min: num(st.attributes.min, 0), max: num(st.attributes.max, 100), step: num(st.attributes.step, 1) },
  } : {}),
};

export function readFeatures(hass, config) {
  const device = hass.entities?.[config.entity]?.device_id;
  if (!device) return null;
  let found = null;
  for (const entry of Object.values(hass.entities)) {
    if (entry.device_id !== device || entry.entity_id === config.entity) continue;
    const st = hass.states[entry.entity_id];
    const read = st && FEATURES[st.attributes.source_attribute];
    if (!read) continue;
    found = { ...read(entry.entity_id, st), ...found }; // the first feature of each kind wins
  }
  return found && Object.keys(found).length ? found : null;
}
