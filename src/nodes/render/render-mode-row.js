/**
 * render-mode-row: the bottom row: mode buttons (an ha-control-select) and, beside it, the
 * option toggles (swing, reverse, presets) as a joined set of ha-control-buttons.
 * In:  create(handlers) with handlers.setMode(value), handlers.toggleOption(key)
 *      update(el, view) with view.modes, view.mode, view.tone, view.options
 * Out: a div.mode-row
 */
export function create(handlers) {
  const el = document.createElement("div");
  el.className = "mode-row";
  const modes = document.createElement("ha-control-select");
  modes.className = "modes";
  modes.dataset.control = "modes";
  modes.setAttribute("hide-option-label", "");
  modes.addEventListener("value-changed", (e) => { e.stopPropagation(); handlers.setMode(e.detail.value); });
  const options = document.createElement("div");
  options.className = "joined options";
  options.dataset.control = "options";
  options.addEventListener("click", (e) => {
    const b = e.target.closest("ha-control-button");
    if (!b) return;
    e.stopPropagation();
    handlers.toggleOption(b.dataset.key);
  });
  el.append(modes, options);
  return el;
}

function optionButton(option) {
  const b = document.createElement("ha-control-button");
  b.dataset.key = option.key;
  b.dataset.control = "option";
  b.label = option.label;
  b.title = option.label;
  if (option.path) {
    const i = document.createElement("ha-svg-icon");
    i.path = option.path;
    b.append(i);
  } else {
    const t = document.createElement("span");
    t.className = "text";
    t.textContent = option.label;
    b.append(t);
  }
  return b;
}

export function update(el, view) {
  const modes = el.querySelector(".modes");
  modes.options = view.modes.map((m) => ({ value: m.value, label: m.label, path: m.path }));
  modes.value = view.mode ?? undefined;
  modes.disabled = view.dial.disabled;
  modes.style.setProperty("--control-select-color", view.tone);
  modes.style.flex = String(Math.max(1, view.modes.length));
  modes.hidden = view.modes.length === 0;

  const options = el.querySelector(".options");
  const keys = view.options.map((o) => o.key).join("|");
  if (options.dataset.keys !== keys) {
    options.replaceChildren(...view.options.map(optionButton));
    options.dataset.keys = keys;
  }
  for (const b of options.children) {
    const opt = view.options.find((o) => o.key === b.dataset.key);
    b.classList.toggle("on", Boolean(opt && opt.on));
    b.disabled = view.dial.disabled;
  }
  options.style.flex = String(Math.max(1, view.options.length));
  options.hidden = view.options.length === 0;
}
