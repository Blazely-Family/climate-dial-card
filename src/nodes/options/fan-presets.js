/**
 * options/fan-presets: one toggle per fan preset that is not a speed or auto (e.g. sleep,
 * natural wind). Turning one off sets the fan back to its current speed, which clears the preset.
 * In:  facts
 * Out: [{ key: "fan_preset:<name>", label, path, on, run(hass) }]
 */
import { PRESET_ICONS } from "../icons.js";
import { presetName } from "../names.js";
import { callService } from "../call-service.js";

const NOT_OPTIONS = ["auto", "low", "medium", "high", "on", "off", "smart"];

export function detect(facts) {
  const fan = facts.fan;
  if (!fan || !fan.canPreset) return [];
  return fan.presets
    .filter((p) => !NOT_OPTIONS.includes(String(p).toLowerCase()))
    .map((preset) => {
      const on = fan.on && fan.preset === preset;
      const backTo = fan.percentage || fan.stepPct || 50;
      return {
        key: `fan_preset:${preset}`,
        label: presetName(preset),
        path: PRESET_ICONS[String(preset).toLowerCase()],
        on,
        run: (hass) => (on
          ? callService(hass, "fan.set_percentage", fan.id, { percentage: backTo })
          : callService(hass, "fan.set_preset_mode", fan.id, { preset_mode: preset })),
      };
    });
}
