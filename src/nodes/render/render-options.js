/**
 * render-options: the option toggles (swing, reverse, presets) beside the fan button, as
 * plain ha-control-buttons. A lit option gets the option colour; pressing toggles it.
 * While the device is off (or unavailable) the buttons are idle: not pressable, greyed like
 * HA's disabled buttons, and a lit one keeps its filled button, in grey.
 * In:  create(handlers) with handlers.toggleOption(key)
 * Each icon is moved so its drawn shape sits in the middle of its button (centre-icon-ink).
 * An option's icon is option.icon (an icon name picked in the card's settings, drawn by HA's
 * ha-icon) or else option.path (built in); with neither, its label is shown as words.
 *      update(el, view) with view.options = [{ key, label, path, icon, on }], view.optionsReady,
 *      view.dial.disabled
 * Out: a div.options (hidden when there are none)
 */
import { centreIconInk } from "./centre-icon-ink.js";

function optionButton(option) {
  const b = document.createElement("ha-control-button");
  b.dataset.key = option.key;
  b.dataset.control = "option";
  b.label = option.label;
  b.title = option.label;
  if (option.icon) {
    const i = document.createElement("ha-icon");
    i.icon = option.icon;
    b.append(i);
  } else if (option.path) {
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
    if (b.classList.contains("idle")) return;
    handlers.toggleOption(b.dataset.key);
  });
  return el;
}

export function update(el, view) {
  const keys = view.options.map((o) => `${o.key}=${o.label}=${o.icon || ""}`).join("|"); /* rebuilt when a key, name or icon changes */
  if (el.dataset.keys !== keys) {
    el.replaceChildren(...view.options.map(optionButton));
    el.dataset.keys = keys;
    for (const icon of el.querySelectorAll("ha-icon, ha-svg-icon")) centreIconInk(icon);
  }
  for (const b of el.children) {
    const opt = view.options.find((o) => o.key === b.dataset.key);
    b.classList.toggle("on", Boolean(opt && opt.on));
    const idle = view.dial.disabled || !view.optionsReady;
    b.classList.toggle("idle", idle);
    b.setAttribute("aria-disabled", String(idle));
  }
  el.hidden = view.options.length === 0;
}
