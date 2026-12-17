/**
 * dial-value: checks a value from HA's dial (ha-control-circular-slider) before the card uses it.
 * The dial can report NaN (seen when the ring is touched while it changes face or size), and
 * HA's own thermostat card ignores those the same way. Sending NaN made HA refuse the call
 * with "expected float at 'temperature'".
 * In:  the event's detail.value (anything)
 * Out: the value when it is a real number, else null (the card ignores it)
 */
export function dialValue(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
