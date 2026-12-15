/**
 * render-dial: HA's own thermostat dial (ha-control-circular-slider). It sets the target
 * temperature, or on the "fan" face the fan speed (view.dial.kind says which).
 * In:  create(handlers) with handlers.preview(value, kind) while dragging, handlers.commit(value, kind) on release
 *      update(el, view) with view.dial = { kind, min, max, step, value, current, mode, inactive, disabled }
 * Out: the slider element
 * Colour comes from --control-circular-slider-color, set from the mode's tone.
 */
export function create(handlers) {
  const el = document.createElement("ha-control-circular-slider");
  el.className = "dial-slider";
  el.dataset.control = "dial";
  el.setAttribute("prevent-interaction-on-scroll", "");
  el.addEventListener("value-changing", (e) => { e.stopPropagation(); if (e.detail?.value != null) handlers.preview(e.detail.value, el.dataset.kind); });
  el.addEventListener("value-changed", (e) => { e.stopPropagation(); if (e.detail?.value != null) handlers.commit(e.detail.value, el.dataset.kind); });
  return el;
}

export function update(el, view) {
  const d = view.dial;
  el.dataset.kind = d.kind || "temperature";
  el.min = d.min;
  el.max = d.max;
  el.step = d.step;
  el.value = d.value;
  el.current = d.current ?? undefined;
  el.mode = d.mode;
  el.inactive = d.inactive;
  el.disabled = d.disabled;
  el.label = d.kind === "fan" ? "Fan speed" : view.readout?.name;
  el.style.setProperty("--control-circular-slider-color", view.tone);
}
