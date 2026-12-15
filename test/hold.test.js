/**
 * hold tests: a pick stays on screen until HA agrees, a recheck runs when it doesn't, and
 * the view shows held picks over what HA reports.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { createHolds } from "../src/nodes/act-hold.js";
import { buildView } from "../src/nodes/pipeline.js";
import { hassWith, ducted, fanHeater } from "./fixtures.js";

const tick = () => new Promise((r) => setImmediate(r));

test("a hold ends as soon as HA reports the picked value", () => {
  const holds = createHolds(() => {});
  holds.hold("mode", "cool", new Promise(() => {}));
  assert.deepEqual(holds.held, { mode: "cool" });
  assert.equal(holds.sync({ mode: "off" }), false);
  assert.equal(holds.sync({ mode: "cool" }), true);
  assert.deepEqual(holds.held, {});
});

test("a pick HA doesn't confirm is rechecked once, then the card shows the truth", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let changes = 0;
  let rechecks = 0;
  const holds = createHolds(() => changes++);
  holds.hold("mode", "heat", Promise.resolve(), () => { rechecks++; return Promise.resolve(); });
  await tick();
  t.mock.timers.tick(1999); await tick();
  assert.equal(rechecks, 0);
  t.mock.timers.tick(1); await tick(); await tick();
  assert.equal(rechecks, 1);
  assert.deepEqual(holds.held, { mode: "heat" });
  t.mock.timers.tick(500); await tick();
  assert.deepEqual(holds.held, {});
  assert.equal(changes, 2); /* once on the pick, once when it ended */
});

test("no recheck when HA agreed in the meantime", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let rechecks = 0;
  const holds = createHolds(() => {});
  holds.hold("mode", "heat", Promise.resolve(), () => { rechecks++; return Promise.resolve(); });
  await tick();
  holds.sync({ mode: "heat" });
  t.mock.timers.tick(3000); await tick(); await tick();
  assert.equal(rechecks, 0);
});

test("a newer pick replaces the older one", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const holds = createHolds(() => {});
  holds.hold("mode", "cool", Promise.resolve());
  holds.hold("mode", "heat", new Promise(() => {}));
  await tick();
  t.mock.timers.tick(2600); await tick(); await tick(); await tick();
  assert.deepEqual(holds.held, { mode: "heat" });
});

test("the view shows held mode, level and option over what HA reports", () => {
  const hass = hassWith(fanHeater);
  const config = { entity: "climate.study_heater", fan_entity: "fan.study_heater", power_entity: "switch.study_heater_power" };
  const plain = buildView(hass, config, null);
  const swing = plain.options.find((o) => o.key === "swing");
  const other = plain.levels.items.find((l) => l.key !== plain.levels.current && !l.auto);
  const v = buildView(hass, config, null, null, { mode: "heat", level: other.key, "option:swing": !swing.on });
  assert.equal(v.mode, "heat");
  assert.equal(v.levels.current, other.key);
  assert.equal(v.options.find((o) => o.key === "swing").on, !swing.on);
  assert.deepEqual(v.actual, plain.actual); /* actual stays what HA reports */
  assert.equal(v.actual.mode, plain.mode);
});

test("a held mode changes the face and colour straight away", () => {
  const hass = hassWith(ducted);
  const plain = buildView(hass, { entity: "climate.hall_ac" }, null);
  const target = plain.modes.find((m) => m.value !== plain.mode && m.value !== "off").value;
  const v = buildView(hass, { entity: "climate.hall_ac" }, null, null, { mode: target });
  assert.equal(v.mode, target);
  assert.notEqual(v.tone, plain.tone);
});
