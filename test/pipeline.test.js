/**
 * pipeline tests: readers, sources and pickers against made-up devices (no browser needed).
 */
import test from "node:test";
import assert from "node:assert/strict";
import { buildView } from "../src/nodes/pipeline.js";
import { hassWith, ducted, splitSystem, fanHeater, panelHeater, manySpeeds } from "./fixtures.js";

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

test("faces: heat shows the target, fan only shows the fan speed, off shows room readings", () => {
  const off = buildView(hassWith(ducted), { entity: "climate.hall_ac" }, null);
  assert.equal(off.face, "controls", "cooling has a target");
  const states = structuredClone(fanHeater);
  assert.equal(buildView(hassWith(states), heaterConfig, null).face, "fan", "fan only");
  states["climate.study_heater"].state = "heat";
  assert.equal(buildView(hassWith(states), heaterConfig, null).face, "controls");
  states["climate.study_heater"].state = "off";
  states["fan.study_heater"].state = "off";
  assert.equal(buildView(hassWith(states), heaterConfig, null).face, "readings", "off");
});

test("fan face: the ring runs over the speeds and the middle shows the speed", () => {
  const states = structuredClone(fanHeater);
  states["fan.study_heater"].attributes.preset_mode = null;
  states["fan.study_heater"].attributes.percentage = 30;
  const v = buildView(hassWith(states), heaterConfig, null);
  assert.equal(v.face, "fan");
  assert.equal(v.dial.kind, "fan");
  assert.deepEqual([v.dial.min, v.dial.max, v.dial.step, v.dial.value], [0, 10, 1, 3], "a device with Auto gets a stop below 1");
  assert.equal(v.fanDial.text, "3");
  const auto = buildView(hassWith(fanHeater), heaterConfig, null);
  assert.equal(auto.fanDial.text, "Auto");
  assert.equal(auto.dial.value, 0, "Auto sits at the ring's start");
  assert.equal(auto.fanDial.canLower, false);
  assert.equal(buildView(hassWith(states), heaterConfig, null, 0).fanDial.text, "Auto", "− from 1 shows Auto at once");
  assert.equal(buildView(hassWith(states), heaterConfig, null, 7).fanDial.text, "7", "a pending speed shows at once");
  const named = structuredClone(manySpeeds);
  named["climate.attic_ac"].state = "fan_only";
  const n = buildView(hassWith(named), { entity: "climate.attic_ac" }, null);
  assert.equal(n.face, "fan");
  assert.equal(n.fanDial.text, "6", "a named speed shows as its number (high is 6 of 8)");
  assert.equal(n.fanDial.numeric, true);
});

test("fan with 10 speeds gets a slider and default Low/Med/High at 3, 7, 10", () => {
  const v = buildView(hassWith(fanHeater), heaterConfig, null);
  assert.equal(v.picker, "slider");
  assert.deepEqual(v.shortcuts, [{ name: "Low", key: "30" }, { name: "Med", key: "70" }, { name: "High", key: "100" }]);
});

test("3 speeds are buttons; 4 or more get the slider", () => {
  const v = buildView(hassWith(splitSystem), { entity: "climate.loft_ac" }, null);
  assert.equal(v.picker, "slider");
  const d = buildView(hassWith(ducted), { entity: "climate.hall_ac" }, null);
  assert.equal(d.picker, "buttons");
});

test("fan button says the level in words, and Off when the fan is not running", () => {
  assert.equal(buildView(hassWith(ducted), { entity: "climate.hall_ac" }, null).fanLabel, "Mid");
  assert.equal(buildView(hassWith(fanHeater), heaterConfig, null).fanLabel, "Auto");
  const states = structuredClone(fanHeater);
  states["fan.study_heater"].state = "off";
  assert.equal(buildView(hassWith(states), heaterConfig, null).fanLabel, "Off");
  assert.equal(buildView(hassWith(panelHeater), { entity: "climate.den_panel" }, null).fanLabel, null);
});

