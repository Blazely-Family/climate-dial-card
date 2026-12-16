/**
 * pick-fan-device-look: the words and icon for a plain fan (purifier) card's header.
 * In:  mode (from pick-mode: "off" | "preset:<name>" | "speed:<n>" | null), fan facts
 * Out: { word: "Off" | "Auto" | "Sleep" | "Manual" | "On" | "Unavailable", icon: "mdi:...", speed? }
 *      icon is an icon name, drawn by HA's own state icon inside the tile icon; speed is true for a
 *      hand-picked speed (the header's wedge, right after the word, shows which)
 */
import { presetName } from "./names.js";

const PRESET_ICONS = { auto: "mdi:fan-auto", sleep: "mdi:power-sleep", sleep_wind: "mdi:power-sleep" };
const SPEED_ICONS = { 1: "mdi:fan-speed-1", 2: "mdi:fan-speed-2", 3: "mdi:fan-speed-3" };

export function pickFanDeviceLook(mode, fan) {
  if (!fan || !fan.available) return { word: "Unavailable", icon: "mdi:fan-off" };
  if (!fan.on || mode === "off") return { word: "Off", icon: "mdi:fan-off" };
  const [kind, arg] = String(mode).split(":");
  if (kind === "preset") return { word: presetName(arg), icon: PRESET_ICONS[arg.toLowerCase()] || "mdi:fan" };
  if (kind === "speed") return { word: "Manual", icon: SPEED_ICONS[arg] || "mdi:fan", speed: true };
  return { word: "On", icon: "mdi:fan" };
}
