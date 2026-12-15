/**
 * pick-shortcuts: the named shortcuts under the fan slider (e.g. Low, Med, High).
 * In:  levels (from pick-items: { items[] } or null), config (config.shortcuts = [{ name, level }])
 * Out: [{ name, key }] — only shortcuts that point at a level being shown
 * Defaults when none are set: three shortcuts, and the last one is always the top speed.
 *   Device names its levels low / medium (or mid) / high: those three. If it goes higher than
 *   "high", the last shortcut is the top speed under its own name instead (e.g. Low, Med, Max).
 *   Otherwise: the speeds a third, two thirds and all the way up the range (3, 7 and 10 of 10),
 *   the same split Home Assistant uses for low / medium / high.
 */
const NAMED = [["Low", ["low"]], ["Med", ["medium", "mid"]], ["High", ["high"]]];
const SPOTS = [["Low", 1 / 3], ["Med", 2 / 3], ["High", 1]];

export function pickShortcuts(levels, config) {
  if (!levels) return [];
  const speeds = levels.items.filter((l) => !l.auto);
  if (speeds.length === 0) return [];
  const keys = new Set(speeds.map((l) => l.key));

  if (Array.isArray(config.shortcuts)) {
    return config.shortcuts
      .filter((s) => s && s.name && keys.has(String(s.level)))
      .map((s) => ({ name: String(s.name), key: String(s.level) }));
  }

  const named = NAMED.map(([name, words]) => {
    const hit = speeds.find((l) => words.includes(String(l.key).toLowerCase()));
    return hit ? { name, key: hit.key } : null;
  });
  if (named.every(Boolean)) {
    const top = speeds[speeds.length - 1];
    return top.key === named[2].key ? named : [named[0], named[1], { name: top.name, key: top.key }];
  }

  const seen = new Set();
  return SPOTS.map(([name, at]) => {
    const i = Math.min(speeds.length - 1, Math.max(0, Math.round(speeds.length * at) - 1));
    return { name, key: speeds[i].key };
  }).filter((s) => !seen.has(s.key) && seen.add(s.key));
}
