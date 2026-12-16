/**
 * sleep-before-auto: puts a device's Sleep (or Night) entry just before its Auto entry, so
 * lists read quietest first: "Off, Sleep, Auto, 1, 2, 3" instead of "Off, Auto, Sleep, 1, 2, 3".
 * Devices list these in their own order; this only moves Sleep, and only when it comes after
 * Auto. Lists with no Sleep or no Auto come back unchanged.
 * In:  items (any list), nameOf(item) -> the device's raw name for it ("auto", "sleep_wind")
 * Out: a new list in the new order (the input list is not changed)
 */
const SLEEP_NAMES = ["sleep", "sleep_wind", "night"];

const isSleep = (name) => SLEEP_NAMES.includes(String(name).toLowerCase());
const isAuto = (name) => String(name).toLowerCase() === "auto";

export function sleepBeforeAuto(items, nameOf) {
  const autoAt = items.findIndex((item) => isAuto(nameOf(item)));
  const sleepAt = items.findIndex((item) => isSleep(nameOf(item)));
  if (autoAt === -1 || sleepAt === -1 || sleepAt < autoAt) return items;
  const rest = items.filter((_, i) => i !== sleepAt);
  rest.splice(autoAt, 0, items[sleepAt]);
  return rest;
}
