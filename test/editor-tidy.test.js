/**
 * editor tests: unset lists show all ticked; saving drops all-ticked lists and blank names.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFacts, findOffers } from "../src/nodes/pipeline.js";
import { fillDefaults, tidy } from "../src/nodes/editor/editor-tidy.js";
import { buildSchema } from "../src/nodes/editor/editor-schema.js";
import { barsPath } from "../src/nodes/bars-path.js";
import { hassWith, ducted } from "./fixtures.js";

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

test("bars icon draws one shape per bar", () => {
  assert.equal((barsPath(2, 3).match(/M/g) || []).length, 4, "2 solid + 1 outline (2 shapes)");
  assert.ok(barsPath(3, 10).length > 0);
});
