/**
 * editor-schema: builds the visual editor's form from what the picked entities offer, so the
 * editor only ever lists modes, options and fan levels the device really has.
 * In:  found = { modes[], options[], levels } (from pipeline.findOffers)
 *      Fans with more than MAX_STRIP_SPEEDS speeds also get three shortcut slots (name + speed).
 * Out: an ha-form schema (array) and LABELS for its fields
 */
import { MAX_STRIP_SPEEDS } from "../pipeline.js";
import { SHORTCUT_SLOTS } from "./editor-tidy.js";

const opts = (items, valueOf, labelOf) => items.map((i) => ({ value: String(valueOf(i)), label: labelOf(i) }));

export const LABELS = {
  entity: "Climate entity",
  name: "Name (optional)",
  fan_entity: "Fan entity, for devices with a separate fan (optional)",
  power_entity: "Power switch (optional)",
  humidity_entity: "Humidity sensor, overrides the device (optional)",
  temperature_entity: "Room temperature sensor, overrides the device (optional)",
  modes: "Mode buttons to show",
  options: "Option buttons to show",
  levels: "Fan levels to show",
  level_display: "Show fan levels as",
  shortcut_1_name: "Shortcut 1 name", shortcut_1_level: "Shortcut 1 speed",
  shortcut_2_name: "Shortcut 2 name", shortcut_2_level: "Shortcut 2 speed",
  shortcut_3_name: "Shortcut 3 name", shortcut_3_level: "Shortcut 3 speed",
  tap_action: "Tap on the card (default: nothing)",
  hold_action: "Hold (default: nothing)",
  double_tap_action: "Double tap (default: more info)",
};

export function buildSchema(found) {
  const levels = found.levels ? found.levels.levels : [];
  const show = [];
  if (found.modes.length) show.push({ name: "modes", selector: { select: { multiple: true, mode: "list", options: opts(found.modes, (m) => m.value, (m) => m.label) } } });
  if (found.options.length) show.push({ name: "options", selector: { select: { multiple: true, mode: "list", options: opts(found.options, (o) => o.key, (o) => o.label) } } });
  if (levels.length) {
    show.push({ name: "levels", selector: { select: { multiple: true, mode: "list", options: opts(levels, (l) => l.key, (l) => l.name) } } });
    show.push({ name: "level_display", selector: { select: { mode: "dropdown", options: [{ value: "bars", label: "Signal bars" }, { value: "names", label: "Names" }] } } });
  }

  const schema = [
    { name: "entity", required: true, selector: { entity: { domain: "climate" } } },
    { name: "name", selector: { text: {} } },
    { type: "expandable", flatten: true, title: "Extra entities", schema: [
      { name: "fan_entity", selector: { entity: { domain: "fan" } } },
      { name: "power_entity", selector: { entity: { domain: "switch" } } },
      { name: "humidity_entity", selector: { entity: { domain: "sensor", device_class: "humidity" } } },
      { name: "temperature_entity", selector: { entity: { domain: "sensor", device_class: "temperature" } } },
    ] },
  ];
  if (show.length) schema.push({ type: "expandable", flatten: true, title: "What to show", schema: show });
  if (levels.length) {
    schema.push({ type: "expandable", name: "level_names", title: "Fan level names (blank = default)",
      schema: levels.map((l) => ({ name: l.key, selector: { text: {} } })) });
  }
  const speeds = levels.filter((l) => !l.auto);
  if (speeds.length > MAX_STRIP_SPEEDS) {
    const levelOptions = opts(speeds, (l) => l.key, (l) => l.name);
    schema.push({ type: "expandable", flatten: true, title: "Fan slider shortcuts (blank = Low / Med / High)", schema: SHORTCUT_SLOTS.flatMap((n) => [
      { type: "grid", name: "", schema: [
        { name: `shortcut_${n}_name`, selector: { text: {} } },
        { name: `shortcut_${n}_level`, selector: { select: { mode: "dropdown", options: levelOptions } } },
      ] },
    ]) });
  }
  schema.push({ type: "expandable", flatten: true, title: "Tap, hold and double tap", schema: [
    { name: "tap_action", selector: { ui_action: {} } },
    { name: "hold_action", selector: { ui_action: {} } },
    { name: "double_tap_action", selector: { ui_action: {} } },
  ] });
  return schema;
}

/** Label for a level-name box: "Medium high (medium-high)". */
export function levelLabel(found, key) {
  const level = found.levels?.levels.find((l) => l.key === key);
  if (!level) return key;
  return level.name === key ? level.name : `${level.name} (${key})`;
}
