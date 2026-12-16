/**
 * modes/fan-device-modes: the mode buttons of a plain fan (a purifier, no climate side): Off,
 * then each of its presets (Sleep before Auto, see sleep-before-auto), then each speed, all in
 * the one row, since there is no dial or fan row on this kind of card.
 * In:  facts
 * Out: [] when the card has a climate entity, else [{ value, label, path? }]
 *      values: "off", "preset:<name>", "speed:<n>" (n = 1..steps)
 * Fans with more than MAX_ROW_SPEEDS speeds get no speed buttons here (the row would be too
 * crowded); their presets still show.
 */
import { MODE_ICONS, PRESET_ICONS } from "../icons.js";
import { presetName } from "../names.js";
import { sleepBeforeAuto } from "../sleep-before-auto.js";

const MAX_ROW_SPEEDS = 4;

export function detect(facts) {
  const fan = facts.fan;
  if (facts.climate || !fan) return [];
  const modes = [{ value: "off", label: "Off", path: MODE_ICONS.off }];
  if (fan.canPreset) {
    for (const p of sleepBeforeAuto(fan.presets, (name) => name)) {
      modes.push({ value: `preset:${p}`, label: presetName(p), path: PRESET_ICONS[String(p).toLowerCase()] });
    }
  }
  if (fan.canSpeed && fan.steps > 0 && fan.steps <= MAX_ROW_SPEEDS) {
    for (let i = 1; i <= fan.steps; i++) modes.push({ value: `speed:${i}`, label: String(i) });
  }
  return modes;
}
