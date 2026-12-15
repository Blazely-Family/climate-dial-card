/**
 * render-glow: a soft inner glow in the mode colour while the device is running.
 * Drawn on its own layer inside the card so it never touches ha-card's own styling
 * (themes and card-mod keep working).
 * In:  create(); update(el, view) with view.running, view.tone
 * Out: a div.glow
 */
export function create() {
  const el = document.createElement("div");
  el.className = "glow";
  return el;
}

export function update(el, view) {
  el.classList.toggle("on", Boolean(view.running) && view.glow !== false);
  el.style.setProperty("--cdc-glow", view.tone);
}
