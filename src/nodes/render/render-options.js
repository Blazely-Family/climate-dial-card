/**
 * render-options: the option toggles (swing, reverse, presets) beside the fan button, as
 * plain ha-control-buttons. A lit option gets the option colour; pressing toggles it.
 * In:  create(handlers) with handlers.toggleOption(key)
 *      update(el, view) with view.options = [{ key, label, path, on }], view.dial.disabled
 * Out: a div.options (hidden when there are none)
 */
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

export function create(handlers) {
  const el = document.createElement("div");
  el.className = "options";
  el.dataset.control = "options";
  el.addEventListener("click", (e) => {
    const b = e.target.closest("ha-control-button");
    if (!b) return;
    e.stopPropagation();
    handlers.toggleOption(b.dataset.key);
  });
  return el;
}

export function update(el, view) {
  const keys = view.options.map((o) => o.key).join("|");
  if (el.dataset.keys !== keys) {
    el.replaceChildren(...view.options.map(optionButton));
    el.dataset.keys = keys;
  }
  for (const b of el.children) {
    const opt = view.options.find((o) => o.key === b.dataset.key);
    b.classList.toggle("on", Boolean(opt && opt.on));
    b.disabled = view.dial.disabled;
  }
  el.hidden = view.options.length === 0;
}
