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

/** A plain fan's mode row (purifier): a preset in the fan colour, a hand-picked speed in red,
    so a room someone has taken off Auto stands out. */
const FAN_PRESET = "var(--state-fan-active-color, var(--state-active-color, var(--amber-color, #ffc107)))";
const FAN_SPEED = "var(--red-color, #f44336)";

export function pickTone(mode) {
  if (String(mode).startsWith("preset:")) return FAN_PRESET;
  if (String(mode).startsWith("speed:")) return FAN_SPEED;
  return TONES[mode] || OFF;
}
