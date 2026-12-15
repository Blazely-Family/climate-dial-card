/**
 * centre-icon-ink: moves an icon so its drawn shape, not its 24×24 box, sits in the middle.
 * MDI icons are not all centred in their box (rotate-360 sits low, power-sleep sits left), so
 * a row of them looks uneven. This measures the drawn shape once the icon has rendered and
 * shifts the icon by the difference.
 * In:  centreIconInk(icon) with an ha-svg-icon or ha-icon element (already in the page)
 * Out: nothing; sets a translate on the icon
 */
const BOX = 24; // MDI's icon grid

/** The path inside an ha-svg-icon or ha-icon, once it has rendered. */
function findPath(icon) {
  const svgIcon = icon.localName === "ha-icon" ? icon.shadowRoot?.querySelector("ha-svg-icon") : icon;
  return svgIcon?.shadowRoot?.querySelector("svg path") || null;
}

const TRIES = 20; // an ha-icon loads its shape on its own time: look again for up to 2 s
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** The drawn shape's box in icon units, or null while there is nothing drawn yet. */
function measure(icon) {
  const path = findPath(icon);
  if (!path || !path.getAttribute("d")) return null;
  try {
    const box = path.getBBox();
    return box.width && box.height ? box : null;
  } catch { return null; }
}

export async function centreIconInk(icon) {
  let box = null;
  for (let i = 0; i < TRIES && !box; i++) {
    await icon.updateComplete;
    box = measure(icon);
    if (!box) await wait(100);
  }
  if (!box) return;
  const dx = BOX / 2 - (box.x + box.width / 2);
  const dy = BOX / 2 - (box.y + box.height / 2);
  /* In fractions of the icon's own size, so it holds at any icon size. */
  icon.style.translate = `${((dx / BOX) * 100).toFixed(1)}% ${((dy / BOX) * 100).toFixed(1)}%`;
}
