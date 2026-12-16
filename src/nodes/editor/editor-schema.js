/**
 * editor-schema: builds the visual editor's form from what the picked entities offer, so the
 * editor only ever lists modes, options and fan levels the device really has.
 * In:  found = { modes[], options[], levels } (from pipeline.findOffers)
 *      Fans with more than MAX_BUTTON_SPEEDS speeds also get three shortcut slots (name + speed).
 *      Each option button gets a row: its name and its icon (blank = the built-in ones).
 *      The reading bars' ranges (temperature and humidity, from / to) get a fold-out of their own.
 * Out: an ha-form schema (array), LABELS for its fixed fields, fieldLabel() for the rest
 */
import { MAX_BUTTON_SPEEDS } from "../pipeline.js";
import { SHORTCUT_SLOTS, OPTION_NAME, OPTION_ICON } from "./editor-tidy.js";

const opts = (items, valueOf, labelOf) => items.map((i) => ({ value: String(valueOf(i)), label: labelOf(i) }));

export const LABELS = {
  entity: "Climate entity, or a fan (e.g. an air purifier)",
  name: "Name (optional)",
  fan_entity: "Fan entity, for devices with a separate fan (optional)",
  power_entity: "Power switch (optional)",
  air_sensors: "Air-quality sensors (PM2.5 / PM10), override the device (optional)",
  filter_sensors: "Filter-life sensors (% left), override the device (optional)",
  filter_due: "Filter due at or below this % left (default 10)",
  humidity_entity: "Humidity sensor, overrides the device (optional)",
  temperature_entity: "Room temperature sensor, overrides the device (optional)",
  modes: "Mode buttons to show",
  options: "Option buttons to show",
  levels: "Fan levels to show",
  target_step: "Target steps (leave blank for the device's own)",
  glow: "Glow in the mode colour while running (turn off if your theme already colours active cards)",
  shortcut_1_name: "Shortcut 1 name", shortcut_1_level: "Shortcut 1 speed",
  shortcut_2_name: "Shortcut 2 name", shortcut_2_level: "Shortcut 2 speed",
  shortcut_3_name: "Shortcut 3 name", shortcut_3_level: "Shortcut 3 speed",
  temperature_bar_min: "Temperature from",
  temperature_bar_max: "Temperature to",
  humidity_bar_min: "Humidity from",
  humidity_bar_max: "Humidity to",
  tap_action: "Tap on the card (default: nothing)",
  hold_action: "Hold (default: nothing)",
  double_tap_action: "Double tap (default: more info)",
};

export function buildSchema(found) {
  const levels = found.levels ? found.levels.levels : [];
  const show = [];
  if (found.modes.length) show.push({ name: "modes", selector: { select: { multiple: true, mode: "list", options: opts(found.modes, (m) => m.value, (m) => m.label) } } });
  if (found.options.length) show.push({ name: "options", selector: { select: { multiple: true, mode: "list", options: opts(found.options, (o) => o.key, (o) => o.label) } } });
  if (levels.length) show.push({ name: "levels", selector: { select: { multiple: true, mode: "list", options: opts(levels, (l) => l.key, (l) => l.name) } } });

  const schema = [
    { name: "entity", required: true, selector: { entity: { domain: ["climate", "fan"] } } },
    { name: "name", selector: { text: {} } },
    { type: "expandable", flatten: true, title: "Extra entities", schema: [
      { name: "fan_entity", selector: { entity: { domain: "fan" } } },
      { name: "power_entity", selector: { entity: { domain: "switch" } } },
      { name: "humidity_entity", selector: { entity: { domain: "sensor", device_class: "humidity" } } },
      { name: "temperature_entity", selector: { entity: { domain: "sensor", device_class: "temperature" } } },
      { name: "air_sensors", selector: { entity: { multiple: true, domain: "sensor", device_class: ["pm25", "pm10"] } } },
      { name: "filter_sensors", selector: { entity: { multiple: true, domain: "sensor" } } },
      { name: "filter_due", selector: { number: { mode: "box", min: 0, max: 100, step: 1, unit_of_measurement: "%" } } },
    ] },
  ];
  show.push({ name: "target_step", selector: { select: { mode: "dropdown", options: [{ value: "1", label: "Whole degrees" }, { value: "0.5", label: "Half degrees" }, { value: "0.1", label: "Tenths" }] } } });
  show.push({ name: "glow", selector: { boolean: {} } });
  schema.push({ type: "expandable", flatten: true, title: "What to show", schema: show });
  if (levels.length) {
    schema.push({ type: "expandable", name: "level_names", title: "Fan level names (blank = default)",
      schema: levels.map((l) => ({ name: l.key, selector: { text: {} } })) });
  }
  if (found.options.length) {
    schema.push({ type: "expandable", flatten: true, title: "Option buttons: name and icon (blank = default)", schema: found.options.map((o) => (
      { type: "grid", name: "", schema: [
        { name: OPTION_NAME + o.key, selector: { text: {} } },
        { name: OPTION_ICON + o.key, selector: { icon: {} } },
      ] }
    )) });
  }
  const speeds = levels.filter((l) => !l.auto);
  if (speeds.length > MAX_BUTTON_SPEEDS) {
    const levelOptions = opts(speeds, (l) => l.key, (l) => l.name);
    schema.push({ type: "expandable", flatten: true, title: "Fan slider shortcuts (blank = Low / Med / High)", schema: SHORTCUT_SLOTS.flatMap((n) => [
      { type: "grid", name: "", schema: [
        { name: `shortcut_${n}_name`, selector: { text: {} } },
        { name: `shortcut_${n}_level`, selector: { select: { mode: "dropdown", options: levelOptions } } },
      ] },
    ]) });
  }
  schema.push({ type: "expandable", flatten: true, title: "Reading bars when off (blank = 5 to 35 °C, 30 to 70 %)", schema: [
    { type: "grid", name: "", schema: [
      { name: "temperature_bar_min", selector: { number: { mode: "box", step: 1 } } },
      { name: "temperature_bar_max", selector: { number: { mode: "box", step: 1 } } },
    ] },
    { type: "grid", name: "", schema: [
      { name: "humidity_bar_min", selector: { number: { mode: "box", min: 0, max: 100, step: 1, unit_of_measurement: "%" } } },
      { name: "humidity_bar_max", selector: { number: { mode: "box", min: 0, max: 100, step: 1, unit_of_measurement: "%" } } },
    ] },
  ] });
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

/** Label for an option's name or icon box: "Swing name", "Swing icon". */
function optionLabel(found, field, word) {
  const option = found.options.find((o) => o.key === field);
  return `${option ? option.label : field} ${word}`;
}

/** Label for any field the fixed LABELS do not cover. In: found, field name. Out: text. */
export function fieldLabel(found, name) {
  if (!name) return undefined; /* fold-outs and rows have a title of their own */
  if (name.startsWith(OPTION_NAME)) return optionLabel(found, name.slice(OPTION_NAME.length), "name");
  if (name.startsWith(OPTION_ICON)) return optionLabel(found, name.slice(OPTION_ICON.length), "icon");
  return levelLabel(found, name);
}
