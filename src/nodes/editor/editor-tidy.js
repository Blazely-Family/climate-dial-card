/**
 * editor-tidy: keeps the saved config short. Shows every list "all ticked" (and the glow on)
 * when it isn't set, and drops lists that are all ticked, a glow left on and level names left
 * blank when saving.
 * In:  fillDefaults(config, found) -> data for the form
 *      tidy(data, found)           -> config to save
 *      Shortcuts are saved as config.shortcuts = [{ name, level }] but edited as flat fields
 *      shortcut_N_name / shortcut_N_level (ha-form has no list-of-rows field).
 * Out: plain objects
 */
export const SHORTCUT_SLOTS = [1, 2, 3];
const LISTS = {
  modes: (found) => found.modes.map((m) => m.value),
  options: (found) => found.options.map((o) => o.key),
  levels: (found) => (found.levels ? found.levels.levels.map((l) => l.key) : []),
};

export function fillDefaults(config, found) {
  const data = { ...config };
  for (const [key, all] of Object.entries(LISTS)) if (!Array.isArray(data[key])) data[key] = all(found);
  (config.shortcuts || []).slice(0, SHORTCUT_SLOTS.length).forEach((s, i) => {
    data[`shortcut_${i + 1}_name`] = s.name;
    data[`shortcut_${i + 1}_level`] = String(s.level);
  });
  delete data.shortcuts;
  data.glow = config.glow !== false;
  return data;
}

export function tidy(data, found) {
  const out = { ...data };
  for (const [key, all] of Object.entries(LISTS)) {
    const every = all(found);
    const picked = Array.isArray(out[key]) ? out[key] : every;
    if (picked.length === every.length && every.every((k) => picked.includes(k))) delete out[key];
  }
  if (out.level_names) {
    const names = Object.fromEntries(Object.entries(out.level_names).filter(([, v]) => v != null && String(v).trim() !== ""));
    if (Object.keys(names).length) out.level_names = names; else delete out.level_names;
  }
  const shortcuts = [];
  for (const n of SHORTCUT_SLOTS) {
    const name = String(out[`shortcut_${n}_name`] ?? "").trim();
    const level = out[`shortcut_${n}_level`];
    if (name && level != null && level !== "") shortcuts.push({ name, level: String(level) });
    delete out[`shortcut_${n}_name`];
    delete out[`shortcut_${n}_level`];
  }
  if (shortcuts.length) out.shortcuts = shortcuts; else delete out.shortcuts;
  if (out.glow !== false) delete out.glow; // on is the default
  delete out.level_display; // retired setting: fan levels always show as words
  for (const key of Object.keys(out)) if (out[key] === "" || out[key] == null) delete out[key];
  return out;
}
