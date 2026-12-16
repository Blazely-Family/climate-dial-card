/**
 * pipeline: the wiring. Lists which node runs at each stage; no logic of its own.
 *   1. READERS   hass + config  -> facts           (each reader fills one key)
 *      ADJUSTERS facts + config -> facts           (card settings that override what a device says)
 *   2. SOURCES   facts          -> what the device offers
 *        MODE_SOURCES   -> mode buttons        (all lists joined)
 *        LEVEL_SOURCES  -> fan levels          (first source that answers wins)
 *        OPTION_SOURCES -> option toggles      (all lists joined; first of a key wins)
 *      HOLDS     the user's standing picks laid over the reported mode, options and level
 *   3. PICKERS   facts + found + config -> view   (current mode, colour, face, filtered items,
 *                                                  shortcuts, fan label, gauge, ready, fan dial,
 *                                                  reading arcs, words)
 *   4. PARTS     view -> HA elements on screen (render/*.js, created once, updated each time)
 * Two layouts share all of this: "dial" (a climate entity: the ring, fan row, mode row) and
 * "fan" (a plain fan such as a purifier: a header line and one row of modes, no ring).
 * To add a feature, add a node file and list it here.
 */
import { readClimate } from "./read-climate.js";
import { readFan } from "./read-fan.js";
import { readPower } from "./read-power.js";
import { readHumidity } from "./read-humidity.js";
import { readTemperature } from "./read-temperature.js";
import { readFeatures } from "./read-features.js";
import { readAir } from "./read-air.js";
import { readFilter } from "./read-filter.js";
import { applyTargetStep } from "./apply-target-step.js";
import * as climateModes from "./modes/climate-modes.js";
import * as fanOnlyMode from "./modes/fan-only-mode.js";
import * as fanDeviceModes from "./modes/fan-device-modes.js";
import * as featureSpeed from "./levels/feature-speed.js";
import * as climateFanModes from "./levels/climate-fan-modes.js";
import * as fanSpeeds from "./levels/fan-speeds.js";
import * as featureDirection from "./options/feature-direction.js";
import * as fanSwing from "./options/fan-swing.js";
import * as climateSwing from "./options/climate-swing.js";
import * as fanDirection from "./options/fan-direction.js";
import * as fanPresets from "./options/fan-presets.js";
import * as climatePresets from "./options/climate-presets.js";
import { pickMode } from "./pick-mode.js";
import { pickTone } from "./pick-tone.js";
import { pickItems } from "./pick-items.js";
import { pickReadout } from "./pick-readout.js";
import { pickFace } from "./pick-face.js";
import { pickShortcuts } from "./pick-shortcuts.js";
import { pickFanLabel } from "./pick-fan-label.js";
import { pickFanReady } from "./pick-fan-ready.js";
import { pickFanGauge } from "./pick-fan-gauge.js";
import { pickOptionsReady } from "./pick-options-ready.js";
import { pickFanDial } from "./pick-fan-dial.js";
import { pickReadingArcs } from "./pick-reading-arcs.js";
import { applyHolds, actualPicks } from "./apply-holds.js";
import { pickAir } from "./pick-air.js";
import { pickFilter } from "./pick-filter.js";
import { pickFanDeviceLook } from "./pick-fan-device-look.js";
import { pickFanDeviceGauge } from "./pick-fan-device-gauge.js";

/** Up to this many speeds the fan picker is a row of buttons; above it, a slider with shortcuts. */
export const MAX_BUTTON_SPEEDS = 3;

export const READERS = { climate: readClimate, fan: readFan, power: readPower, humidity: readHumidity, temperature: readTemperature, features: readFeatures, air: readAir, filter: readFilter };
export const ADJUSTERS = { climate: applyTargetStep };

export const MODE_SOURCES = [climateModes, fanOnlyMode, fanDeviceModes];
export const LEVEL_SOURCES = [featureSpeed, climateFanModes, fanSpeeds];
export const OPTION_SOURCES = [fanSwing, climateSwing, featureDirection, fanDirection, fanPresets, climatePresets];

