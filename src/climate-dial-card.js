/**
 * climate-dial-card: entry point. Registers the card with Home Assistant, builds the HA
 * control elements once, and on every update runs the pipeline and hands the view to each part.
 * Two layouts (view.layout): "dial" for a climate entity (ring, fan row, mode row) and "fan"
 * for a plain fan such as an air purifier (header line + one mode row; a one-row-tall card
 * shows just the header).
 * The card owns one ha-card and only fills the inside of it, so themes and card-mod still apply.
 * All the real work lives in ./nodes; see ./nodes/pipeline.js for the wiring.
 */
import { buildView, readFacts } from "./nodes/pipeline.js";
import { pickMode } from "./nodes/pick-mode.js";
import { createModeTargets } from "./nodes/remember-mode-targets.js";
import { STYLES } from "./nodes/styles.js";
import { loadHaElements } from "./nodes/load-ha-elements.js";
import { setMode } from "./nodes/act-mode.js";
import { createTargetControl } from "./nodes/act-temperature.js";
import { createFanSpeedControl } from "./nodes/act-fan-speed.js";
import { createHolds } from "./nodes/act-hold.js";
import { recheckEntities } from "./nodes/act-recheck.js";
import { runCardAction } from "./nodes/act-card.js";
import { toggleFan } from "./nodes/act-fan-toggle.js";
import { detectGesture } from "./nodes/detect-gesture.js";
import * as dial from "./nodes/render/render-dial.js";
import * as centre from "./nodes/render/render-centre.js";
import * as readingArcs from "./nodes/render/render-reading-arcs.js";
import * as targetFace from "./nodes/render/render-target-face.js";
import * as readingsFace from "./nodes/render/render-readings-face.js";
import * as fanFace from "./nodes/render/render-fan-face.js";
import * as fanButton from "./nodes/render/render-fan-button.js";
import * as options from "./nodes/render/render-options.js";
import * as modeRow from "./nodes/render/render-mode-row.js";
import * as glow from "./nodes/render/render-glow.js";
import * as header from "./nodes/render/render-header.js";
import * as fanPicker from "./nodes/render/render-fan-picker.js";
import * as fanStrip from "./nodes/render/render-fan-strip.js";
import { ClimateDialCardEditor } from "./nodes/editor/editor.js";

const VERSION = "0.3.4";
/** The fan picker closes itself this long after the last touch. */
const PICKER_CLOSE_MS = 8000;
const BUMP_MS = 250;
/** A plain fan card this tall or less is "one row": header only, the mode row on request (matches styles.js). */
const ONE_ROW_MAX_PX = 90;
/** Every part, in drawing order. Each has create(handlers) and update(element, view). */
const PARTS = { glow, header, readingArcs, dial, centre, targetFace, readingsFace, fanFace, fanButton, options, modeRow, fanPicker, fanStrip };

class ClimateDialCard extends HTMLElement {
  static getConfigElement() { return document.createElement("climate-dial-card-editor"); }
  static getStubConfig(hass) {
    const entity = Object.keys(hass.states).find((id) => id.startsWith("climate.")) || "";
    return { entity };
  }

  constructor() {
    super();
    this._target = createTargetControl(() => this._render());
    this._fanSpeed = createFanSpeedControl(() => this._render());
    this._holds = createHolds(() => this._render());
    this._modeTargets = createModeTargets();
    this._pickerOpen = false;
  }

  setConfig(config) {
    if (!config || !config.entity) throw new Error("Pick a climate or fan entity");
    this._config = { ...config };
    this._render();
  }

  set hass(hass) { this._hass = hass; this._render(); }

  get _isFan() { return String(this._config?.entity).startsWith("fan."); }
  getGridOptions() { return this._isFan ? { columns: 6, rows: 2, min_columns: 3, min_rows: 1 } : { columns: 6, rows: 5, min_columns: 4, min_rows: 4 }; }
  getCardSize() { return this._isFan ? 2 : 5; }

  connectedCallback() {
    loadHaElements().then(() => { this._ready = true; this._render(); });
  }

  /** Handlers the parts call when pressed. Each routes to one action node. */
  get _handlers() {
    const recheck = () => recheckEntities(this._hass, this._view.facts);
    return {
      preview: (value, kind) => (kind === "fan" ? this._fanSpeed.preview(value) : this._target.preview(value)),
      commit: (value, kind) => (kind === "fan" ? this._fanSpeed.commit(this._hass, this._view.levels, value) : this._target.commit(this._hass, this._view.facts, value)),
      nudge: (steps) => this._target.nudge(this._hass, this._view.facts, steps),
      nudgeFan: (steps) => this._fanSpeed.nudge(this._hass, this._view.levels, steps),
      togglePicker: () => this._setPicker(!this._pickerOpen),
      closePicker: () => this._setPicker(false),
      touchPicker: () => this._armPickerClose(),
      pickLevel: (key, { close = true } = {}) => {
        const level = this._view.levels?.items.find((l) => l.key === key);
        if (level) this._holds.hold("level", key, level.run(this._hass), recheck);
        if (close) this._setPicker(false); else this._armPickerClose();
      },
      toggleFan: () => toggleFan(this._hass, this._view.facts), /* no hold: turning on resumes whatever mode the fan had */
      openRow: () => this._openRow(),
      setMode: (mode) => { this._holds.hold("mode", mode, setMode(this._hass, this._view.facts, mode), recheck); this._closeRow(); },
      toggleOption: (key) => {
        const option = this._view.options.find((o) => o.key === key);
        /* A second press while the first is still on its way is ignored: run() toggles from
           what HA reports, so it would only send the same change again. */
        if (!option || `option:${key}` in this._holds.held) return;
        this._holds.hold(`option:${key}`, !option.on, option.run(this._hass), recheck);
      },
    };
  }

