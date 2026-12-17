/**
 * dial-value: checks a value from HA's dial (ha-control-circular-slider) before the card uses it.
 * HA's own thermostat card ignores dial values that aren't real numbers; this does the same,
 * so a stray NaN or null can never reach HA (it refuses them: "expected float at 'temperature'").
 * In:  the event's detail.value (anything)
 * Out: the value when it is a real number, else null (the card ignores it)
 */
export function dialValue(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
