/**
 * render-mode-row: the bottom row: one button per mode, as HA's own ha-control-select
 * (the same control the stock thermostat's mode feature uses). The lit mode takes the mode colour.
 * Buttons with an icon show only the icon; buttons without one (a purifier's speeds) show their label.
 * In:  create(handlers) with handlers.setMode(value)
 *      update(el, view) with view.modes, view.mode, view.tone, view.dial.disabled
 * Out: an ha-control-select.mode-row (hidden when there are no modes)
 */
export function create(handlers) {
  const el = document.createElement("ha-control-select");
  el.className = "mode-row";
  el.dataset.control = "modes";
  el.addEventListener("value-changed", (e) => { e.stopPropagation(); handlers.setMode(e.detail.value); });
  return el;
}

export function update(el, view) {
  /* An icon button shows just its icon; a button without one (a purifier's speed "2") shows its words. */
  el.options = view.modes.map((m) => (m.path ? { value: m.value, path: m.path } : { value: m.value, label: m.label }));
  el.value = view.mode ?? undefined;
  el.disabled = view.dial.disabled;
  el.style.setProperty("--control-select-color", view.tone);
  el.hidden = view.modes.length === 0;
}
