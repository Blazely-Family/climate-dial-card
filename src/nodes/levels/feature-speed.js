/**
 * levels/feature-speed: fan levels from a fan speed feature on the climate's own device
 * (see read-features): Auto (when the climate has an "auto" fan mode), then one level per
 * step of the speed number (0-100 in steps of 10 gives speeds 1 to 10).
 * In:  facts (uses facts.features.speed, facts.climate.fanModes / fanMode)
 * Out: null when there is no speed feature, else
 *      { levels: [{ key, name, auto, run(hass) }], current: key | null }
 *      Keys are the number's value as text ("20"), or "auto".
 */
import { callService } from "../call-service.js";

const MAX_STEPS = 10;

function values(speed) {
  const step = speed.step > 0 ? speed.step : 1;
  const count = Math.round((speed.max - speed.min) / step);
  if (count >= 1 && count <= MAX_STEPS) return Array.from({ length: count }, (_, i) => speed.min + (i + 1) * step);
  const span = speed.max - speed.min;
  return [0.25, 0.5, 0.75, 1].map((f) => Math.round(speed.min + span * f));
}

export function detect(facts) {
  const speed = facts.features?.speed;
  const c = facts.climate;
  if (!speed || !c) return null;
  const autoMode = c.fanModes.find((m) => String(m).toLowerCase() === "auto");
  const list = values(speed);
  const levels = [];
  if (autoMode) {
    levels.push({ key: "auto", name: "Auto", auto: true, run: (hass) => callService(hass, "climate.set_fan_mode", c.id, { fan_mode: autoMode }) });
  }
  list.forEach((value, i) => levels.push({
    key: String(value),
    name: String(i + 1),
    auto: false,
    run: (hass) => callService(hass, "number.set_value", speed.id, { value }),
  }));

  let current = null;
  if (autoMode && c.fanMode === autoMode) current = "auto";
  else if (speed.value > speed.min) {
    const nearest = list.reduce((best, v) => (Math.abs(v - speed.value) < Math.abs(best - speed.value) ? v : best), list[0]);
    current = String(nearest);
  }
  return { levels, current };
}
