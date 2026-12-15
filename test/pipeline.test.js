/**
 * pipeline tests: readers, sources and pickers against made-up devices (no browser needed).
 */
import test from "node:test";
import assert from "node:assert/strict";
import { buildView } from "../src/nodes/pipeline.js";
import { hassWith, ducted, splitSystem, fanHeater, panelHeater } from "./fixtures.js";

const heaterConfig = { entity: "climate.study_heater", fan_entity: "fan.study_heater", power_entity: "switch.study_heater_power", humidity_entity: "sensor.study_humidity" };

test("ducted AC: its own modes, named fan levels, current level", () => {
  const v = buildView(hassWith(ducted), { entity: "climate.hall_ac" }, null);
  assert.equal(v.mode, "cool");
  assert.deepEqual(v.modes.map((m) => m.value), ["off", "fan_only", "dry", "cool", "heat_cool", "heat"]);
  assert.deepEqual(v.levels.items.map((l) => l.name), ["Low", "Mid", "High"]);
  assert.equal(v.levels.current, "Mid");
  assert.equal(v.dial.mode, "end");
  assert.equal(v.readout.targetText, "22");
  assert.deepEqual(v.options, []);
});

test("split system: auto level, tidied names, climate swing", () => {
  const v = buildView(hassWith(splitSystem), { entity: "climate.loft_ac" }, null);
  assert.deepEqual(v.levels.items.map((l) => [l.key, l.name, l.auto]), [["auto", "Auto", true], ["minimum", "Minimum", false], ["low", "Low", false], ["medium-high", "Medium high", false], ["max", "Max", false]]);
  assert.deepEqual(v.options.map((o) => [o.key, o.on]), [["swing", true]]);
  assert.equal(v.fanOn, false, "chip greys out while the AC is off");
});

test("fan heater: virtual Fan mode, fan speeds, swing/reverse/sleep, humidity sensor", () => {
  const v = buildView(hassWith(fanHeater), heaterConfig, null);
  assert.equal(v.mode, "fan_only", "climate off + fan on reads as Fan");
  assert.deepEqual(v.modes.map((m) => m.value), ["off", "fan_only", "heat"]);
  assert.equal(v.levels.items.length, 11);
  assert.equal(v.levels.current, "auto");
  assert.deepEqual(v.options.map((o) => o.key), ["swing", "reverse", "fan_preset:sleep_wind"]);
  assert.equal(v.options.find((o) => o.key === "fan_preset:sleep_wind").label, "Sleep");
  assert.equal(v.readout.humidity, 47.4);
  assert.equal(v.readout.targetText, "23.5");
});

test("fan heater: sleep preset keeps the speed level", () => {
  const states = structuredClone(fanHeater);
  Object.assign(states["fan.study_heater"].attributes, { preset_mode: "sleep_wind", percentage: 30 });
  const v = buildView(hassWith(states), heaterConfig, null);
  assert.equal(v.levels.current, "30");
  assert.equal(v.options.find((o) => o.key === "fan_preset:sleep_wind").on, true);
});

test("fan heater: everything off reads Off", () => {
  const states = structuredClone(fanHeater);
  states["fan.study_heater"].state = "off";
  const v = buildView(hassWith(states), heaterConfig, null);
  assert.equal(v.mode, "off");
  assert.equal(v.running, false);
  assert.equal(v.levels.current, null);
});

test("panel heater: presets become options, no fan levels", () => {
  const v = buildView(hassWith(panelHeater), { entity: "climate.den_panel" }, null);
  assert.equal(v.levels, null);
  assert.deepEqual(v.options.map((o) => [o.label, o.on]), [["Full", true], ["Eco", false]]);
  assert.deepEqual(v.modes.map((m) => m.value), ["off", "heat"]);
});

test("settings: pick levels, rename them, hide options and modes", () => {
  const config = { ...heaterConfig, levels: ["auto", "20", "50", "100"], level_names: { 20: "Low", 100: "Max" }, options: ["swing"], modes: ["off", "heat"] };
  const v = buildView(hassWith(fanHeater), config, null);
  assert.deepEqual(v.levels.items.map((l) => l.name), ["Auto", "Low", "5", "Max"]);
  assert.deepEqual(v.options.map((o) => o.key), ["swing"]);
  assert.deepEqual(v.modes.map((m) => m.value), ["off", "heat"]);
});

test("pending target shows before HA confirms it", () => {
  const v = buildView(hassWith(ducted), { entity: "climate.hall_ac" }, 25);
  assert.equal(v.readout.targetText, "25");
  assert.equal(v.dial.value, 25);
});

test("missing entity gives no climate facts", () => {
  const v = buildView(hassWith({}), { entity: "climate.nope" }, null);
  assert.equal(v.facts.climate, null);
});