/** Stage 1. In: hass, config. Out: facts = { climate, fan, power, humidity, temperature, features, air, filter }. */
export function readFacts(hass, config) {
  const facts = {};
  for (const [key, read] of Object.entries(READERS)) facts[key] = read(hass, config);
  for (const [key, adjust] of Object.entries(ADJUSTERS)) facts[key] = adjust(facts[key], config);
  return facts;
}

/**
 * Stage 2. In: facts. Out: found = { modes[], levels | null, options[] } (everything the device offers).
 * A plain fan (no climate entity, e.g. a purifier) has no fan row: all it offers is its one
 * row of modes (fan-device-modes), so it gets no level or option sources.
 */
export function findOffers(facts) {
  const modes = MODE_SOURCES.flatMap((s) => s.detect(facts));
  if (!facts.climate) return { modes, levels: null, options: [] };
  let levels = null;
  for (const s of LEVEL_SOURCES) { levels = s.detect(facts); if (levels) break; }
  const seen = new Set();
  const options = OPTION_SOURCES.flatMap((s) => s.detect(facts)).filter((o) => !seen.has(o.key) && seen.add(o.key));
  return { modes, levels, options };
}

/**
 * Stages 1-3. In: hass, config, pending target (or null), pending fan speed (or null),
 * held picks (from act-hold, or {}). Out: view (everything the parts draw); view.actual holds
 * the mode, level and options as HA reports them, for act-hold's sync.
 */
export function buildView(hass, config, pending, fanPending = null, held = {}) {
  const facts = readFacts(hass, config);
  const found = findOffers(facts);
  const reportedMode = pickMode(facts);
  const reportedItems = pickItems(found, config);
  const { mode, items } = applyHolds(reportedMode, reportedItems, held);
  const c = facts.climate;
  const running = Boolean(mode && mode !== "off");
  const readout = pickReadout(facts, mode, config, pending);
  const fanOn = facts.fan ? facts.fan.on : running;
  const fanReady = pickFanReady(items.levels, fanOn);
  const fanDial = pickFanDial(items.levels, fanPending);
  const face = pickFace(mode, facts, fanDial, fanReady);
  const air = pickAir(facts);
  return {
    facts,
    layout: c ? "dial" : "fan",
    name: config.name || c?.name || facts.fan?.name || config.entity,
    air,
    filter: pickFilter(facts, config),
    look: c ? null : pickFanDeviceLook(mode, facts.fan),
    speedGauge: c ? null : pickFanDeviceGauge(facts.fan),
    found,
    actual: actualPicks(reportedMode, reportedItems),
    mode,
    running,
    tone: pickTone(running ? mode : "off"),
    modes: items.modes,
    options: items.options,
    optionsReady: pickOptionsReady(running),
    levels: items.levels,
    shortcuts: pickShortcuts(items.levels, config),
    picker: items.levels ? (items.levels.items.filter((l) => !l.auto).length > MAX_BUTTON_SPEEDS ? "slider" : "buttons") : null,
    fanLabel: pickFanLabel(items.levels, fanOn),
    fanGauge: pickFanGauge(items.levels, fanOn),
    fanReady,
    fanDial,
    face,
    fanOn,
    glow: config.glow,
    readout,
    arcs: pickReadingArcs(readout, c?.unit, config, air),
    dial: !c ? { disabled: !facts.fan?.available } : /* a plain fan has no dial; this only greys its mode row when unavailable */ face === "fan" ? {
      kind: "fan",
      min: fanDial.min,
      max: fanDial.max,
      step: 1,
      value: fanDial.value,
      current: undefined,
      mode: "start",
      inactive: false,
      disabled: !c.available,
    } : {
      kind: "temperature",
      min: c.min,
      max: c.max,
      step: c.step,
      // On the readings face (nothing to set) the ring stays whole and idle, with no handle or
      // marker, as the track for the reading bars.
      value: face === "readings" ? undefined : readout?.target ?? undefined,
      current: face === "readings" ? undefined : facts.temperature ?? c.current,
      mode: mode === "cool" ? "end" : "start",
      inactive: !running,
      disabled: !c.available,
    },
  };
}
