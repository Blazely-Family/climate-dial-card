/**
 * act-recheck: asks Home Assistant to read the device again, once, when a pick still hasn't
 * shown up a moment after its service calls finished. Some integrations read the device
 * straight after a command, get the old value back and then don't look again for minutes;
 * a second read settles what the device really did.
 * In:  hass, facts (from the readers: climate, fan, power each with an id, or null)
 * Out: the promise of one homeassistant.update_entity call for the card's own entities
 */
import { callService } from "./call-service.js";

export function recheckEntities(hass, facts) {
  const ids = [facts.climate, facts.fan, facts.power].filter(Boolean).map((e) => e.id);
  return ids.length ? callService(hass, "homeassistant.update_entity", ids) : Promise.resolve();
}
