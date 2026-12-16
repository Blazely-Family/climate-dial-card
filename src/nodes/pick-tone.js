/**
 * pick-tone: the colour for the current mode, as a CSS value using HA's climate state colours
 * (the same variables the stock thermostat card uses, so themes recolour both).
 * In:  mode value (an HVAC mode, or a plain fan's "preset:<name>" / "speed:<n>")
 * Out: CSS colour string
 */
const TONES = {
  heat: "var(--state-climate-heat-color, var(--deep-orange-color, #ff5722))",
  cool: "var(--state-climate-cool-color, var(--blue-color, #2196f3))",
  fan_only: "var(--state-climate-fan_only-color, var(--cyan-color, #00bcd4))",
  dry: "var(--state-climate-dry-color, var(--orange-color, #ff9800))",
  heat_cool: "var(--state-climate-heat-cool-color, var(--amber-color, #ffc107))",
  auto: "var(--state-climate-auto-color, var(--green-color, #4caf50))",
};
const OFF = "var(--state-climate-off-color, var(--disabled-color, #9e9e9e))";

/** A plain fan's mode row (purifier): presets and hand-picked speeds both in the theme's fan
    colour, like a fan tile. Red stays reserved for unhealthy air. */
const FAN_ON = "var(--state-fan-active-color, var(--state-active-color, var(--amber-color, #ffc107)))";

export function pickTone(mode) {
  if (/^(preset|speed):/.test(String(mode))) return FAN_ON;
  return TONES[mode] || OFF;
}
