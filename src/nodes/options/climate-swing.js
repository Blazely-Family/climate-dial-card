/**
 * options/climate-swing: swing toggle from the climate entity's swing modes.
 * Off <-> the first mode that is not "off" (prefers "on", "both" or "vertical").
 * In:  facts
 * Out: [] or [{ key: "swing", label, path, on, run(hass) }]
 */
import { ICONS } from "../icons.js";
import { callService } from "../call-service.js";

const PREFERRED = ["on", "both", "vertical"];

export function detect(facts) {
  const c = facts.climate;
  if (!c || c.swingModes.length < 2) return [];
  const offMode = c.swingModes.find((m) => String(m).toLowerCase() === "off");
  if (!offMode) return [];
  const others = c.swingModes.filter((m) => m !== offMode);
  const onMode = others.find((m) => PREFERRED.includes(String(m).toLowerCase())) || others[0];
  const on = c.swingMode != null && c.swingMode !== offMode;
  return [{
    key: "swing",
    label: "Swing",
    path: ICONS.swing,
    on,
    run: (hass) => callService(hass, "climate.set_swing_mode", c.id, { swing_mode: on ? offMode : onMode }),
  }];
}
