/**
 * pick-filter: is a filter due for replacing?
 * In:  facts ({ filter }), config (config.filter_due, percent left at or below which it is due; default 10)
 * Out: { due: boolean, percent } or null when the device reports no filter
 */
const DEFAULT_DUE = 10;

export function pickFilter({ filter }, config) {
  if (!filter) return null;
  const limit = Number.isFinite(Number(config.filter_due)) && config.filter_due !== "" && config.filter_due != null ? Number(config.filter_due) : DEFAULT_DUE;
  return { due: filter.percent <= limit, percent: filter.percent };
}