test("custom shortcuts replace the defaults; unknown levels are dropped", () => {
  const v = buildView(hassWith(fanHeater), { ...heaterConfig, shortcuts: [{ name: "Quiet", level: "10" }, { name: "Blast", level: "100" }, { name: "Bad", level: "15" }] }, null);
  assert.deepEqual(v.shortcuts, [{ name: "Quiet", key: "10" }, { name: "Blast", key: "100" }]);
});

test("picked temperature sensor overrides the device's reading", () => {
  const states = { ...structuredClone(panelHeater), "sensor.den_temp": { state: "18.2", attributes: {} } };
  const v = buildView(hassWith(states), { entity: "climate.den_panel", temperature_entity: "sensor.den_temp" }, null);
  assert.equal(v.readout.current, 18.2);
  assert.equal(v.dial.current, 18.2);
});

test("named speeds that go above high: the last shortcut is the top speed", () => {
  const v = buildView(hassWith(manySpeeds), { entity: "climate.attic_ac" }, null);
  assert.deepEqual(v.shortcuts.map((s) => `${s.name}=${s.key}`), ["Low=low", "Med=medium", "Max=max"]);
});

test("settings: an option can be given its own name and icon", () => {
  const config = { ...heaterConfig, option_names: { reverse: "Diffused" }, option_icons: { reverse: "mdi:air-purifier" } };
  const v = buildView(hassWith(fanHeater), config, null);
  const reverse = v.options.find((o) => o.key === "reverse");
  assert.equal(reverse.label, "Diffused");
  assert.equal(reverse.icon, "mdi:air-purifier");
  const swing = v.options.find((o) => o.key === "swing");
  assert.equal(swing.label, "Swing");
  assert.equal(swing.icon, null);
});

test("option toggles are only pressable while the device runs, and keep their state when off", () => {
  const cfg = { entity: "climate.study_heater", fan_entity: "fan.study_heater" };
  assert.equal(buildView(hassWith(fanHeater), cfg, null).optionsReady, true);
  const states = structuredClone(fanHeater);
  states["fan.study_heater"].state = "off";
  states["fan.study_heater"].attributes.oscillating = true;
  const off = buildView(hassWith(states), cfg, null);
  assert.equal(off.optionsReady, false);
  assert.equal(off.options.find((o) => o.key === "swing").on, true);
});

test("fan can only be picked while it runs", () => {
  assert.equal(buildView(hassWith(manySpeeds), { entity: "climate.attic_ac" }, null).fanReady, true);
  const states = structuredClone(manySpeeds);
  states["climate.attic_ac"].state = "off";
  assert.equal(buildView(hassWith(states), { entity: "climate.attic_ac" }, null).fanReady, false);
  assert.equal(buildView(hassWith(panelHeater), { entity: "climate.den_panel" }, null).fanReady, false);
});

test("fan gauge is the speed's share of the top speed; none for Auto, off or no fan", () => {
  assert.equal(buildView(hassWith(manySpeeds), { entity: "climate.attic_ac" }, null).fanGauge, 6 / 8);
  assert.equal(buildView(hassWith(ducted), { entity: "climate.hall_ac" }, null).fanGauge, 2 / 3);
  assert.equal(buildView(hassWith(fanHeater), heaterConfig, null).fanGauge, null);
  assert.equal(buildView(hassWith(panelHeater), { entity: "climate.den_panel" }, null).fanGauge, null);
});

