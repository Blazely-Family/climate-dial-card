/**
 * pick-mode: which mode button is lit.
 * In:  facts
 * Out: mode value ("off", "heat", "fan_only" ...) or null when unavailable
 * Rule: climate not off -> its mode; climate off but companion fan on -> "fan_only"; else "off".
 */
export function pickMode(facts) {
  const c = facts.climate;
  if (!c || !c.available) return null;
  if (c.mode !== "off") return c.mode;
  if (facts.fan && facts.fan.on && (!facts.power || facts.power.on)) return "fan_only";
  return "off";
}
