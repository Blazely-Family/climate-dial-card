/**
 * options/climate-presets: one button per climate preset (e.g. eco, comfort, Full).
 * Pressing one selects it; pressing the lit one goes back to "none" if the device has it.
 * In:  facts
 * Out: [{ key: "preset:<name>", label, path, on, run(hass) }]
 */
import { PRESET_ICONS } from "../icons.js";
import { presetName } from "../names.js";
import { callService } from "../call-service.js";

export function detect(facts) {
  const c = facts.climate;
  if (!c || c.presets.length === 0) return [];
  const none = c.presets.find((p) => String(p).toLowerCase() === "none");
  return c.presets
    .filter((p) => p !== none)
    .map((preset) => {
      const on = c.preset === preset;
      return {
        key: `preset:${preset}`,
        label: presetName(preset),
        path: PRESET_ICONS[String(preset).toLowerCase()],
        on,
        run: (hass) => {
          if (on && !none) return Promise.resolve();
          return callService(hass, "climate.set_preset_mode", c.id, { preset_mode: on ? none : preset });
        },
      };
    });
}
