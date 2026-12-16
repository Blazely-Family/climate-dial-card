/**
 * load-ha-elements: makes sure Home Assistant's own control elements are defined before the
 * card draws. HA loads them lazily, so the card asks HA's card helpers to load the cards and
 * more-info panels that use them, then waits for each element name.
 * In:  nothing
 * Out: promise that resolves when the elements exist (or after 10 s, so the card never hangs)
 */
export const NEEDED = [
  "ha-control-circular-slider",
  "ha-control-select",
  "ha-control-slider",
  "ha-control-button",
  "ha-svg-icon",
  "ha-tile-icon",
  "ha-state-icon",
];

let loading = null;

async function askHaToLoad() {
  const helpers = await window.loadCardHelpers?.();
  if (!helpers) return;
  try { helpers.createCardElement({ type: "thermostat", entity: "climate.preload" }); } catch (e) { /* only loading code */ }
  try { helpers.createCardElement({ type: "tile", entity: "climate.preload", features: [{ type: "climate-hvac-modes" }] }); } catch (e) { /* only loading code */ }
  for (const domain of ["climate", "fan", "cover"]) {
    try { await helpers.importMoreInfoControl?.(domain); } catch (e) { /* only loading code */ }
  }
}

export function loadHaElements() {
  if (NEEDED.every((name) => customElements.get(name))) return Promise.resolve();
  if (!loading) {
    const ready = Promise.all(NEEDED.map((name) => customElements.whenDefined(name)));
    const giveUp = new Promise((resolve) => setTimeout(resolve, 10000));
    loading = askHaToLoad().then(() => Promise.race([ready, giveUp]));
  }
  return loading;
}
