/**
 * editor-tidy: keeps the saved config short. Shows every list "all ticked" when it isn't set,
 * and drops lists that are all ticked and level names left blank when saving.
 * In:  fillDefaults(config, found) -> data for the form
 *      tidy(data, found)           -> config to save
 * Out: plain objects
 */
const LISTS = {
  modes: (found) => found.modes.map((m) => m.value),
  options: (found) => found.options.map((o) => o.key),
  levels: (found) => (found.levels ? found.levels.levels.map((l) => l.key) : []),
};

export function fillDefaults(config, found) {
  const data = { level_display: "bars", ...config };
  for (const [key, all] of Object.entries(LISTS)) if (!Array.isArray(data[key])) data[key] = all(found);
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
  if (out.level_display === "bars") delete out.level_display;
  for (const key of Object.keys(out)) if (out[key] === "" || out[key] == null) delete out[key];
  return out;
}
