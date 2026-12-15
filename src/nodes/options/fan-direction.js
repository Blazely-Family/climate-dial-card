/**
 * options/fan-direction: "reverse" toggle from the companion fan's direction.
 * In:  facts
 * Out: [] or [{ key: "reverse", label, path, on, run(hass) }]
 */
import { ICONS } from "../icons.js";
import { callService } from "../call-service.js";

export function detect(facts) {
  const fan = facts.fan;
  if (!fan || !fan.canDirection) return [];
  const on = fan.direction === "reverse";
  return [{
    key: "reverse",
    label: "Reverse",
    path: ICONS.reverse,
    on,
    run: (hass) => callService(hass, "fan.set_direction", fan.id, { direction: on ? "forward" : "reverse" }),
  }];
}
