/**
 * air tests: plain fans (purifiers), and air-quality / filter readings found on a device.
 * Made-up devices from fixtures.js; no browser needed.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { buildView } from "../src/nodes/pipeline.js";
import { setMode } from "../src/nodes/act-mode.js";
import {
  hassWith, purifier, purifierEntities, combinedHeater, combinedHeaterEntities,
  combinedHeaterHardware, combinedHeaterHardwareEntities, combinedHeaterDevices, ducted,
} from "./fixtures.js";

const P = "fan.den_purifier";
const purifierHass = (change = () => {}) => {
  const states = structuredClone(purifier);
  change(states);
  return hassWith(states, purifierEntities);
};

test("a plain fan gets the fan layout: one row of Off, presets (Sleep before Auto) and speeds, no fan row", () => {
  const v = buildView(purifierHass(), { entity: P }, null);
  assert.equal(v.layout, "fan");
  assert.deepEqual(v.modes.map((m) => m.value), ["off", "preset:sleep", "preset:auto", "speed:1", "speed:2", "speed:3"]);
  assert.equal(v.mode, "preset:auto");
  assert.equal(v.levels, null);
  assert.deepEqual(v.options, []);
  assert.equal(v.look.word, "Auto");
  assert.equal(v.name, "Den Purifier");
});

test("a hand-picked speed lights that speed in the fan colour (red is for bad air); off lights Off", () => {
  const speed = buildView(purifierHass((s) => { s[P].attributes.preset_mode = null; s[P].attributes.percentage = 67; }), { entity: P }, null);
  assert.equal(speed.mode, "speed:2");
  assert.match(speed.tone, /--state-fan-active-color/);
  assert.equal(speed.look.speed, true);
  assert.equal(speed.look.word, "Manual");
  const off = buildView(purifierHass((s) => { s[P].state = "off"; }), { entity: P }, null);
  assert.equal(off.mode, "off");
  assert.equal(off.air, null, "a purifier that is off shows no (stale) air reading");
});

test("purifier mode buttons call the fan's own services", async () => {
  const hass = purifierHass();
  const facts = buildView(hass, { entity: P }, null).facts;
  await setMode(hass, facts, "speed:3");
  await setMode(hass, facts, "preset:sleep");
  await setMode(hass, facts, "off");
  assert.deepEqual(hass.calls, [
    `fan.set_percentage {"entity_id":"${P}","percentage":100}`,
    `fan.set_preset_mode {"entity_id":"${P}","preset_mode":"sleep"}`,
    `fan.turn_off {"entity_id":"${P}"}`,
  ]);
});

test("air band and filter come from the device's own sensors", () => {
  const v = buildView(purifierHass((s) => { s["sensor.den_purifier_pm2_5"].state = "22"; s["sensor.den_purifier_filter_progress"].state = "6"; }), { entity: P }, null);
  assert.equal(v.air.band, "moderate");
  assert.deepEqual(v.filter, { due: true, percent: 6 });
});

test("a combined device finds air and filter on the hardware it is 'via' (least filter life wins)", () => {
  const hass = hassWith({ ...structuredClone(combinedHeater), ...structuredClone(combinedHeaterHardware) }, { ...combinedHeaterEntities, ...combinedHeaterHardwareEntities });
  hass.devices = combinedHeaterDevices;
  hass.states["climate.nook_heater"].state = "off";
  const v = buildView(hass, { entity: "climate.nook_heater" }, null);
  assert.equal(v.layout, "dial");
  assert.equal(v.air.band, "good");
  assert.deepEqual(v.filter, { due: false, percent: 64 });
  assert.equal(v.arcs.split, 3, "with an air reading the off ring is shared three ways");
});

test("air_sensors lets a climate card borrow a purifier's readings; without any the ring stays in halves", () => {
  const states = { ...structuredClone(ducted), ...structuredClone(purifier) };
  const borrowed = buildView(hassWith(states), { entity: "climate.hall_ac", air_sensors: ["sensor.den_purifier_pm2_5"] }, null);
  assert.equal(borrowed.air.band, "good");
  const plain = buildView(hassWith(structuredClone(ducted)), { entity: "climate.hall_ac" }, null);
  assert.equal(plain.air, null);
  assert.equal(plain.arcs.split, 2);
});

test("the purifier header's speed wedge follows the fan's speed, and hides while off", () => {
  assert.ok(Math.abs(buildView(purifierHass((s) => { s[P].attributes.preset_mode = null; s[P].attributes.percentage = 67; }), { entity: P }, null).speedGauge - 0.67) < 0.01);
  assert.equal(buildView(purifierHass((s) => { s[P].state = "off"; s[P].attributes.percentage = 0; }), { entity: P }, null).speedGauge, null);
});

test("borrowed air readings follow their purifier: none while it is off", () => {
  const states = { ...structuredClone(ducted), ...structuredClone(purifier) };
  const cfg = { entity: "climate.hall_ac", air_sensors: ["sensor.den_purifier_pm2_5", "sensor.den_purifier_pm10"] };
  assert.equal(buildView(hassWith(states, purifierEntities), cfg, null).air.band, "good");
  states[P].state = "off";
  assert.equal(buildView(hassWith(states, purifierEntities), cfg, null).air, null);
});
