/**
 * options/fan-swing: swing toggle from the companion fan's oscillation.
 * In:  facts
 * Out: [] or [{ key: "swing", label, path, on, run(hass) }]
 */
import { ICONS } from "../icons.js";
import { callService } from "../call-service.js";

export function detect(facts) {
  const fan = facts.fan;
  if (!fan || !fan.canOscillate) return [];
  return [{
    key: "swing",
    label: "Swing",
    path: ICONS.swing,
    on: fan.oscillating,
    run: (hass) => callService(hass, "fan.oscillate", fan.id, { oscillating: !fan.oscillating }),
  }];
}
