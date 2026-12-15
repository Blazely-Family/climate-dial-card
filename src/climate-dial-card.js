/**
 * climate-dial-card: entry point. Registers the card with Home Assistant, builds the HA
 * control elements once, and on every update runs the pipeline and hands the view to each part.
 * The card owns one ha-card and only fills the inside of it, so themes and card-mod still apply.
 * All the real work lives in ./nodes; see ./nodes/pipeline.js for the wiring.
 */
import { buildView, readFacts } from "./nodes/pipeline.js";
import { STYLES } from "./nodes/styles.js";
import { loadHaElements } from "./nodes/load-ha-elements.js";
import { setMode } from "./nodes/act-mode.js";
import { createTargetControl } from "./nodes/act-temperature.js";
import { runCardAction } from "./nodes/act-card.js";
import { detectGesture } from "./nodes/detect-gesture.js";
import * as dial from "./nodes/render/render-dial.js";
import * as centre from "./nodes/render/render-centre.js";
import * as chip from "./nodes/render/render-chip.js";
import * as stepper from "./nodes/render/render-stepper.js";
import * as strip from "./nodes/render/render-strip.js";
import * as modeRow from "./nodes/render/render-mode-row.js";
import * as glow from "./nodes/render/render-glow.js";
import * as readings from "./nodes/render/render-readings.js";
import * as fanPicker from "./nodes/render/render-fan-picker.js";
import { ClimateDialCardEditor } from "./nodes/editor/editor.js";

const VERSION = "0.1.0";
/** The speed strip closes this long after opening; the slider picker this long after the last touch. */
const CLOSE_MS = { strip: 4000, slider: 8000 };
const BUMP_MS = 250;

class ClimateDialCard extends HTMLElement {
  static getConfigElement() { return document.createElement("climate-dial-card-editor"); }
  static getStubConfig(hass) {
    const entity = Object.keys(hass.states).find((id) => id.startsWith("climate.")) || "";
    return { entity };
  }

  constructor() {
    super();
    this._target = createTargetControl(() => this._render());
    this._pickerOpen = false;
  }

  setConfig(config) {
    if (!config || !config.entity) throw new Error("Pick a climate entity");
    this._config = { ...config };
    this._render();
  }

  set hass(hass) { this._hass = hass; this._render(); }

  getGridOptions() { return { columns: 6, rows: 5, min_columns: 4, min_rows: 4 }; }
  getCardSize() { return 5; }

  connectedCallback() {
    loadHaElements().then(() => { this._ready = true; this._render(); });
  }

  /** Handlers the parts call when pressed. Each routes to one action node. */
  get _handlers() {
    return {
      preview: (value) => this._target.preview(value),
      commit: (value) => this._target.commit(this._hass, this._view.facts, value),
      nudge: (steps) => this._target.nudge(this._hass, this._view.facts, steps),
      toggleStrip: () => this._setPicker(!this._pickerOpen),
      closePicker: () => this._setPicker(false),
      touchPicker: () => this._armPickerClose(),
      pickLevel: (key, { close = true } = {}) => {
        const level = this._view.levels?.items.find((l) => l.key === key);
        if (level) level.run(this._hass);
        if (close) this._setPicker(false); else this._armPickerClose();
      },
      setMode: (mode) => setMode(this._hass, this._view.facts, mode),
      toggleOption: (key) => {
        const option = this._view.options.find((o) => o.key === key);
        if (option) option.run(this._hass);
      },
    };
  }

  _setPicker(open) {
    this._pickerOpen = open && Boolean(this._view?.levels);
    this._armPickerClose();
    this._render();
  }

  /** (Re)starts the auto-close timer while a picker is open. */
  _armPickerClose() {
    clearTimeout(this._pickerTimer);
    if (!this._pickerOpen) return;
    const ms = CLOSE_MS[this._view?.picker] || CLOSE_MS.strip;
    this._pickerTimer = setTimeout(() => this._setPicker(false), ms);
  }

