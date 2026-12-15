/**
 * apply-target-step: lets the card set its own target step, for devices that claim a finer
 * step than they really keep (say 0.5° when only whole degrees stick).
 * In:  climate facts (from read-climate, or null), config.target_step (a number, e.g. 1; unset = the device's own)
 * Out: the same climate facts, with step replaced when the card sets one
 */
export function applyTargetStep(climate, config) {
  const step = Number(config.target_step);
  if (!climate || !(step > 0)) return climate;
  return { ...climate, step };
}
