/**
 * editor: the card's visual editor, built from HA's own ha-form.
 * In:  config and hass from HA
 * Out: "config-changed" events with the tidied config
 * The form is rebuilt from what the picked entities offer (editor-schema), filled so unset lists
 * show as all ticked, and tidied on the way out (editor-tidy).
 */
import { readFacts, findOffers } from "../pipeline.js";
import { buildSchema, LABELS, levelLabel } from "./editor-schema.js";
import { fillDefaults, tidy } from "./editor-tidy.js";

export class ClimateDialCardEditor extends HTMLElement {
  setConfig(config) { this._config = config; this._render(); }
  set hass(hass) { this._hass = hass; this._render(); }

  _render() {
    if (!this._hass || !this._config) return;
    const found = findOffers(readFacts(this._hass, this._config));
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (e) => {
        const config = tidy(e.detail.value, this._found);
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    this._found = found;
    this._form.computeLabel = (s) => LABELS[s.name] || levelLabel(found, s.name);
    this._form.hass = this._hass;
    this._form.schema = buildSchema(found);
    this._form.data = fillDefaults(this._config, found);
  }
}
