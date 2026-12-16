/**
 * pick-fan-device-look: the words and icon for a plain fan (purifier) card's header.
 * In:  mode (from pick-mode: "off" | "preset:<name>" | "speed:<n>" | null), fan facts
 * Out: { word: "Off" | "Auto" | "Sleep" | "Speed 2" | "On" | "Unavailable", path: icon path }
 */
import { mdiFanOff, mdiFan, mdiFanSpeed1, mdiFanSpeed2, mdiFanSpeed3 } from "@mdi/js";
import { PRESET_ICONS } from "./icons.js";
import { presetName } from "./names.js";

const SPEED_ICONS = { 1: mdiFanSpeed1, 2: mdiFanSpeed2, 3: mdiFanSpeed3 };

export function pickFanDeviceLook(mode, fan) {
  if (!fan || !fan.available) return { word: "Unavailable", path: mdiFanOff };
  if (!fan.on || mode === "off") return { word: "Off", path: mdiFanOff };
  const [kind, arg] = String(mode).split(":");
  if (kind === "preset") return { word: presetName(arg), path: PRESET_ICONS[arg.toLowerCase()] || mdiFan };
  if (kind === "speed") return { word: `Speed ${arg}`, path: SPEED_ICONS[arg] || mdiFan };
  return { word: "On", path: mdiFan };
}
