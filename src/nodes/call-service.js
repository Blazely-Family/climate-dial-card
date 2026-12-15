/**
 * call-service: the one place the card talks to Home Assistant.
 * In:  hass, "domain.service", entity id, extra service data (optional)
 * Out: the promise from hass.callService (errors are logged, not thrown, so one failed
 *      call never breaks the card)
 */
export function callService(hass, service, entityId, data = {}) {
  const [domain, name] = service.split(".");
  return Promise.resolve(hass.callService(domain, name, { entity_id: entityId, ...data }))
    .catch((err) => console.warn(`climate-dial-card: ${service} failed`, err));
}
