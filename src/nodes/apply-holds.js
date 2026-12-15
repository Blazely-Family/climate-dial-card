/**
 * apply-holds: lays the user's standing picks (from act-hold) over what HA reports, so the
 * mode row, option toggles and fan level show the pick straight away.
 * In:  mode (from pick-mode), items (from pick-items: { modes, options, levels }),
 *      held ({ "mode": value, "level": level key, "option:<key>": on }; missing keys = no hold)
 * Out: { mode, items } with the holds applied (inputs are not changed)
 * Also: actualPicks(mode, items) -> the same keys as HA reports them, for act-hold's sync.
 */
export function actualPicks(mode, items) {
  const picks = { mode, level: items.levels?.current ?? null };
  for (const o of items.options) picks[`option:${o.key}`] = Boolean(o.on);
  return picks;
}

export function applyHolds(mode, items, held = {}) {
  const options = items.options.map((o) => (`option:${o.key}` in held ? { ...o, on: held[`option:${o.key}`] } : o));
  let levels = items.levels;
  const heldLevel = levels && "level" in held ? levels.items.find((l) => l.key === held.level) : null;
  if (heldLevel) levels = { ...levels, current: heldLevel.key, currentItem: heldLevel };
  return { mode: "mode" in held ? held.mode : mode, items: { ...items, options, levels } };
}