  _build() {
    const root = this.shadowRoot || this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${STYLES}</style><ha-card><div class="body"><div class="dial-area"><div class="dial"><div class="bottom"></div></div></div></div></ha-card>`;
    const card = root.querySelector("ha-card");
    const h = this._handlers;
    this._parts = {
      glow: glow.create(),
      dial: dial.create(h),
      centre: centre.create(),
      chip: chip.create(h),
      stepper: stepper.create(h),
      strip: strip.create(h),
      modeRow: modeRow.create(h),
      readings: readings.create(),
      fanPicker: fanPicker.create(h),
    };
    const p = this._parts;
    const dialBox = root.querySelector(".dial");
    dialBox.prepend(p.dial, p.centre, p.readings);
    root.querySelector(".dial-area").append(p.fanPicker);
    this._dialBox = dialBox;
    const target = p.centre.querySelector(".target");
    target.replaceWith(p.stepper);
    p.stepper.querySelector(".target-slot").append(target);
    this._bottom = root.querySelector(".bottom");
    this._bottom.append(p.chip, p.strip);
    root.querySelector(".body").append(p.modeRow);
    card.prepend(p.glow);
    detectGesture(card, (gesture) => runCardAction(this, this._config, gesture));
    this._card = card;
  }

  _render() {
    if (!this._hass || !this._config || !this._ready) return;
    if (!this._card) this._build();
    this._target.sync(readFacts(this._hass, this._config));
    this._view = buildView(this._hass, this._config, this._target.pending);
    const v = this._view;
    if (!v.facts.climate) {
      this._parts.centre.querySelector(".name").textContent = `Not found: ${this._config.entity}`;
      return;
    }
    glow.update(this._parts.glow, v);
    dial.update(this._parts.dial, v);
    centre.update(this._parts.centre, v);
    chip.update(this._parts.chip, v);
    stepper.update(this._parts.stepper, v);
    strip.update(this._parts.strip, v);
    modeRow.update(this._parts.modeRow, v);
    readings.update(this._parts.readings, v);
    fanPicker.update(this._parts.fanPicker, v);
    this._dialBox.classList.toggle("face-readings", v.face === "readings");
    this._bumpTarget(v.readout?.targetText);

    const open = this._pickerOpen && Boolean(v.levels);
    const stripOpen = open && v.picker === "strip";
    const sliderOpen = open && v.picker === "slider";
    this._parts.chip.classList.toggle("strip-hidden", stripOpen);
    this._parts.strip.hidden = !stripOpen;
    this._parts.fanPicker.classList.toggle("open", sliderOpen);
    this._dialBox.classList.toggle("picker-open", sliderOpen);
  }
}

/** A small nudge on the target number when it changes, so a press visibly lands. */
ClimateDialCard.prototype._bumpTarget = function bumpTarget(text) {
  if (this._lastTarget !== undefined && text !== this._lastTarget) {
    const t = this._parts.stepper.querySelector(".target");
    t.classList.remove("bump");
    void t.offsetWidth;
    t.classList.add("bump");
    clearTimeout(this._bumpTimer);
    this._bumpTimer = setTimeout(() => t.classList.remove("bump"), BUMP_MS);
  }
  this._lastTarget = text;
};

if (!customElements.get("climate-dial-card-editor")) customElements.define("climate-dial-card-editor", ClimateDialCardEditor);
if (!customElements.get("climate-dial-card")) customElements.define("climate-dial-card", ClimateDialCard);

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "climate-dial-card")) {
  window.customCards.push({ type: "climate-dial-card", name: "Climate Dial Card", description: "Thermostat dial with fan speed, swing and presets in one compact card.", preview: true });
}
console.info(`%c CLIMATE-DIAL-CARD %c ${VERSION} `, "background:#ffb300;color:#000", "");
