/**
 * names: turns raw state words into short human words.
 * In:  a raw value such as "medium-high", "fan_only" or "sleep_wind"
 * Out: tidyName -> "Medium high"; MODE_NAMES / modeName -> "Fan"; presetName -> "Sleep"
 */
export const MODE_NAMES = {
  off: "Off",
  fan_only: "Fan",
  cool: "Cool",
  heat: "Heat",
  heat_cool: "Heat/cool",
  dry: "Dry",
  auto: "Auto",
};

/** "medium-high" -> "Medium high", "Low" -> "Low". */
export function tidyName(raw) {
  const words = String(raw ?? "").replace(/[_-]+/g, " ").trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1).toLowerCase() : "";
}

export function modeName(mode) {
  return MODE_NAMES[mode] || tidyName(mode);
}

/** Wind presets drop their "wind" suffix: "sleep_wind" -> "Sleep". */
export function presetName(preset) {
  return tidyName(String(preset).replace(/[_-]wind$/i, ""));
}

/** Present-tense word for the dial: what the device is doing in this mode. */
export const MODE_WORDS = {
  off: "Off",
  fan_only: "Fan only",
  cool: "Cooling",
  heat: "Heating",
  heat_cool: "Heat/cool",
  dry: "Drying",
  auto: "Auto",
};
