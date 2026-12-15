/**
 * pick-shortcuts: the named shortcuts under the fan slider (e.g. Low, Med, High).
 * In:  levels (from pick-items: { items[] } or null), config (config.shortcuts = [{ name, level }])
 * Out: [{ name, key }] — only shortcuts that point at a level being shown
 * Defaults when none are set: levels named low / medium (or mid) / high if the device has them,
 * otherwise the speeds at about 20%, 50% and 90% of the range (2, 5 and 9 of 10).
 */
const NAMED = [["Low", ["low"]], ["Med", ["medium", "mid"]], ["High", ["high"]]];
const SPOTS = [["Low", 0.2], ["Med", 0.5], ["High", 0.9]];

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
  if (named.every(Boolean)) return named;

  const seen = new Set();
  return SPOTS.map(([name, at]) => {
    const i = Math.min(speeds.length - 1, Math.max(0, Math.round(speeds.length * at) - 1));
    return { name, key: speeds[i].key };
  }).filter((s) => !seen.has(s.key) && seen.add(s.key));
}
