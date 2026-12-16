/**
 * sleep-before-auto tests: Sleep moves to just before Auto, and nothing else moves.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { sleepBeforeAuto } from "../src/nodes/sleep-before-auto.js";
import { buildView } from "../src/nodes/pipeline.js";
import { hassWith, splitSystem } from "./fixtures.js";

const same = (x) => x;

test("Sleep after Auto moves to just before it", () => {
  assert.deepEqual(sleepBeforeAuto(["auto", "sleep", "low", "high"], same), ["sleep", "auto", "low", "high"]);
  assert.deepEqual(sleepBeforeAuto(["low", "Auto", "high", "sleep_wind"], same), ["low", "sleep_wind", "Auto", "high"]);
  assert.deepEqual(sleepBeforeAuto(["auto", "night"], same), ["night", "auto"]);
});

test("lists already in order, or without Sleep or Auto, are unchanged", () => {
  assert.deepEqual(sleepBeforeAuto(["sleep", "auto", "low"], same), ["sleep", "auto", "low"]);
  assert.deepEqual(sleepBeforeAuto(["auto", "low", "high"], same), ["auto", "low", "high"]);
  assert.deepEqual(sleepBeforeAuto(["sleep", "low"], same), ["sleep", "low"]);
  assert.deepEqual(sleepBeforeAuto([], same), []);
});

test("the input list is left alone", () => {
  const list = ["auto", "sleep"];
  sleepBeforeAuto(list, same);
  assert.deepEqual(list, ["auto", "sleep"]);
});

test("a climate whose fan modes include Sleep lists it before Auto", () => {
  const states = structuredClone(splitSystem);
  const ac = Object.values(states).find((s) => s.attributes.fan_modes);
  ac.attributes.fan_modes = ["auto", "sleep", "low", "high"];
  const id = Object.keys(states).find((k) => states[k] === ac);
  const v = buildView(hassWith(states), { entity: id }, null);
  assert.deepEqual(v.levels.items.map((l) => l.key), ["sleep", "auto", "low", "high"]);
});
