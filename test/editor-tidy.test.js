/**
 * editor tests: unset lists show all ticked; saving drops all-ticked lists and blank names.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFacts, findOffers } from "../src/nodes/pipeline.js";
import { fillDefaults, tidy } from "../src/nodes/editor/editor-tidy.js";
import { buildSchema } from "../src/nodes/editor/editor-schema.js";
import { hassWith, ducted, fanHeater } from "./fixtures.js";

const found = findOffers(readFacts(hassWith(ducted), { entity: "climate.hall_ac" }));

test("fillDefaults ticks everything that isn't set", () => {
  const data = fillDefaults({ entity: "climate.hall_ac" }, found);
  assert.deepEqual(data.levels, ["Low", "Mid", "High"]);
  assert.equal(data.modes.length, 6);
});

test("tidy keeps a short config", () => {
  const data = fillDefaults({ entity: "climate.hall_ac" }, found);
  data.levels = ["Low", "High"];
  data.level_names = { Low: "Gentle", Mid: "", High: "  " };
  assert.deepEqual(tidy(data, found), { entity: "climate.hall_ac", levels: ["Low", "High"], level_names: { Low: "Gentle" } });
});

test("schema lists only what the device offers", () => {
  const schema = buildSchema(found);
  const names = schema.flatMap((s) => [s.name, ...(s.schema || []).map((c) => c.name)]);
  assert.ok(names.includes("levels") && names.includes("level_names"));
  assert.ok(!names.includes("options"), "no option list for a device without options");
});

test("shortcuts round-trip through the flat editor fields", () => {
  const data = fillDefaults({ entity: "climate.hall_ac", shortcuts: [{ name: "Quiet", level: "Low" }] }, found);
  assert.equal(data.shortcut_1_name, "Quiet");
  assert.equal(data.shortcuts, undefined);
  data.shortcut_2_name = "Max";
  data.shortcut_2_level = "High";
  data.shortcut_3_name = "No level";
  const out = tidy(data, found);
  assert.deepEqual(out.shortcuts, [{ name: "Quiet", level: "Low" }, { name: "Max", level: "High" }]);
  assert.ok(!Object.keys(out).some((k) => k.startsWith("shortcut_")));
});

test("glow shows as on by default and is only saved when turned off", () => {
  assert.equal(fillDefaults({ entity: "climate.hall_ac" }, found).glow, true);
  const off = fillDefaults({ entity: "climate.hall_ac", glow: false }, found);
  assert.equal(off.glow, false);
  assert.deepEqual(tidy(off, found), { entity: "climate.hall_ac", glow: false });
  assert.deepEqual(tidy(fillDefaults({ entity: "climate.hall_ac" }, found), found), { entity: "climate.hall_ac" });
});

test("option names and icons round-trip through the flat editor fields", () => {
  const heaterFound = findOffers(readFacts(hassWith(fanHeater), { entity: "climate.study_heater", fan_entity: "fan.study_heater" }));
  const config = { entity: "climate.study_heater", fan_entity: "fan.study_heater", option_names: { reverse: "Diffused" }, option_icons: { reverse: "mdi:air-purifier" } };
  const data = fillDefaults(config, heaterFound);
  assert.equal(data["option_name:reverse"], "Diffused");
  assert.equal(data["option_icon:reverse"], "mdi:air-purifier");
  assert.equal(data.option_names, undefined);
  data["option_icon:swing"] = "mdi:rotate-360";
  data["option_name:swing"] = "  ";
  const out = tidy(data, heaterFound);
  assert.deepEqual(out.option_names, { reverse: "Diffused" });
  assert.deepEqual(out.option_icons, { reverse: "mdi:air-purifier", swing: "mdi:rotate-360" });
  assert.ok(!Object.keys(out).some((k) => k.includes(":")));
  delete data["option_name:reverse"]; data["option_icon:reverse"] = ""; data["option_icon:swing"] = undefined;
  const cleared = tidy(data, heaterFound);
  assert.equal(cleared.option_names, undefined);
  assert.equal(cleared.option_icons, undefined);
});

test("target step shows as text in the editor and is saved as a number", () => {
  const data = fillDefaults({ entity: "climate.hall_ac", target_step: 1 }, found);
  assert.equal(data.target_step, "1");
  assert.equal(tidy({ ...data, target_step: "1" }, found).target_step, 1);
  assert.equal("target_step" in tidy({ ...data, target_step: "" }, found), false, "blank = the device's own");
});
