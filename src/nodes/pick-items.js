/**
 * pick-items: applies the card's settings to what the sources found: which modes, options and
 * fan levels to show, in what order, and the level names.
 * In:  found = { modes[], options[], levels: { levels[], current } | null }, config
 * Out: { modes[], options[], levels: { items[], current, currentItem } | null }
 * Settings: config.modes / config.options / config.levels (lists of keys; unset = show all),
 *           config.level_names ({ key: "name" }),
 *           config.option_names ({ key: "name" }), config.option_icons ({ key: "mdi:icon" }).
 *           An option with an icon of your own carries it as option.icon (an icon name), which
 *           is drawn instead of the built-in option.path.
 */
const MODE_ORDER = ["off", "fan_only", "dry", "cool", "heat_cool", "heat", "auto"];
const rank = (m) => { const i = MODE_ORDER.indexOf(m); return i === -1 ? MODE_ORDER.length : i; };

/** Keep only items whose key is in the wanted list; unset list keeps everything. */
function keep(items, wanted, keyOf) {
  if (!Array.isArray(wanted) || wanted.length === 0) return items;
  const set = new Set(wanted.map(String));
  return items.filter((item) => set.has(String(keyOf(item))));
}

export function pickItems(found, config) {
  const modes = keep(found.modes, config.modes, (m) => m.value).sort((a, b) => rank(a.value) - rank(b.value));
  const optionNames = config.option_names || {};
  const optionIcons = config.option_icons || {};
  const options = keep(found.options, config.options, (o) => o.key).map((o) => ({
    ...o,
    label: optionNames[o.key] ? String(optionNames[o.key]) : o.label,
    icon: optionIcons[o.key] ? String(optionIcons[o.key]) : null,
  }));

  let levels = null;
  if (found.levels) {
    const names = config.level_names || {};
    const items = keep(found.levels.levels, config.levels, (l) => l.key)
      .map((l) => ({ ...l, name: names[l.key] ? String(names[l.key]) : l.name }));
    if (items.length) {
      const currentItem = items.find((l) => l.key === found.levels.current) || null;
      levels = { items, current: currentItem ? currentItem.key : null, currentItem };
    }
  }
  return { modes, options, levels };
}
