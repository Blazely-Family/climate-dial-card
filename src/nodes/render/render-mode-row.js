/**
 * render-mode-row: the bottom row: one button per mode, as HA's own ha-control-select
 * (the same control the stock thermostat's mode feature uses). The lit mode takes the mode colour.
 * In:  create(handlers) with handlers.setMode(value)
 *      update(el, view) with view.modes, view.mode, view.tone, view.dial.disabled
 * Out: an ha-control-select.mode-row (hidden when there are no modes)
 */
export function create(handlers) {
  const el = document.createElement("ha-control-select");
  el.className = "mode-row";
  el.dataset.control = "modes";
  el.setAttribute("hide-option-label", "");
  el.addEventListener("value-changed", (e) => { e.stopPropagation(); handlers.setMode(e.detail.value); });
  return el;
}

export function update(el, view) {
  el.options = view.modes.map((m) => ({ value: m.value, label: m.label, path: m.path }));
  el.value = view.mode ?? undefined;
  el.disabled = view.dial.disabled;
  el.style.setProperty("--control-select-color", view.tone);
  el.hidden = view.modes.length === 0;
}
