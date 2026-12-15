/**
 * levels/fan-speeds: fan levels from a companion fan entity: Auto (if the fan has an auto
 * preset), then one level per speed step. More than 10 steps are offered as 25/50/75/100%.
 * In:  facts
 * Out: null when there is no usable fan entity, else
 *      { levels: [{ key, name, auto, run(hass) }], current: key | null }
 *      Keys are the percentage as text ("20"), or "auto".
 */
import { callService } from "../call-service.js";

const MAX_STEPS = 10;

function speedPercents(fan) {
  if (fan.steps > 0 && fan.steps <= MAX_STEPS) {
    return Array.from({ length: fan.steps }, (_, i) => Math.round((i + 1) * fan.stepPct));
  }
  return [25, 50, 75, 100];
}

export function detect(facts) {
  const fan = facts.fan;
  if (!fan || !fan.canSpeed) return null;
  const autoPreset = fan.presets.find((p) => String(p).toLowerCase() === "auto");
  const percents = speedPercents(fan);
  const levels = [];
  if (autoPreset) {
    levels.push({ key: "auto", name: "Auto", auto: true, run: (hass) => callService(hass, "fan.set_preset_mode", fan.id, { preset_mode: autoPreset }) });
  }
  percents.forEach((pct, i) => levels.push({
    key: String(pct),
    name: String(i + 1),
    auto: false,
    run: (hass) => callService(hass, "fan.set_percentage", fan.id, { percentage: pct }),
  }));

  let current = null;
  if (fan.on && autoPreset && fan.preset === autoPreset) current = "auto";
  else if (fan.on && fan.percentage > 0) {
    const nearest = percents.reduce((best, pct) => (Math.abs(pct - fan.percentage) < Math.abs(best - fan.percentage) ? pct : best), percents[0]);
    current = String(nearest);
  }
  return { levels, current };
}