  /** One-row plain fan card: swap the header for the mode row until a pick or PICKER_CLOSE_MS. Out: true when it opened. */
  _openRow() {
    if (this._view?.layout !== "fan" || this._card.clientHeight > ONE_ROW_MAX_PX) return false;
    this._body.classList.replace("row-closed", "row-open") || this._body.classList.add("row-open");
    clearTimeout(this._rowTimer);
    this._rowTimer = setTimeout(() => this._closeRow(), PICKER_CLOSE_MS);
    return true;
  }

  _closeRow() {
    clearTimeout(this._rowTimer);
    /* row-closed lets the header rise back in (styles.js), only when the row was actually open */
    if (this._body?.classList.contains("row-open")) this._body.classList.replace("row-open", "row-closed");
  }

  _setPicker(open) {
    this._pickerOpen = open && Boolean(this._view?.fanReady);
    this._armPickerClose();
    this._render();
  }

  /** (Re)starts the auto-close timer while a picker is open. */
  _armPickerClose() {
    clearTimeout(this._pickerTimer);
    if (!this._pickerOpen) return;
    this._pickerTimer = setTimeout(() => this._setPicker(false), PICKER_CLOSE_MS);
  }

  /** Builds the card once: ha-card > glow + body > upper (dial area, fan row with its strip picker) / mode row; the slider picker lies over the two rows. */
  _build() {
    const root = this.shadowRoot || this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${STYLES}</style><ha-card><div class="body"><div class="upper"><div class="dial-area"><div class="dial"></div></div><div class="fan-row"><div class="divider"></div></div></div></div></ha-card>`;
    const h = this._handlers;
    const p = Object.fromEntries(Object.entries(PARTS).map(([name, part]) => [name, part.create(h)]));
    this._parts = p;
    this._card = root.querySelector("ha-card");
    this._dialBox = root.querySelector(".dial");
    this._fanRow = root.querySelector(".fan-row");
    this._dialBox.append(p.dial, p.readingArcs, p.centre);
    p.centre.querySelector(".faces").append(p.targetFace, p.readingsFace, p.fanFace);
    root.querySelector(".body").append(p.fanPicker);
    this._fanRow.prepend(p.fanButton);
    this._fanRow.append(p.options, p.fanStrip);
    root.querySelector(".body").append(p.modeRow);
    root.querySelector(".body").prepend(p.header);
    this._body = root.querySelector(".body");
    this._card.prepend(p.glow);
    detectGesture(this._card, (gesture) => runCardAction(this, this._config, gesture));
  }

  _render() {
    if (!this._hass || !this._config || !this._ready) return;
    if (!this._card) this._build();
    const facts = readFacts(this._hass, this._config);
    this._target.sync(facts);
    const reportedMode = pickMode(facts);
    this._modeTargets.note(reportedMode, facts.climate?.target);
    /* The target shown: one the user is setting, else (while a picked mode waits for the
       device) the target that mode had last time, else what HA reports. */
    const shownTarget = () => {
      const heldMode = this._holds.held.mode;
      const guess = heldMode && heldMode !== reportedMode ? this._modeTargets.get(heldMode) : null;
      return this._target.pending ?? guess;
    };
    const build = () => buildView(this._hass, this._config, shownTarget(), this._fanSpeed.pending, this._holds.held);
    this._view = build();
    if (this._holds.sync(this._view.actual)) this._view = build(); /* HA now agrees with a pick: draw from HA */
    this._fanSpeed.sync(this._view.levels);
    const v = this._view;
    this._body.dataset.layout = v.layout;
    if (!v.facts.climate && !v.facts.fan) {
      this._body.dataset.layout = "dial";
      this._parts.centre.querySelector(".name").textContent = `Not found: ${this._config.entity}`;
      return;
    }
    for (const [name, part] of Object.entries(PARTS)) part.update(this._parts[name], v);
    this._bumpTarget(v.readout?.targetText);

    /* Open picker: the dial always stays. A few speeds: the strip swaps into the fan row. Many
       speeds: the slider picker takes the fan row's and the mode row's place. */
    if (!v.fanReady) this._pickerOpen = false; /* the device went off: the picker shuts */
    const pickerOpen = this._pickerOpen;
    const sliderOpen = pickerOpen && v.picker === "slider";
    this._dialBox.dataset.face = v.face;
    this._dialBox.classList.toggle("fan-picking", sliderOpen);
    this._fanRow.classList.toggle("picker-open", sliderOpen);
    this._parts.modeRow.classList.toggle("picker-open", sliderOpen);
    this._parts.fanPicker.classList.toggle("open", sliderOpen);
    this._fanRow.classList.toggle("picking", pickerOpen && v.picker === "buttons");
    this._fanRow.hidden = !v.levels && v.options.length === 0;
    this._fanRow.classList.toggle("split", Boolean(v.levels) && v.options.length > 0);
  }
}

/** A small nudge on the target number when it changes, so a press visibly lands. */
ClimateDialCard.prototype._bumpTarget = function bumpTarget(text) {
  if (this._lastTarget !== undefined && text !== this._lastTarget) {
    const t = this._parts.targetFace.querySelector(".target");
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
