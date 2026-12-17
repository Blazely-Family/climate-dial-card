/**
 * action tests: which service calls each press makes, using a fake hass.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { buildView } from "../src/nodes/pipeline.js";
import { setMode } from "../src/nodes/act-mode.js";
import { hassWith, ducted, fanHeater, panelHeater } from "./fixtures.js";

const heaterConfig = { entity: "climate.study_heater", fan_entity: "fan.study_heater", power_entity: "switch.study_heater_power" };

test("Off on a fan heater: fan off, then power off", async () => {
  const hass = hassWith(fanHeater);
  await setMode(hass, buildView(hass, heaterConfig, null).facts, "off");
  assert.deepEqual(hass.calls, ['fan.turn_off {"entity_id":"fan.study_heater"}', 'switch.turn_off {"entity_id":"switch.study_heater_power"}']);
});

test("Heat on a heater that is powered off: power first, then heat", async () => {
  const states = structuredClone(fanHeater);
  states["switch.study_heater_power"].state = "off";
  const hass = hassWith(states);
  await setMode(hass, buildView(hass, heaterConfig, null).facts, "heat");
  assert.deepEqual(hass.calls, ['switch.turn_on {"entity_id":"switch.study_heater_power"}', 'climate.set_hvac_mode {"entity_id":"climate.study_heater","hvac_mode":"heat"}']);
});

test("Fan on a heater without fan only mode: climate off, fan stays on", async () => {
  const states = structuredClone(fanHeater);
  states["climate.study_heater"].state = "heat";
  const hass = hassWith(states);
  await setMode(hass, buildView(hass, heaterConfig, null).facts, "fan_only");
  assert.deepEqual(hass.calls, ['climate.set_hvac_mode {"entity_id":"climate.study_heater","hvac_mode":"off"}']);
});

test("Fan on a ducted AC uses its own fan only mode", async () => {
  const hass = hassWith(ducted);
  await setMode(hass, buildView(hass, { entity: "climate.hall_ac" }, null).facts, "fan_only");
  assert.deepEqual(hass.calls, ['climate.set_hvac_mode {"entity_id":"climate.hall_ac","hvac_mode":"fan_only"}']);
});

test("levels and options make the right calls", async () => {
  const hass = hassWith(fanHeater);
  const v = buildView(hass, heaterConfig, null);
  await v.levels.items.find((l) => l.key === "40").run(hass);
  await v.levels.items.find((l) => l.key === "auto").run(hass);
  await v.options.find((o) => o.key === "swing").run(hass);
  await v.options.find((o) => o.key === "reverse").run(hass);
  await v.options.find((o) => o.key === "fan_preset:sleep_wind").run(hass);
  assert.deepEqual(hass.calls, [
    'fan.set_percentage {"entity_id":"fan.study_heater","percentage":40}',
    'fan.set_preset_mode {"entity_id":"fan.study_heater","preset_mode":"auto"}',
    'fan.oscillate {"entity_id":"fan.study_heater","oscillating":false}',
    'fan.set_direction {"entity_id":"fan.study_heater","direction":"reverse"}',
    'fan.set_preset_mode {"entity_id":"fan.study_heater","preset_mode":"sleep_wind"}',
  ]);
});

test("climate preset button selects it; the lit one does nothing without a none preset", async () => {
  const hass = hassWith(panelHeater);
  const v = buildView(hass, { entity: "climate.den_panel" }, null);
  await v.options.find((o) => o.label === "Eco").run(hass);
  await v.options.find((o) => o.label === "Full").run(hass);
  assert.deepEqual(hass.calls, ['climate.set_preset_mode {"entity_id":"climate.den_panel","preset_mode":"eco"}']);
});

test("a lit fan preset turns off by picking Auto, which clears it", async () => {
  const states = structuredClone(fanHeater);
  Object.assign(states["fan.study_heater"].attributes, { preset_mode: "sleep_wind", percentage: 100 });
  const hass = hassWith(states);
  await buildView(hass, heaterConfig, null).options.find((o) => o.key === "fan_preset:sleep_wind").run(hass);
  assert.deepEqual(hass.calls, ['fan.set_preset_mode {"entity_id":"fan.study_heater","preset_mode":"auto"}']);
});

test("fan speed control: − / + step through speeds and pick one after the presses stop", async () => {
  const { createFanSpeedControl } = await import("../src/nodes/act-fan-speed.js");
  const picked = [];
  const levels = { items: [{ key: "auto", name: "Auto", auto: true, run: () => picked.push("auto") }, ...[1, 2, 3].map((n) => ({ key: String(n), name: String(n), auto: false, run: () => picked.push(n) }))] };
  levels.currentItem = levels.items[1];
  const c = createFanSpeedControl(() => {});
  c.nudge(null, levels, 1);
  c.nudge(null, levels, 1);
  c.nudge(null, levels, 1); // already at the top
  assert.equal(c.pending, 3);
  await new Promise((r) => setTimeout(r, 800));
  assert.deepEqual(picked, [3]);
  levels.currentItem = levels.items[3];
  c.sync(levels);
  assert.equal(c.pending, null);
  c.commit(null, levels, 2);
  assert.deepEqual(picked, [3, 2]);
  levels.currentItem = levels.items[2];
  c.sync(levels);
  c.nudge(null, levels, -1);
  c.nudge(null, levels, -1); // from speed 1, − goes to Auto
  c.nudge(null, levels, -1); // nothing below Auto
  assert.equal(c.pending, 0);
  await new Promise((r) => setTimeout(r, 800));
  assert.deepEqual(picked, [3, 2, "auto"]);
});

test("target step: the card can set its own step (whole degrees)", async () => {
  const { applyTargetStep } = await import("../src/nodes/apply-target-step.js");
  assert.equal(applyTargetStep({ step: 0.5, min: 7 }, { target_step: 1 }).step, 1);
  assert.equal(applyTargetStep({ step: 0.5 }, {}).step, 0.5, "unset keeps the device's own");
  assert.equal(applyTargetStep(null, { target_step: 1 }), null);
});

test("target control: a NaN from the dial is never sent, and − / + still work after it", async () => {
  const { createTargetControl } = await import("../src/nodes/act-temperature.js");
  const hass = hassWith(ducted);
  const facts = buildView(hass, { entity: Object.keys(ducted).find((id) => id.startsWith("climate.")) }, null).facts;
  const control = createTargetControl(() => {});
  control.preview(NaN);
  assert.equal(control.pending, null, "a NaN preview shows nothing");
  control.commit(hass, facts, NaN);
  assert.deepEqual(hass.calls, [], "a NaN release sends nothing");
  control.nudge(hass, facts, -1);
  assert.equal(control.pending, facts.climate.target - facts.climate.step, "− steps down from HA's target");
});

test("dial value check: only real numbers pass", async () => {
  const { dialValue } = await import("../src/nodes/dial-value.js");
  assert.equal(dialValue(21), 21);
  assert.equal(dialValue(NaN), null);
  assert.equal(dialValue(undefined), null);
  assert.equal(dialValue("21"), null);
  assert.equal(dialValue(Infinity), null);
});

test("target control: − onto the number HA already reports still sends that number", async () => {
  const { createTargetControl } = await import("../src/nodes/act-temperature.js");
  const states = structuredClone(ducted);
  const id = Object.keys(states).find((k) => k.startsWith("climate."));
  const hass = hassWith(states);
  const facts = buildView(hass, { entity: id }, null).facts;
  const c = facts.climate;
  /* The card redraws (and syncs) every time pending changes, like the real card does. */
  const control = createTargetControl(() => control.sync({ climate: { ...c, target: c.target - c.step } }));
  control.nudge(hass, facts, -1); /* lands on what "HA" reports */
  await new Promise((r) => setTimeout(r, 800));
  assert.deepEqual(hass.calls, [`climate.set_temperature {"entity_id":"${id}","temperature":${c.target - c.step}}`]);
});
