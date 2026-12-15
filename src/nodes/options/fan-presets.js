/**
 * options/fan-presets: one toggle per fan preset that is not a speed or auto (e.g. sleep,
 * natural wind). Turning one off picks the fan's Auto preset, because picking another preset
 * is the one way every fan clears the old one (on some fans a preset is a setting of its own
 * that a speed change leaves switched on). A fan with no Auto preset goes back to its speed.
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
  const autoPreset = fan.presets.find((p) => String(p).toLowerCase() === "auto");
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
        run: (hass) => {
          if (!on) return callService(hass, "fan.set_preset_mode", fan.id, { preset_mode: preset });
          if (autoPreset) return callService(hass, "fan.set_preset_mode", fan.id, { preset_mode: autoPreset });
          return callService(hass, "fan.set_percentage", fan.id, { percentage: backTo });
        },
      };
    });
}
