/**
 * options/feature-direction: "reverse" toggle from a direction feature on the climate's own
 * device (see read-features). Same key as options/fan-direction, so the card's name and icon
 * settings for "reverse" apply to either.
 * In:  facts (uses facts.features.direction)
 * Out: [] or [{ key: "reverse", label, path, on, run(hass) }]
 */
import { ICONS } from "../icons.js";
import { callService } from "../call-service.js";

export function detect(facts) {
  const d = facts.features?.direction;
  if (!d || !d.options.includes("forward") || !d.options.includes("reverse")) return [];
  const on = d.value === "reverse";
  return [{
    key: "reverse",
    label: "Reverse",
    path: ICONS.reverse,
    on,
    run: (hass) => callService(hass, "select.select_option", d.id, { option: on ? "forward" : "reverse" }),
  }];
}