test("reading bars: temperature and humidity as shares of their ranges, ranges set per card", async () => {
  const { pickReadingArcs } = await import("../src/nodes/pick-reading-arcs.js");
  const a = pickReadingArcs({ current: 20, humidity: 50 }, "°C");
  assert.equal(a.temp.share, 0.5, "default 5 to 35 °C");
  assert.equal(a.hum.share, 0.5, "default 30 to 70 %");
  assert.equal(pickReadingArcs({ current: 40 }, "°C").temp.share, 1, "clamped to the range");
  assert.equal(pickReadingArcs({ current: 68 }, "°F").temp.share, 0.5, "default 41 to 95 °F");
  assert.equal(pickReadingArcs({ current: 20, humidity: 20 }, "°C").hum.share, 0, "clamped at the bottom too");
  assert.equal(pickReadingArcs({ current: 20 }, "°C").hum, null, "no humidity, no bar");
  const cfg = { temperature_bar_min: 10, temperature_bar_max: 30, humidity_bar_min: 20, humidity_bar_max: 60 };
  const b = pickReadingArcs({ current: 15, humidity: 50 }, "°C", cfg);
  assert.equal(b.temp.share, 0.25);
  assert.equal(b.hum.share, 0.75);
  assert.equal(pickReadingArcs({ current: 20 }, "°C", { temperature_bar_min: 30, temperature_bar_max: 10 }).temp.share, 0.5, "a backwards range falls back to the default");
  assert.equal(pickReadingArcs({ current: 20 }, "°C", { temperature_bar_max: 25 }).temp.share, 0.75, "one end set, the other default");
});

test("combined device: speed and direction come from features on the climate's own device", async () => {
  const { combinedHeater, combinedHeaterEntities } = await import("./fixtures.js");
  const hass = hassWith(structuredClone(combinedHeater), combinedHeaterEntities);
  const v = buildView(hass, { entity: "climate.nook_heater" }, null);
  assert.equal(v.mode, "fan_only");
  assert.deepEqual(v.levels.items.map((l) => l.name), ["Auto", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
  assert.equal(v.levels.current, "30");
  assert.equal(v.picker, "slider");
  assert.deepEqual(v.options.map((o) => o.key), ["swing", "reverse", "preset:sleep"]);
  assert.equal(v.options[1].on, false);
  v.levels.items[5].run(hass);
  v.options[1].run(hass);
  v.levels.items[0].run(hass);
  assert.deepEqual(hass.calls, [
    'number.set_value {"entity_id":"number.nook_heater_fan_speed","value":50}',
    'select.select_option {"entity_id":"select.nook_heater_direction","option":"reverse"}',
    'climate.set_fan_mode {"entity_id":"climate.nook_heater","fan_mode":"auto"}',
  ]);
});

test("combined device: Auto fan mode wins over the speed number; off reads no speed", async () => {
  const { combinedHeater, combinedHeaterEntities } = await import("./fixtures.js");
  const states = structuredClone(combinedHeater);
  states["climate.nook_heater"].attributes.fan_mode = "auto";
  assert.equal(buildView(hassWith(states, combinedHeaterEntities), { entity: "climate.nook_heater" }, null).levels.current, "auto");
  states["climate.nook_heater"].attributes.fan_mode = "low";
  states["number.nook_heater_fan_speed"].state = "0";
  assert.equal(buildView(hassWith(states, combinedHeaterEntities), { entity: "climate.nook_heater" }, null).levels.current, null);
});

test("no registry entry: no features, nothing breaks", () => {
  const v = buildView(hassWith(fanHeater), { entity: "climate.study_heater" }, null);
  assert.equal(v.facts.features, null);
});

test("a room temperature sensor with many decimals is rounded (display precision, else one decimal)", async () => {
  const { readTemperature } = await import("../src/nodes/read-temperature.js");
  const states = { "sensor.avg": { state: "21.33333", attributes: {} } };
  assert.equal(readTemperature({ states }, { temperature_entity: "sensor.avg" }), 21.3);
  assert.equal(readTemperature({ states, entities: { "sensor.avg": { display_precision: 0 } } }, { temperature_entity: "sensor.avg" }), 21);
});

test("room temperature readouts show one decimal at most", async () => {
  const { readTemperature } = await import("../src/nodes/read-temperature.js");
  const states = { "sensor.avg": { state: "25.525", attributes: {} } };
  assert.equal(readTemperature({ states }, { temperature_entity: "sensor.avg" }), 25.5);
  assert.equal(readTemperature({ states, entities: { "sensor.avg": { display_precision: 3 } } }, { temperature_entity: "sensor.avg" }), 25.5);
  assert.equal(readTemperature({ states, entities: { "sensor.avg": { display_precision: 0 } } }, { temperature_entity: "sensor.avg" }), 26);
});
