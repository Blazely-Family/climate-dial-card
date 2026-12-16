var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/nodes/read-climate.js
var num = (v) => v === null || v === void 0 || v === "" || Number.isNaN(Number(v)) ? null : Number(v);
var list = (v) => Array.isArray(v) ? v : [];
function readClimate(hass, config) {
  if (!String(config.entity).startsWith("climate.")) return null;
  const st = hass.states[config.entity];
  if (!st) return null;
  const a = st.attributes;
  return {
    id: config.entity,
    name: a.friendly_name || config.entity,
    available: st.state !== "unavailable" && st.state !== "unknown",
    mode: st.state,
    modes: list(a.hvac_modes),
    target: num(a.temperature),
    low: num(a.target_temp_low),
    high: num(a.target_temp_high),
    min: num(a.min_temp) ?? 7,
    max: num(a.max_temp) ?? 35,
    step: num(a.target_temp_step) ?? (a.temperature_unit === "\xB0F" ? 1 : 0.5),
    unit: a.temperature_unit || hass.config?.unit_system?.temperature || "\xB0C",
    current: num(a.current_temperature),
    humidity: num(a.current_humidity),
    fanMode: a.fan_mode ?? null,
    fanModes: list(a.fan_modes),
    swingMode: a.swing_mode ?? null,
    swingModes: list(a.swing_modes),
    preset: a.preset_mode ?? null,
    presets: list(a.preset_modes)
  };
}

// src/nodes/read-fan.js
var FEATURE = { SET_SPEED: 1, OSCILLATE: 2, DIRECTION: 4, PRESET_MODE: 8 };
function readFan(hass, config) {
  const id = config.fan_entity || (String(config.entity).startsWith("fan.") ? config.entity : null);
  if (!id) return null;
  const st = hass.states[id];
  if (!st) return null;
  const a = st.attributes;
  const features = Number(a.supported_features) || 0;
  const stepPct = Number(a.percentage_step) || 0;
  return {
    id,
    name: a.friendly_name || id,
    available: st.state !== "unavailable" && st.state !== "unknown",
    on: st.state === "on",
    percentage: Number(a.percentage) || 0,
    stepPct,
    steps: stepPct > 0 ? Math.round(100 / stepPct) : 0,
    preset: a.preset_mode ?? null,
    presets: Array.isArray(a.preset_modes) ? a.preset_modes : [],
    oscillating: a.oscillating === true,
    direction: a.direction ?? null,
    canSpeed: Boolean(features & FEATURE.SET_SPEED),
    canOscillate: Boolean(features & FEATURE.OSCILLATE),
    canDirection: Boolean(features & FEATURE.DIRECTION),
    canPreset: Boolean(features & FEATURE.PRESET_MODE)
  };
}

// src/nodes/read-power.js
function readPower(hass, config) {
  if (!config.power_entity) return null;
  const st = hass.states[config.power_entity];
  if (!st) return null;
  return { id: config.power_entity, on: st.state === "on" };
}

// src/nodes/read-humidity.js
function readHumidity(hass, config) {
  if (!config.humidity_entity) return null;
  const st = hass.states[config.humidity_entity];
  const value = st ? Number(st.state) : NaN;
  return Number.isNaN(value) ? null : value;
}

// src/nodes/read-temperature.js
var DEFAULT_DECIMALS = 1;
function readTemperature(hass, config) {
  if (!config.temperature_entity) return null;
  const st = hass.states[config.temperature_entity];
  const value = st ? Number(st.state) : NaN;
  if (!st || st.state === "" || Number.isNaN(value)) return null;
  const set = hass.entities?.[config.temperature_entity]?.display_precision;
  const decimals = Number.isInteger(set) ? set : DEFAULT_DECIMALS;
  return Number(value.toFixed(decimals));
}

// src/nodes/read-features.js
var num2 = (v, fallback) => v === null || v === void 0 || v === "" || Number.isNaN(Number(v)) ? fallback : Number(v);
var isUp = (st) => st.state !== "unavailable" && st.state !== "unknown";
var FEATURES = {
  direction: (id, st) => id.startsWith("select.") ? {
    direction: { id, available: isUp(st), value: st.state, options: Array.isArray(st.attributes.options) ? st.attributes.options : [] }
  } : {},
  percentage: (id, st) => id.startsWith("number.") ? {
    speed: { id, available: isUp(st), value: num2(st.state, null), min: num2(st.attributes.min, 0), max: num2(st.attributes.max, 100), step: num2(st.attributes.step, 1) }
  } : {}
};
function readFeatures(hass, config) {
  const device = hass.entities?.[config.entity]?.device_id;
  if (!device) return null;
  let found = null;
  for (const entry of Object.values(hass.entities)) {
    if (entry.device_id !== device || entry.entity_id === config.entity) continue;
    const st = hass.states[entry.entity_id];
    const read = st && FEATURES[st.attributes.source_attribute];
    if (!read) continue;
    found = { ...read(entry.entity_id, st), ...found };
  }
  return found && Object.keys(found).length ? found : null;
}

// src/nodes/related-devices.js
function relatedDevices(hass, entityId) {
  const out = /* @__PURE__ */ new Set();
  const entities = hass.entities || {};
  const own = entities[entityId]?.device_id;
  if (!own) return out;
  out.add(own);
  const via = hass.devices?.[own]?.via_device_id;
  if (via) out.add(via);
  for (const entry of Object.values(entities)) {
    if (entry.device_id !== own) continue;
    const source = hass.states[entry.entity_id]?.attributes?.source_entity;
    const sourceDevice = source && entities[source]?.device_id;
    if (sourceDevice) out.add(sourceDevice);
  }
  return out;
}
function entitiesOn(hass, devices) {
  if (!devices.size) return [];
  return Object.values(hass.entities || {}).filter((e) => devices.has(e.device_id)).map((e) => e.entity_id);
}

// src/nodes/read-air.js
var KINDS = { pm25: "pm25", pm10: "pm10" };
function readAir(hass, config) {
  const ids = Array.isArray(config.air_sensors) && config.air_sensors.length ? config.air_sensors : entitiesOn(hass, relatedDevices(hass, config.entity)).filter((id) => id.startsWith("sensor."));
  const air = { pm25: null, pm10: null };
  let any = false;
  for (const id of ids) {
    const st = hass.states[id];
    const kind = st && KINDS[st.attributes.device_class];
    const value = st ? Number(st.state) : NaN;
    if (!kind || st.state === "" || Number.isNaN(value)) continue;
    air[kind] = air[kind] == null ? value : Math.max(air[kind], value);
    any = true;
  }
  return any ? air : null;
}

// src/nodes/read-filter.js
function readFilter(hass, config) {
  const ids = Array.isArray(config.filter_sensors) && config.filter_sensors.length ? config.filter_sensors : entitiesOn(hass, relatedDevices(hass, config.entity)).filter((id) => id.startsWith("sensor.") && id.includes("filter") && hass.states[id]?.attributes.unit_of_measurement === "%");
  let percent = null;
  for (const id of ids) {
    const value = Number(hass.states[id]?.state);
    if (hass.states[id]?.state === "" || Number.isNaN(value)) continue;
    percent = percent == null ? value : Math.min(percent, value);
  }
  return percent == null ? null : { percent };
}

// src/nodes/apply-target-step.js
function applyTargetStep(climate, config) {
  const step = Number(config.target_step);
  if (!climate || !(step > 0)) return climate;
  return { ...climate, step };
}

// src/nodes/modes/climate-modes.js
var climate_modes_exports = {};
__export(climate_modes_exports, {
  detect: () => detect
});

// node_modules/@mdi/js/mdi.js
var mdiAccountArrowRight = "M18 16H14V18H18V20L21 17L18 14V16M11 4C8.8 4 7 5.8 7 8S8.8 12 11 12 15 10.2 15 8 13.2 4 11 4M11 14C6.6 14 3 15.8 3 18V20H12.5C12.2 19.2 12 18.4 12 17.5C12 16.3 12.3 15.2 12.9 14.1C12.3 14.1 11.7 14 11 14";
var mdiAirFilter = "M19,18.31V20A2,2 0 0,1 17,22H7A2,2 0 0,1 5,20V16.3C4.54,16.12 3.95,16 3,16A1,1 0 0,1 2,15A1,1 0 0,1 3,14C3.82,14 4.47,14.08 5,14.21V12.3C4.54,12.12 3.95,12 3,12A1,1 0 0,1 2,11A1,1 0 0,1 3,10C3.82,10 4.47,10.08 5,10.21V8.3C4.54,8.12 3.95,8 3,8A1,1 0 0,1 2,7A1,1 0 0,1 3,6C3.82,6 4.47,6.08 5,6.21V4A2,2 0 0,1 7,2H17A2,2 0 0,1 19,4V6.16C20.78,6.47 21.54,7.13 21.71,7.29C22.1,7.68 22.1,8.32 21.71,8.71C21.32,9.1 20.8,9.09 20.29,8.71V8.71C20.29,8.71 19.25,8 17,8C15.74,8 14.91,8.41 13.95,8.9C12.91,9.41 11.74,10 10,10C9.64,10 9.31,10 9,9.96V7.95C9.3,8 9.63,8 10,8C11.26,8 12.09,7.59 13.05,7.11C14.09,6.59 15.27,6 17,6V4H7V20H17V18C18.5,18 18.97,18.29 19,18.31M17,10C15.27,10 14.09,10.59 13.05,11.11C12.09,11.59 11.26,12 10,12C9.63,12 9.3,12 9,11.95V13.96C9.31,14 9.64,14 10,14C11.74,14 12.91,13.41 13.95,12.9C14.91,12.42 15.74,12 17,12C19.25,12 20.29,12.71 20.29,12.71V12.71C20.8,13.1 21.32,13.1 21.71,12.71C22.1,12.32 22.1,11.69 21.71,11.29C21.5,11.08 20.25,10 17,10M17,14C15.27,14 14.09,14.59 13.05,15.11C12.09,15.59 11.26,16 10,16C9.63,16 9.3,16 9,15.95V17.96C9.31,18 9.64,18 10,18C11.74,18 12.91,17.41 13.95,16.9C14.91,16.42 15.74,16 17,16C19.25,16 20.29,16.71 20.29,16.71V16.71C20.8,17.1 21.32,17.1 21.71,16.71C22.1,16.32 22.1,15.69 21.71,15.29C21.5,15.08 20.25,14 17,14Z";
var mdiArrowUDownLeft = "M20 10.5V18H18V10.5C18 8 16 6 13.5 6S9 8 9 10.5V16.17L12.09 13.09L13.5 14.5L8 20L2.5 14.5L3.91 13.08L7 16.17V10.5C7 6.91 9.91 4 13.5 4S20 6.91 20 10.5Z";
var mdiClose = "M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z";
var mdiFan = "M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12.5,2C17,2 17.11,5.57 14.75,6.75C13.76,7.24 13.32,8.29 13.13,9.22C13.61,9.42 14.03,9.73 14.35,10.13C18.05,8.13 22.03,8.92 22.03,12.5C22.03,17 18.46,17.1 17.28,14.73C16.78,13.74 15.72,13.3 14.79,13.11C14.59,13.59 14.28,14 13.88,14.34C15.87,18.03 15.08,22 11.5,22C7,22 6.91,18.42 9.27,17.24C10.25,16.75 10.69,15.71 10.89,14.79C10.4,14.59 9.97,14.27 9.65,13.87C5.96,15.85 2,15.07 2,11.5C2,7 5.56,6.89 6.74,9.26C7.24,10.25 8.29,10.68 9.22,10.87C9.41,10.39 9.73,9.97 10.14,9.65C8.15,5.96 8.94,2 12.5,2Z";
var mdiFanAuto = "M12.5 2C8.93 2 8.14 5.96 10.13 9.65C9.72 9.97 9.4 10.39 9.21 10.87C8.28 10.68 7.23 10.25 6.73 9.26C5.56 6.89 2 7 2 11.5C2 15.07 5.95 15.85 9.64 13.87C9.96 14.27 10.39 14.59 10.88 14.79C10.68 15.71 10.24 16.75 9.26 17.24C6.9 18.42 7 22 11.5 22C12.31 22 13 21.78 13.5 21.41C13.19 20.67 13 19.86 13 19C13 17.59 13.5 16.3 14.3 15.28C14.17 14.97 14.03 14.65 13.86 14.34C14.26 14 14.57 13.59 14.77 13.11C15.26 13.21 15.78 13.39 16.25 13.67C17.07 13.25 18 13 19 13C20.05 13 21.03 13.27 21.89 13.74C21.95 13.37 22 12.96 22 12.5C22 8.92 18.03 8.13 14.33 10.13C14 9.73 13.59 9.42 13.11 9.22C13.3 8.29 13.74 7.24 14.73 6.75C17.09 5.57 17 2 12.5 2M12 11C12.54 11 13 11.45 13 12C13 12.55 12.54 13 12 13C11.43 13 11 12.55 11 12C11 11.45 11.43 11 12 11M18 15C16.89 15 16 15.9 16 17V23H18V21H20V23H22V17C22 15.9 21.1 15 20 15M18 17H20V19H18Z";
var mdiFanOff = "M12.5,2C9.64,2 8.57,4.55 9.29,7.47L15,13.16C15.87,13.37 16.81,13.81 17.28,14.73C18.46,17.1 22.03,17 22.03,12.5C22.03,8.92 18.05,8.13 14.35,10.13C14.03,9.73 13.61,9.42 13.13,9.22C13.32,8.29 13.76,7.24 14.75,6.75C17.11,5.57 17,2 12.5,2M3.28,4L2,5.27L4.47,7.73C3.22,7.74 2,8.87 2,11.5C2,15.07 5.96,15.85 9.65,13.87C9.97,14.27 10.4,14.59 10.89,14.79C10.69,15.71 10.25,16.75 9.27,17.24C6.91,18.42 7,22 11.5,22C13.8,22 14.94,20.36 14.94,18.21L18.73,22L20,20.72L3.28,4Z";
var mdiFanSpeed1 = "M13 19C13 17.59 13.5 16.3 14.3 15.28C14.17 14.97 14.03 14.65 13.86 14.34C14.26 14 14.57 13.59 14.77 13.11C15.26 13.21 15.78 13.39 16.25 13.67C17.07 13.25 18 13 19 13C20.05 13 21.03 13.27 21.89 13.74C21.95 13.37 22 12.96 22 12.5C22 8.92 18.03 8.13 14.33 10.13C14 9.73 13.59 9.42 13.11 9.22C13.3 8.29 13.74 7.24 14.73 6.75C17.09 5.57 17 2 12.5 2C8.93 2 8.14 5.96 10.13 9.65C9.72 9.97 9.4 10.39 9.21 10.87C8.28 10.68 7.23 10.25 6.73 9.26C5.56 6.89 2 7 2 11.5C2 15.07 5.95 15.85 9.64 13.87C9.96 14.27 10.39 14.59 10.88 14.79C10.68 15.71 10.24 16.75 9.26 17.24C6.9 18.42 7 22 11.5 22C12.31 22 13 21.78 13.5 21.41C13.19 20.67 13 19.86 13 19M12 13C11.43 13 11 12.55 11 12S11.43 11 12 11C12.54 11 13 11.45 13 12S12.54 13 12 13M17 15V17H18V23H20V15H17Z";
var mdiFanSpeed2 = "M13 19C13 17.59 13.5 16.3 14.3 15.28C14.17 14.97 14.03 14.65 13.86 14.34C14.26 14 14.57 13.59 14.77 13.11C15.26 13.21 15.78 13.39 16.25 13.67C17.07 13.25 18 13 19 13C20.05 13 21.03 13.27 21.89 13.74C21.95 13.37 22 12.96 22 12.5C22 8.92 18.03 8.13 14.33 10.13C14 9.73 13.59 9.42 13.11 9.22C13.3 8.29 13.74 7.24 14.73 6.75C17.09 5.57 17 2 12.5 2C8.93 2 8.14 5.96 10.13 9.65C9.72 9.97 9.4 10.39 9.21 10.87C8.28 10.68 7.23 10.25 6.73 9.26C5.56 6.89 2 7 2 11.5C2 15.07 5.95 15.85 9.64 13.87C9.96 14.27 10.39 14.59 10.88 14.79C10.68 15.71 10.24 16.75 9.26 17.24C6.9 18.42 7 22 11.5 22C12.31 22 13 21.78 13.5 21.41C13.19 20.67 13 19.86 13 19M12 13C11.43 13 11 12.55 11 12S11.43 11 12 11C12.54 11 13 11.45 13 12S12.54 13 12 13M16 15V17H19V18H18C16.9 18 16 18.9 16 20V23H21V21H18V20H19C20.11 20 21 19.11 21 18V17C21 15.9 20.11 15 19 15H16Z";
var mdiFanSpeed3 = "M13 19C13 17.59 13.5 16.3 14.3 15.28C14.17 14.97 14.03 14.65 13.86 14.34C14.26 14 14.57 13.59 14.77 13.11C15.26 13.21 15.78 13.39 16.25 13.67C17.07 13.25 18 13 19 13C20.05 13 21.03 13.27 21.89 13.74C21.95 13.37 22 12.96 22 12.5C22 8.92 18.03 8.13 14.33 10.13C14 9.73 13.59 9.42 13.11 9.22C13.3 8.29 13.74 7.24 14.73 6.75C17.09 5.57 17 2 12.5 2C8.93 2 8.14 5.96 10.13 9.65C9.72 9.97 9.4 10.39 9.21 10.87C8.28 10.68 7.23 10.25 6.73 9.26C5.56 6.89 2 7 2 11.5C2 15.07 5.95 15.85 9.64 13.87C9.96 14.27 10.39 14.59 10.88 14.79C10.68 15.71 10.24 16.75 9.26 17.24C6.9 18.42 7 22 11.5 22C12.31 22 13 21.78 13.5 21.41C13.19 20.67 13 19.86 13 19M12 13C11.43 13 11 12.55 11 12S11.43 11 12 11C12.54 11 13 11.45 13 12S12.54 13 12 13M21 21V20.5C21 19.67 20.33 19 19.5 19C20.33 19 21 18.33 21 17.5V17C21 15.89 20.1 15 19 15H16V17H19V18H17V20H19V21H16V23H19C20.11 23 21 22.11 21 21";
var mdiFire = "M17.66 11.2C17.43 10.9 17.15 10.64 16.89 10.38C16.22 9.78 15.46 9.35 14.82 8.72C13.33 7.26 13 4.85 13.95 3C13 3.23 12.17 3.75 11.46 4.32C8.87 6.4 7.85 10.07 9.07 13.22C9.11 13.32 9.15 13.42 9.15 13.55C9.15 13.77 9 13.97 8.8 14.05C8.57 14.15 8.33 14.09 8.14 13.93C8.08 13.88 8.04 13.83 8 13.76C6.87 12.33 6.69 10.28 7.45 8.64C5.78 10 4.87 12.3 5 14.47C5.06 14.97 5.12 15.47 5.29 15.97C5.43 16.57 5.7 17.17 6 17.7C7.08 19.43 8.95 20.67 10.96 20.92C13.1 21.19 15.39 20.8 17.03 19.32C18.86 17.66 19.5 15 18.56 12.72L18.43 12.46C18.22 12 17.66 11.2 17.66 11.2M14.5 17.5C14.22 17.74 13.76 18 13.4 18.1C12.28 18.5 11.16 17.94 10.5 17.28C11.69 17 12.4 16.12 12.61 15.23C12.78 14.43 12.46 13.77 12.33 13C12.21 12.26 12.23 11.63 12.5 10.94C12.69 11.32 12.89 11.7 13.13 12C13.9 13 15.11 13.44 15.37 14.8C15.41 14.94 15.43 15.08 15.43 15.23C15.46 16.05 15.1 16.95 14.5 17.5H14.5Z";
var mdiHome = "M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z";
var mdiLeaf = "M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,13.5C2,15.5 3.75,17.25 3.75,17.25C7,8 17,8 17,8Z";
var mdiMinus = "M19,13H5V11H19V13Z";
var mdiPlus = "M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z";
var mdiPower = "M16.56,5.44L15.11,6.89C16.84,7.94 18,9.83 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12C6,9.83 7.16,7.94 8.88,6.88L7.44,5.44C5.36,6.88 4,9.28 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,9.28 18.64,6.88 16.56,5.44M13,3H11V13H13";
var mdiPowerSleep = "M18.73,18C15.4,21.69 9.71,22 6,18.64C2.33,15.31 2.04,9.62 5.37,5.93C6.9,4.25 9,3.2 11.27,3C7.96,6.7 8.27,12.39 12,15.71C13.63,17.19 15.78,18 18,18C18.25,18 18.5,18 18.73,18Z";
var mdiRadiator = "M7.95,3L6.53,5.19L7.95,7.4H7.94L5.95,10.5L4.22,9.6L5.64,7.39L4.22,5.19L6.22,2.09L7.95,3M13.95,2.89L12.53,5.1L13.95,7.3L13.94,7.31L11.95,10.4L10.22,9.5L11.64,7.3L10.22,5.1L12.22,2L13.95,2.89M20,2.89L18.56,5.1L20,7.3V7.31L18,10.4L16.25,9.5L17.67,7.3L16.25,5.1L18.25,2L20,2.89M2,22V14A2,2 0 0,1 4,12H20A2,2 0 0,1 22,14V22H20V20H4V22H2M6,14A1,1 0 0,0 5,15V17A1,1 0 0,0 6,18A1,1 0 0,0 7,17V15A1,1 0 0,0 6,14M10,14A1,1 0 0,0 9,15V17A1,1 0 0,0 10,18A1,1 0 0,0 11,17V15A1,1 0 0,0 10,14M14,14A1,1 0 0,0 13,15V17A1,1 0 0,0 14,18A1,1 0 0,0 15,17V15A1,1 0 0,0 14,14M18,14A1,1 0 0,0 17,15V17A1,1 0 0,0 18,18A1,1 0 0,0 19,17V15A1,1 0 0,0 18,14Z";
var mdiRocketLaunch = "M13.13 22.19L11.5 18.36C13.07 17.78 14.54 17 15.9 16.09L13.13 22.19M5.64 12.5L1.81 10.87L7.91 8.1C7 9.46 6.22 10.93 5.64 12.5M21.61 2.39C21.61 2.39 16.66 .269 11 5.93C8.81 8.12 7.5 10.53 6.65 12.64C6.37 13.39 6.56 14.21 7.11 14.77L9.24 16.89C9.79 17.45 10.61 17.63 11.36 17.35C13.5 16.53 15.88 15.19 18.07 13C23.73 7.34 21.61 2.39 21.61 2.39M14.54 9.46C13.76 8.68 13.76 7.41 14.54 6.63S16.59 5.85 17.37 6.63C18.14 7.41 18.15 8.68 17.37 9.46C16.59 10.24 15.32 10.24 14.54 9.46M8.88 16.53L7.47 15.12L8.88 16.53M6.24 22L9.88 18.36C9.54 18.27 9.21 18.12 8.91 17.91L4.83 22H6.24M2 22H3.41L8.18 17.24L6.76 15.83L2 20.59V22M2 19.17L6.09 15.09C5.88 14.79 5.73 14.47 5.64 14.12L2 17.76V19.17Z";
var mdiRotate360 = "M12 7C6.5 7 2 9.2 2 12C2 14.2 4.9 16.1 9 16.8V20L13 16L9 12V14.7C5.8 14.1 4 12.8 4 12C4 10.9 7 9 12 9S20 10.9 20 12C20 12.7 18.5 13.9 16 14.5V16.6C19.5 15.8 22 14.1 22 12C22 9.2 17.5 7 12 7Z";
var mdiSnowflake = "M20.79,13.95L18.46,14.57L16.46,13.44V10.56L18.46,9.43L20.79,10.05L21.31,8.12L19.54,7.65L20,5.88L18.07,5.36L17.45,7.69L15.45,8.82L13,7.38V5.12L14.71,3.41L13.29,2L12,3.29L10.71,2L9.29,3.41L11,5.12V7.38L8.5,8.82L6.5,7.69L5.92,5.36L4,5.88L4.47,7.65L2.7,8.12L3.22,10.05L5.55,9.43L7.55,10.56V13.45L5.55,14.58L3.22,13.96L2.7,15.89L4.47,16.36L4,18.12L5.93,18.64L6.55,16.31L8.55,15.18L11,16.62V18.88L9.29,20.59L10.71,22L12,20.71L13.29,22L14.7,20.59L13,18.88V16.62L15.5,15.17L17.5,16.3L18.12,18.63L20,18.12L19.53,16.35L21.3,15.88L20.79,13.95M9.5,10.56L12,9.11L14.5,10.56V13.44L12,14.89L9.5,13.44V10.56Z";
var mdiSofa = "M12.5 7C12.5 5.89 13.39 5 14.5 5H18C19.1 5 20 5.9 20 7V9.16C18.84 9.57 18 10.67 18 11.97V14H12.5V7M6 11.96V14H11.5V7C11.5 5.89 10.61 5 9.5 5H6C4.9 5 4 5.9 4 7V9.15C5.16 9.56 6 10.67 6 11.96M20.66 10.03C19.68 10.19 19 11.12 19 12.12V15H5V12C5 10.9 4.11 10 3 10S1 10.9 1 12V17C1 18.1 1.9 19 3 19V21H5V19H19V21H21V19C22.1 19 23 18.1 23 17V12C23 10.79 21.91 9.82 20.66 10.03Z";
var mdiSunSnowflakeVariant = "M12.92 1.58L11.18 2.58L12.39 4.67L11.8 6.85L9 7.6L7.38 6L7.42 3.59L5.43 3.59L5.43 5.42L3.59 5.42L3.6 7.42L6 7.42L7.65 9.03L6.9 11.82L4.68 12.4L2.59 11.2L1.59 12.93L3.17 13.84L2.26 15.42L4 16.42L5.19 14.33L7.42 13.75L7.92 14.26L9.32 12.86L8.78 12.32L9.53 9.54L12.32 8.78L12.85 9.32L14.26 7.91L13.73 7.37L14.32 5.19L16.41 4L15.41 2.25L13.83 3.16L12.92 1.58M20.72 4L4 20.72L5.27 22L10.16 17.11C10.63 17.43 11.15 17.68 11.71 17.83C14.38 18.55 17.12 16.96 17.83 14.29C18.22 12.86 17.93 11.36 17.11 10.16L22 5.27L20.72 4M18.74 9C19.18 9.63 19.53 10.38 19.75 11.19C19.97 12 20.03 12.81 19.96 13.61L22.65 10.41L18.74 9M19.32 15.95C19 16.67 18.5 17.35 17.93 17.94C17.34 18.53 16.66 19 15.96 19.34L20.05 20.06L19.32 15.95M9 18.71L10.41 22.66L13.59 19.95C12.81 20 12 19.97 11.19 19.76C10.36 19.54 9.62 19.17 9 18.71Z";
var mdiThermometer = "M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z";
var mdiThermostatAuto = "M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22C12.4 22 12.7 22 13.1 21.9L15.4 15.3L14.8 14.7C15.5 14 16 13 16 11.9C16 11.2 15.8 10.5 15.4 9.9L17.6 7.7C18.5 9 19 10.4 19 12H20C20.3 12 20.6 12.1 20.8 12.2C20.8 12.2 20.9 12.2 20.9 12.3C21.3 12.5 21.7 12.9 21.9 13.4C22 12.9 22 12.5 22 12C22 6.5 17.5 2 12 2M14 8.6C13.4 8.2 12.7 8 12 8C9.8 8 8 9.8 8 12C8 13.1 8.4 14.1 9.2 14.8L7.1 16.9C5.8 15.7 5 13.9 5 12C5 8.1 8.1 5 12 5C13.6 5 15 5.5 16.2 6.4L14 8.6M20 14H18L14.8 23H16.7L17.4 21H20.6L21.3 23H23.2L20 14M17.8 19.7L19 16L20.2 19.7H17.8Z";
var mdiWater = "M12,20A6,6 0 0,1 6,14C6,10 12,3.25 12,3.25C12,3.25 18,10 18,14A6,6 0 0,1 12,20Z";
var mdiWaterPercent = "M12,3.25C12,3.25 6,10 6,14C6,17.32 8.69,20 12,20A6,6 0 0,0 18,14C18,10 12,3.25 12,3.25M14.47,9.97L15.53,11.03L9.53,17.03L8.47,15.97M9.75,10A1.25,1.25 0 0,1 11,11.25A1.25,1.25 0 0,1 9.75,12.5A1.25,1.25 0 0,1 8.5,11.25A1.25,1.25 0 0,1 9.75,10M14.25,14.5A1.25,1.25 0 0,1 15.5,15.75A1.25,1.25 0 0,1 14.25,17A1.25,1.25 0 0,1 13,15.75A1.25,1.25 0 0,1 14.25,14.5Z";
var mdiWeatherWindy = "M4,10A1,1 0 0,1 3,9A1,1 0 0,1 4,8H12A2,2 0 0,0 14,6A2,2 0 0,0 12,4C11.45,4 10.95,4.22 10.59,4.59C10.2,5 9.56,5 9.17,4.59C8.78,4.2 8.78,3.56 9.17,3.17C9.9,2.45 10.9,2 12,2A4,4 0 0,1 16,6A4,4 0 0,1 12,10H4M19,12A1,1 0 0,0 20,11A1,1 0 0,0 19,10C18.72,10 18.47,10.11 18.29,10.29C17.9,10.68 17.27,10.68 16.88,10.29C16.5,9.9 16.5,9.27 16.88,8.88C17.42,8.34 18.17,8 19,8A3,3 0 0,1 22,11A3,3 0 0,1 19,14H5A1,1 0 0,1 4,13A1,1 0 0,1 5,12H19M18,18H4A1,1 0 0,1 3,17A1,1 0 0,1 4,16H18A3,3 0 0,1 21,19A3,3 0 0,1 18,22C17.17,22 16.42,21.66 15.88,21.12C15.5,20.73 15.5,20.1 15.88,19.71C16.27,19.32 16.9,19.32 17.29,19.71C17.47,19.89 17.72,20 18,20A1,1 0 0,0 19,19A1,1 0 0,0 18,18Z";

// src/nodes/icons.js
var ICONS = {
  minus: mdiMinus,
  plus: mdiPlus,
  thermometer: mdiThermometer,
  water: mdiWater,
  swing: mdiRotate360,
  /* the body turning on its own axis */
  reverse: mdiArrowUDownLeft,
  /* a U-turn: one arrow, so it does not read like the swing pair. A card can pick its own (option_icons). */
  close: mdiClose,
  filter: mdiAirFilter
  /* a filter due for replacing */
};
var MODE_ICONS = {
  off: mdiPower,
  fan_only: mdiFan,
  cool: mdiSnowflake,
  heat: mdiFire,
  heat_cool: mdiSunSnowflakeVariant,
  dry: mdiWaterPercent,
  auto: mdiThermostatAuto
};
var PRESET_ICONS = {
  auto: mdiFanAuto,
  /* a fan's Auto preset (purifiers) */
  sleep: mdiPowerSleep,
  sleep_wind: mdiPowerSleep,
  eco: mdiLeaf,
  comfort: mdiSofa,
  boost: mdiRocketLaunch,
  home: mdiHome,
  away: mdiAccountArrowRight,
  natural: mdiWeatherWindy,
  natural_wind: mdiWeatherWindy,
  breeze: mdiWeatherWindy,
  full: mdiRadiator
};

// src/nodes/names.js
var MODE_NAMES = {
  off: "Off",
  fan_only: "Fan",
  cool: "Cool",
  heat: "Heat",
  heat_cool: "Heat/cool",
  dry: "Dry",
  auto: "Auto"
};
function tidyName(raw) {
  const words = String(raw ?? "").replace(/[_-]+/g, " ").trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1).toLowerCase() : "";
}
function modeName(mode) {
  return MODE_NAMES[mode] || tidyName(mode);
}
function presetName(preset) {
  return tidyName(String(preset).replace(/[_-]wind$/i, ""));
}
var MODE_WORDS = {
  off: "Off",
  fan_only: "Fan only",
  cool: "Cooling",
  heat: "Heating",
  heat_cool: "Heat/cool",
  dry: "Drying",
  auto: "Auto"
};

// src/nodes/modes/climate-modes.js
function detect(facts) {
  if (!facts.climate) return [];
  return facts.climate.modes.map((value) => ({ value, label: modeName(value), path: MODE_ICONS[value] || MODE_ICONS.auto }));
}

// src/nodes/modes/fan-only-mode.js
var fan_only_mode_exports = {};
__export(fan_only_mode_exports, {
  detect: () => detect2
});
function detect2(facts) {
  if (!facts.fan || !facts.climate || facts.climate.modes.includes("fan_only")) return [];
  return [{ value: "fan_only", label: modeName("fan_only"), path: MODE_ICONS.fan_only, virtual: true }];
}

// src/nodes/modes/fan-device-modes.js
var fan_device_modes_exports = {};
__export(fan_device_modes_exports, {
  detect: () => detect3
});
var MAX_ROW_SPEEDS = 4;
function detect3(facts) {
  const fan = facts.fan;
  if (facts.climate || !fan) return [];
  const modes = [{ value: "off", label: "Off", path: MODE_ICONS.off }];
  if (fan.canPreset) {
    for (const p of fan.presets) {
      modes.push({ value: `preset:${p}`, label: presetName(p), path: PRESET_ICONS[String(p).toLowerCase()] });
    }
  }
  if (fan.canSpeed && fan.steps > 0 && fan.steps <= MAX_ROW_SPEEDS) {
    for (let i = 1; i <= fan.steps; i++) modes.push({ value: `speed:${i}`, label: String(i) });
  }
  return modes;
}

// src/nodes/levels/feature-speed.js
var feature_speed_exports = {};
__export(feature_speed_exports, {
  detect: () => detect4
});

// src/nodes/call-service.js
function callService(hass, service, entityId, data = {}) {
  const [domain, name] = service.split(".");
  return Promise.resolve(hass.callService(domain, name, { entity_id: entityId, ...data })).catch((err) => console.warn(`climate-dial-card: ${service} failed`, err));
}

// src/nodes/levels/feature-speed.js
var MAX_STEPS = 10;
function values(speed) {
  const step = speed.step > 0 ? speed.step : 1;
  const count = Math.round((speed.max - speed.min) / step);
  if (count >= 1 && count <= MAX_STEPS) return Array.from({ length: count }, (_, i) => speed.min + (i + 1) * step);
  const span = speed.max - speed.min;
  return [0.25, 0.5, 0.75, 1].map((f) => Math.round(speed.min + span * f));
}
function detect4(facts) {
  const speed = facts.features?.speed;
  const c = facts.climate;
  if (!speed || !c) return null;
  const autoMode = c.fanModes.find((m) => String(m).toLowerCase() === "auto");
  const list2 = values(speed);
  const levels = [];
  if (autoMode) {
    levels.push({ key: "auto", name: "Auto", auto: true, run: (hass) => callService(hass, "climate.set_fan_mode", c.id, { fan_mode: autoMode }) });
  }
  list2.forEach((value, i) => levels.push({
    key: String(value),
    name: String(i + 1),
    auto: false,
    run: (hass) => callService(hass, "number.set_value", speed.id, { value })
  }));
  let current = null;
  if (autoMode && c.fanMode === autoMode) current = "auto";
  else if (speed.value > speed.min) {
    const nearest = list2.reduce((best, v) => Math.abs(v - speed.value) < Math.abs(best - speed.value) ? v : best, list2[0]);
    current = String(nearest);
  }
  return { levels, current };
}

// src/nodes/levels/climate-fan-modes.js
var climate_fan_modes_exports = {};
__export(climate_fan_modes_exports, {
  detect: () => detect5
});
var isAuto = (mode) => String(mode).toLowerCase() === "auto";
function detect5(facts) {
  const c = facts.climate;
  if (!c || c.fanModes.length === 0) return null;
  const levels = c.fanModes.map((mode) => ({
    key: String(mode),
    name: isAuto(mode) ? "Auto" : tidyName(mode),
    auto: isAuto(mode),
    run: (hass) => callService(hass, "climate.set_fan_mode", c.id, { fan_mode: mode })
  }));
  return { levels, current: c.fanMode != null ? String(c.fanMode) : null };
}

// src/nodes/levels/fan-speeds.js
var fan_speeds_exports = {};
__export(fan_speeds_exports, {
  detect: () => detect6
});
var MAX_STEPS2 = 10;
function speedPercents(fan) {
  if (fan.steps > 0 && fan.steps <= MAX_STEPS2) {
    return Array.from({ length: fan.steps }, (_, i) => Math.round((i + 1) * fan.stepPct));
  }
  return [25, 50, 75, 100];
}
function detect6(facts) {
  const fan = facts.fan;
  if (!fan || !fan.canSpeed) return null;
  const autoPreset = fan.presets.find((p) => String(p).toLowerCase() === "auto");
  const percents = speedPercents(fan);
  const levels = [];
  if (autoPreset) {
    levels.push({ key: "auto", name: "Auto", auto: true, run: (hass) => callService(hass, "fan.set_preset_mode", fan.id, { preset_mode: autoPreset }) });
  }
  percents.forEach((pct, i) => levels.push({
    key: String(pct),
    name: String(i + 1),
    auto: false,
    run: (hass) => callService(hass, "fan.set_percentage", fan.id, { percentage: pct })
  }));
  let current = null;
  if (fan.on && autoPreset && fan.preset === autoPreset) current = "auto";
  else if (fan.on && fan.percentage > 0) {
    const nearest = percents.reduce((best, pct) => Math.abs(pct - fan.percentage) < Math.abs(best - fan.percentage) ? pct : best, percents[0]);
    current = String(nearest);
  }
  return { levels, current };
}

// src/nodes/options/feature-direction.js
var feature_direction_exports = {};
__export(feature_direction_exports, {
  detect: () => detect7
});
function detect7(facts) {
  const d = facts.features?.direction;
  if (!d || !d.options.includes("forward") || !d.options.includes("reverse")) return [];
  const on = d.value === "reverse";
  return [{
    key: "reverse",
    label: "Reverse",
    path: ICONS.reverse,
    on,
    run: (hass) => callService(hass, "select.select_option", d.id, { option: on ? "forward" : "reverse" })
  }];
}

// src/nodes/options/fan-swing.js
var fan_swing_exports = {};
__export(fan_swing_exports, {
  detect: () => detect8
});
function detect8(facts) {
  const fan = facts.fan;
  if (!fan || !fan.canOscillate) return [];
  return [{
    key: "swing",
    label: "Swing",
    path: ICONS.swing,
    on: fan.oscillating,
    run: (hass) => callService(hass, "fan.oscillate", fan.id, { oscillating: !fan.oscillating })
  }];
}

// src/nodes/options/climate-swing.js
var climate_swing_exports = {};
__export(climate_swing_exports, {
  detect: () => detect9
});
var PREFERRED = ["on", "both", "vertical"];
function detect9(facts) {
  const c = facts.climate;
  if (!c || c.swingModes.length < 2) return [];
  const offMode = c.swingModes.find((m) => String(m).toLowerCase() === "off");
  if (!offMode) return [];
  const others = c.swingModes.filter((m) => m !== offMode);
  const onMode = others.find((m) => PREFERRED.includes(String(m).toLowerCase())) || others[0];
  const on = c.swingMode != null && c.swingMode !== offMode;
  return [{
    key: "swing",
    label: "Swing",
    path: ICONS.swing,
    on,
    run: (hass) => callService(hass, "climate.set_swing_mode", c.id, { swing_mode: on ? offMode : onMode })
  }];
}

// src/nodes/options/fan-direction.js
var fan_direction_exports = {};
__export(fan_direction_exports, {
  detect: () => detect10
});
function detect10(facts) {
  const fan = facts.fan;
  if (!fan || !fan.canDirection) return [];
  const on = fan.direction === "reverse";
  return [{
    key: "reverse",
    label: "Reverse",
    path: ICONS.reverse,
    on,
    run: (hass) => callService(hass, "fan.set_direction", fan.id, { direction: on ? "forward" : "reverse" })
  }];
}

// src/nodes/options/fan-presets.js
var fan_presets_exports = {};
__export(fan_presets_exports, {
  detect: () => detect11
});
var NOT_OPTIONS = ["auto", "low", "medium", "high", "on", "off", "smart"];
function detect11(facts) {
  const fan = facts.fan;
  if (!fan || !fan.canPreset) return [];
  const autoPreset = fan.presets.find((p) => String(p).toLowerCase() === "auto");
  return fan.presets.filter((p) => !NOT_OPTIONS.includes(String(p).toLowerCase())).map((preset) => {
    const on = fan.on && fan.preset === preset;
    const backTo = fan.percentage || fan.stepPct || 50;
    return {
      key: `fan_preset:${preset}`,
      label: presetName(preset),
      path: PRESET_ICONS[String(preset).toLowerCase()],
      on,
      run: (hass) => {
        if (!on) return callService(hass, "fan.set_preset_mode", fan.id, { preset_mode: preset });
        if (autoPreset) return callService(hass, "fan.set_preset_mode", fan.id, { preset_mode: autoPreset });
        return callService(hass, "fan.set_percentage", fan.id, { percentage: backTo });
      }
    };
  });
}

// src/nodes/options/climate-presets.js
var climate_presets_exports = {};
__export(climate_presets_exports, {
  detect: () => detect12
});
function detect12(facts) {
  const c = facts.climate;
  if (!c || c.presets.length === 0) return [];
  const none = c.presets.find((p) => String(p).toLowerCase() === "none");
  return c.presets.filter((p) => p !== none).map((preset) => {
    const on = c.preset === preset;
    return {
      key: `preset:${preset}`,
      label: presetName(preset),
      path: PRESET_ICONS[String(preset).toLowerCase()],
      on,
      run: (hass) => {
        if (on && !none) return Promise.resolve();
        return callService(hass, "climate.set_preset_mode", c.id, { preset_mode: on ? none : preset });
      }
    };
  });
}

// src/nodes/pick-fan-device-mode.js
function pickFanDeviceMode(fan) {
  if (!fan || !fan.available) return null;
  if (!fan.on) return "off";
  if (fan.preset) return `preset:${fan.preset}`;
  if (fan.stepPct > 0 && fan.percentage > 0) return `speed:${Math.round(fan.percentage / fan.stepPct)}`;
  return null;
}

// src/nodes/pick-mode.js
function pickMode(facts) {
  const c = facts.climate;
  if (!c && facts.fan) return pickFanDeviceMode(facts.fan);
  if (!c || !c.available) return null;
  if (c.mode !== "off") return c.mode;
  if (facts.fan && facts.fan.on && (!facts.power || facts.power.on)) return "fan_only";
  return "off";
}

// src/nodes/pick-tone.js
var TONES = {
  heat: "var(--state-climate-heat-color, var(--deep-orange-color, #ff5722))",
  cool: "var(--state-climate-cool-color, var(--blue-color, #2196f3))",
  fan_only: "var(--state-climate-fan_only-color, var(--cyan-color, #00bcd4))",
  dry: "var(--state-climate-dry-color, var(--orange-color, #ff9800))",
  heat_cool: "var(--state-climate-heat-cool-color, var(--amber-color, #ffc107))",
  auto: "var(--state-climate-auto-color, var(--green-color, #4caf50))"
};
var OFF = "var(--state-climate-off-color, var(--disabled-color, #9e9e9e))";
var FAN_PRESET = "var(--state-fan-active-color, var(--state-active-color, var(--amber-color, #ffc107)))";
var FAN_SPEED = "var(--red-color, #f44336)";
function pickTone(mode) {
  if (String(mode).startsWith("preset:")) return FAN_PRESET;
  if (String(mode).startsWith("speed:")) return FAN_SPEED;
  return TONES[mode] || OFF;
}

// src/nodes/pick-items.js
var MODE_ORDER = ["off", "fan_only", "dry", "cool", "heat_cool", "heat", "auto"];
var rank = (m) => {
  const i = MODE_ORDER.indexOf(m);
  return i === -1 ? MODE_ORDER.length : i;
};
function keep(items, wanted, keyOf) {
  if (!Array.isArray(wanted) || wanted.length === 0) return items;
  const set = new Set(wanted.map(String));
  return items.filter((item) => set.has(String(keyOf(item))));
}
function pickItems(found, config) {
  const modes = keep(found.modes, config.modes, (m) => m.value).sort((a, b) => rank(a.value) - rank(b.value));
  const optionNames = config.option_names || {};
  const optionIcons = config.option_icons || {};
  const options = keep(found.options, config.options, (o) => o.key).map((o) => ({
    ...o,
    label: optionNames[o.key] ? String(optionNames[o.key]) : o.label,
    icon: optionIcons[o.key] ? String(optionIcons[o.key]) : null
  }));
  let levels = null;
  if (found.levels) {
    const names = config.level_names || {};
    const items = keep(found.levels.levels, config.levels, (l) => l.key).map((l) => ({ ...l, name: names[l.key] ? String(names[l.key]) : l.name }));
    if (items.length) {
      const currentItem = items.find((l) => l.key === found.levels.current) || null;
      levels = { items, current: currentItem ? currentItem.key : null, currentItem };
    }
  }
  return { modes, options, levels };
}

// src/nodes/pick-readout.js
var fmt = (v, step) => v == null ? "\u2013" : Number(v).toFixed(step < 1 ? 1 : 0);
function pickReadout(facts, mode, config, pending) {
  const c = facts.climate;
  if (!c) return null;
  const dual = c.target == null && c.low != null && c.high != null;
  const target = pending ?? (dual ? c.low : c.target);
  return {
    name: config.name || c.name,
    word: c.available ? MODE_WORDS[mode] || modeName(mode) : "Unavailable",
    target,
    targetText: dual && pending == null ? `${fmt(c.low, c.step)}\u2013${fmt(c.high, c.step)}` : fmt(target, c.step),
    unit: "\xB0",
    current: facts.temperature ?? c.current,
    humidity: facts.humidity ?? c.humidity,
    dual
  };
}

// src/nodes/pick-face.js
var TARGET_MODES = ["heat", "cool", "heat_cool", "auto"];
function hasTarget(mode, c) {
  return Boolean(c) && TARGET_MODES.includes(mode) && (c.target != null || c.low != null);
}
function pickFace(mode, facts, fanDial, fanReady) {
  if (hasTarget(mode, facts.climate)) return "controls";
  if (fanDial && fanReady && mode && mode !== "off") return "fan";
  return "readings";
}

// src/nodes/pick-shortcuts.js
var NAMED = [["Low", ["low"]], ["Med", ["medium", "mid"]], ["High", ["high"]]];
var SPOTS = [["Low", 1 / 3], ["Med", 2 / 3], ["High", 1]];
function pickShortcuts(levels, config) {
  if (!levels) return [];
  const speeds = levels.items.filter((l) => !l.auto);
  if (speeds.length === 0) return [];
  const keys = new Set(speeds.map((l) => l.key));
  if (Array.isArray(config.shortcuts)) {
    return config.shortcuts.filter((s) => s && s.name && keys.has(String(s.level))).map((s) => ({ name: String(s.name), key: String(s.level) }));
  }
  const named = NAMED.map(([name, words]) => {
    const hit = speeds.find((l) => words.includes(String(l.key).toLowerCase()));
    return hit ? { name, key: hit.key } : null;
  });
  if (named.every(Boolean)) {
    const top = speeds[speeds.length - 1];
    return top.key === named[2].key ? named : [named[0], named[1], { name: top.name, key: top.key }];
  }
  const seen = /* @__PURE__ */ new Set();
  return SPOTS.map(([name, at2]) => {
    const i = Math.min(speeds.length - 1, Math.max(0, Math.round(speeds.length * at2) - 1));
    return { name, key: speeds[i].key };
  }).filter((s) => !seen.has(s.key) && seen.add(s.key));
}

// src/nodes/pick-fan-label.js
function pickFanLabel(levels, fanOn) {
  if (!levels) return null;
  const cur = levels.currentItem;
  return fanOn && cur ? cur.name : "Off";
}

// src/nodes/pick-fan-ready.js
function pickFanReady(levels, fanOn) {
  return Boolean(levels) && Boolean(fanOn);
}

// src/nodes/pick-fan-gauge.js
function pickFanGauge(levels, fanOn) {
  if (!levels || !fanOn) return null;
  const cur = levels.currentItem;
  if (!cur || cur.auto) return null;
  const speeds = levels.items.filter((l) => !l.auto);
  return (speeds.indexOf(cur) + 1) / speeds.length;
}

// src/nodes/pick-options-ready.js
function pickOptionsReady(running) {
  return Boolean(running);
}

// src/nodes/act-fan-speed.js
var SEND_AFTER_MS = 700;
var FORGET_AFTER_MS = 5e3;
var speedsOf = (levels) => levels.items.filter((l) => !l.auto);
var autoOf = (levels) => levels.items.find((l) => l.auto) || null;
function lowestSpeed(levels) {
  return levels && autoOf(levels) ? 0 : 1;
}
var levelAt = (levels, speed) => speed === 0 ? autoOf(levels) : speedsOf(levels)[speed - 1];
function currentSpeed(levels) {
  const cur = levels?.currentItem;
  return cur && !cur.auto ? speedsOf(levels).indexOf(cur) + 1 : 0;
}
function createFanSpeedControl(onChange) {
  let pending = null;
  let sendTimer = null;
  let forgetTimer = null;
  const set = (speed) => {
    pending = speed;
    onChange();
  };
  const forgetLater = () => {
    clearTimeout(forgetTimer);
    forgetTimer = setTimeout(() => {
      if (!sendTimer) set(null);
    }, FORGET_AFTER_MS);
  };
  const sendNow = (hass, levels) => {
    clearTimeout(sendTimer);
    sendTimer = null;
    const level = levelAt(levels, pending);
    if (level) level.run(hass);
    forgetLater();
  };
  return {
    get pending() {
      return pending;
    },
    nudge(hass, levels, steps) {
      if (!levels) return;
      const count = speedsOf(levels).length;
      const base = pending ?? currentSpeed(levels);
      const next = Math.min(count, Math.max(lowestSpeed(levels), base + steps));
      if (next === base || steps < 0 && next > base) return;
      set(next);
      clearTimeout(sendTimer);
      sendTimer = setTimeout(() => sendNow(hass, levels), SEND_AFTER_MS);
    },
    preview(speed) {
      set(speed);
    },
    commit(hass, levels, speed) {
      set(speed);
      sendNow(hass, levels);
    },
    sync(levels) {
      if (pending != null && !sendTimer && currentSpeed(levels) === pending) {
        clearTimeout(forgetTimer);
        pending = null;
      }
    }
  };
}

// src/nodes/pick-fan-dial.js
function pickFanDial(levels, pending) {
  const speeds = levels ? levels.items.filter((l) => !l.auto) : [];
  if (speeds.length < 2) return null;
  const min = lowestSpeed(levels);
  const speed = pending ?? currentSpeed(levels);
  const auto = levels.items.find((l) => l.auto);
  const onAuto = Boolean(auto) && (pending === 0 || pending == null && Boolean(levels.currentItem?.auto));
  const word = onAuto ? auto.name : levels.currentItem ? levels.currentItem.name : "\u2013";
  const text = speed > 0 ? String(speed) : word;
  return {
    min,
    max: speeds.length,
    value: speed > 0 ? speed : onAuto ? 0 : void 0,
    text,
    numeric: /^\d+$/.test(text),
    canLower: speed > min,
    canRaise: speed < speeds.length
  };
}

// src/nodes/pick-reading-arcs.js
var TEMPERATURE = { "\xB0F": { low: 41, high: 95 }, "\xB0C": { low: 5, high: 35 } };
var HUMIDITY = { low: 30, high: 70 };
var share = (v, low, high) => Math.min(1, Math.max(0, (v - low) / (high - low)));
function range(config, minKey, maxKey, fallback) {
  const num3 = (v) => v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v);
  const low = num3(config?.[minKey]) ?? fallback.low;
  const high = num3(config?.[maxKey]) ?? fallback.high;
  return low < high ? { low, high } : fallback;
}
function pickReadingArcs(readout, unit, config, air = null) {
  if (!readout) return { split: 2, temp: null, hum: null, air: null };
  const t = range(config, "temperature_bar_min", "temperature_bar_max", TEMPERATURE[unit] || TEMPERATURE["\xB0C"]);
  const h = range(config, "humidity_bar_min", "humidity_bar_max", HUMIDITY);
  return {
    split: air ? 3 : 2,
    air: air ? { color: air.color } : null,
    temp: readout.current == null ? null : { share: share(readout.current, t.low, t.high) },
    hum: readout.humidity == null ? null : { share: share(readout.humidity, h.low, h.high) }
  };
}

// src/nodes/apply-holds.js
function actualPicks(mode, items) {
  const picks = { mode, level: items.levels?.current ?? null };
  for (const o of items.options) picks[`option:${o.key}`] = Boolean(o.on);
  return picks;
}
function applyHolds(mode, items, held = {}) {
  const options = items.options.map((o) => `option:${o.key}` in held ? { ...o, on: held[`option:${o.key}`] } : o);
  let levels = items.levels;
  const heldLevel = levels && "level" in held ? levels.items.find((l) => l.key === held.level) : null;
  if (heldLevel) levels = { ...levels, current: heldLevel.key, currentItem: heldLevel };
  return { mode: "mode" in held ? held.mode : mode, items: { ...items, options, levels } };
}

// src/nodes/pick-air.js
var BANDS = [
  // [band, word, PM2.5 up to (µg/m³), PM10 up to (µg/m³), colour]
  ["good", "Air good", 9, 54, "var(--green-color, #4caf50)"],
  ["moderate", "Air moderate", 35.4, 154, "var(--yellow-color, #ffeb3b)"],
  ["sensitive", "Air poor", 55.4, 254, "var(--orange-color, #ff9800)"],
  ["unhealthy", "Air unhealthy", 125.4, 354, "var(--red-color, #f44336)"],
  ["very-unhealthy", "Air very unhealthy", 225.4, 424, "var(--purple-color, #9c27b0)"],
  ["hazardous", "Air hazardous", Infinity, Infinity, "#7e0023"]
];
var bandIndex = (value, col) => value == null ? 0 : BANDS.findIndex((b) => value <= b[col]);
function pickAir({ air, fan, climate }) {
  if (!air) return null;
  if (!climate && fan && !fan.on) return null;
  const i = Math.max(bandIndex(air.pm25, 2), bandIndex(air.pm10, 3));
  const [band, word, , , color] = BANDS[i];
  return { band, word, color };
}

// src/nodes/pick-filter.js
var DEFAULT_DUE = 10;
function pickFilter({ filter }, config) {
  if (!filter) return null;
  const limit = Number.isFinite(Number(config.filter_due)) && config.filter_due !== "" && config.filter_due != null ? Number(config.filter_due) : DEFAULT_DUE;
  return { due: filter.percent <= limit, percent: filter.percent };
}

// src/nodes/pick-fan-device-look.js
var SPEED_ICONS = { 1: mdiFanSpeed1, 2: mdiFanSpeed2, 3: mdiFanSpeed3 };
function pickFanDeviceLook(mode, fan) {
  if (!fan || !fan.available) return { word: "Unavailable", path: mdiFanOff };
  if (!fan.on || mode === "off") return { word: "Off", path: mdiFanOff };
  const [kind, arg] = String(mode).split(":");
  if (kind === "preset") return { word: presetName(arg), path: PRESET_ICONS[arg.toLowerCase()] || mdiFan };
  if (kind === "speed") return { word: `Speed ${arg}`, path: SPEED_ICONS[arg] || mdiFan };
  return { word: "On", path: mdiFan };
}

// src/nodes/pipeline.js
var MAX_BUTTON_SPEEDS = 3;
var READERS = { climate: readClimate, fan: readFan, power: readPower, humidity: readHumidity, temperature: readTemperature, features: readFeatures, air: readAir, filter: readFilter };
var ADJUSTERS = { climate: applyTargetStep };
var MODE_SOURCES = [climate_modes_exports, fan_only_mode_exports, fan_device_modes_exports];
var LEVEL_SOURCES = [feature_speed_exports, climate_fan_modes_exports, fan_speeds_exports];
var OPTION_SOURCES = [fan_swing_exports, climate_swing_exports, feature_direction_exports, fan_direction_exports, fan_presets_exports, climate_presets_exports];
function readFacts(hass, config) {
  const facts = {};
  for (const [key, read] of Object.entries(READERS)) facts[key] = read(hass, config);
  for (const [key, adjust] of Object.entries(ADJUSTERS)) facts[key] = adjust(facts[key], config);
  return facts;
}
function findOffers(facts) {
  const modes = MODE_SOURCES.flatMap((s) => s.detect(facts));
  if (!facts.climate) return { modes, levels: null, options: [] };
  let levels = null;
  for (const s of LEVEL_SOURCES) {
    levels = s.detect(facts);
    if (levels) break;
  }
  const seen = /* @__PURE__ */ new Set();
  const options = OPTION_SOURCES.flatMap((s) => s.detect(facts)).filter((o) => !seen.has(o.key) && seen.add(o.key));
  return { modes, levels, options };
}
function buildView(hass, config, pending, fanPending = null, held = {}) {
  const facts = readFacts(hass, config);
  const found = findOffers(facts);
  const reportedMode = pickMode(facts);
  const reportedItems = pickItems(found, config);
  const { mode, items } = applyHolds(reportedMode, reportedItems, held);
  const c = facts.climate;
  const running = Boolean(mode && mode !== "off");
  const readout = pickReadout(facts, mode, config, pending);
  const fanOn = facts.fan ? facts.fan.on : running;
  const fanReady = pickFanReady(items.levels, fanOn);
  const fanDial = pickFanDial(items.levels, fanPending);
  const face = pickFace(mode, facts, fanDial, fanReady);
  const air = pickAir(facts);
  return {
    facts,
    layout: c ? "dial" : "fan",
    name: config.name || c?.name || facts.fan?.name || config.entity,
    air,
    filter: pickFilter(facts, config),
    look: c ? null : pickFanDeviceLook(mode, facts.fan),
    found,
    actual: actualPicks(reportedMode, reportedItems),
    mode,
    running,
    tone: pickTone(running ? mode : "off"),
    modes: items.modes,
    options: items.options,
    optionsReady: pickOptionsReady(running),
    levels: items.levels,
    shortcuts: pickShortcuts(items.levels, config),
    picker: items.levels ? items.levels.items.filter((l) => !l.auto).length > MAX_BUTTON_SPEEDS ? "slider" : "buttons" : null,
    fanLabel: pickFanLabel(items.levels, fanOn),
    fanGauge: pickFanGauge(items.levels, fanOn),
    fanReady,
    fanDial,
    face,
    fanOn,
    glow: config.glow,
    readout,
    arcs: pickReadingArcs(readout, c?.unit, config, air),
    dial: !c ? { disabled: !facts.fan?.available } : (
      /* a plain fan has no dial; this only greys its mode row when unavailable */
      face === "fan" ? {
        kind: "fan",
        min: fanDial.min,
        max: fanDial.max,
        step: 1,
        value: fanDial.value,
        current: void 0,
        mode: "start",
        inactive: false,
        disabled: !c.available
      } : {
        kind: "temperature",
        min: c.min,
        max: c.max,
        step: c.step,
        // On the readings face (nothing to set) the ring stays whole and idle, with no handle or
        // marker, as the track for the reading bars.
        value: face === "readings" ? void 0 : readout?.target ?? void 0,
        current: face === "readings" ? void 0 : facts.temperature ?? c.current,
        mode: mode === "cool" ? "end" : "start",
        inactive: !running,
        disabled: !c.available
      }
    )
  };
}

// src/nodes/remember-mode-targets.js
function createModeTargets() {
  const targets = /* @__PURE__ */ new Map();
  return {
    note(mode, target) {
      if (mode && mode !== "off" && typeof target === "number") targets.set(mode, target);
    },
    get(mode) {
      return targets.has(mode) ? targets.get(mode) : null;
    }
  };
}

// src/nodes/styles.js
var STYLES = `
  :host {
    --cdc-option-color: var(--state-active-color, var(--amber-color, #ffc107));
    --cdc-row-height: var(--feature-height, 42px);
    --cdc-radius: var(--feature-border-radius, 12px);
    --cdc-gap: 8px;
    --cdc-fan-value-width: 34px; /* the fan button's wedge, and the slot it shares with "Auto" / "Off" */
    --cdc-ease: cubic-bezier(.2, .8, .2, 1);
    display: block;
    height: 100%;
  }
  ha-card { height: 100%; box-sizing: border-box; overflow: hidden; position: relative; }
  .body { position: relative; height: 100%; box-sizing: border-box; padding: 12px; display: flex; flex-direction: column; gap: var(--cdc-gap); container-type: inline-size; }
  [hidden] { display: none !important; }
  .glow { position: absolute; inset: 0; border-radius: inherit; pointer-events: none; opacity: 0; transition: opacity .5s ease, box-shadow .5s ease; box-shadow: inset 0 0 32px -8px var(--cdc-glow); }
  .glow.on { opacity: .8; }

  /* Dial area: the dial is the biggest that fits. Its ring is open at the bottom, so only the
     top 87% of the square is drawn on; the square may hang 13% below the area, unseen. */
  .upper { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; gap: var(--cdc-gap); container-type: size; }
  .dial-area { position: relative; flex: 1; min-height: 0; container-type: size; display: flex; justify-content: center; align-items: center; }
  .dial { --cdc-dial: min(100cqw, 100cqh / .87); position: relative; flex: none; width: var(--cdc-dial); margin-bottom: calc(var(--cdc-dial) * -.13); aspect-ratio: 1; container-type: inline-size; transition: opacity .25s ease, transform .4s var(--cdc-ease); }
  .dial-slider { position: absolute; inset: 0; width: 100%; height: 100%; transition: opacity .35s ease, transform .5s var(--cdc-ease); }

  /* Words inside the dial. The faces' big row (\u2212 target +, or the big reading) is 20cqw tall and
     is pinned to the exact centre of the ring; the name sits just above it, and the mode word
     halfway between it and the small line. The small line (room temperature, humidity) sits down in the open bottom of the ring, level with
     the ring's two ends: HA's ring has radius 145 in a 320-wide box and ends 45\xB0 below level,
     so its ends are 145 / 320 \xD7 sin 45\xB0 = 32% of the dial's width below the centre. */
  .centre { position: absolute; inset: 0 8%; text-align: center; pointer-events: none; color: var(--primary-text-color); }
  .centre .head { position: absolute; left: 0; right: 0; bottom: calc(50% + 12cqw); display: flex; flex-direction: column; align-items: center; }
  /* The name is set exactly like a tile card's name (ha-tile-info primary, same theme variables), so it matches its neighbours at every size. */
  .centre .name { max-width: 82%; font-size: var(--ha-tile-info-primary-font-size, var(--ha-font-size-m, 14px)); line-height: var(--ha-tile-info-primary-line-height, var(--ha-line-height-normal, 20px)); font-weight: var(--ha-tile-info-primary-font-weight, var(--ha-font-weight-medium, 500)); letter-spacing: var(--ha-tile-info-primary-letter-spacing, 0.1px); color: var(--ha-tile-info-primary-color, var(--primary-text-color)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .centre .state { position: absolute; left: 0; right: 0; top: calc(50% + 21cqw); transform: translateY(-50%); font-size: clamp(11px, 5.8cqw, 13px); line-height: 1.25; white-space: nowrap; color: var(--secondary-text-color); transition: color .4s ease, opacity .25s ease; }
  .dial.fan-picking .centre .state { opacity: 0; } /* the picker's readout takes the ring's open bottom */
  .faces { position: absolute; left: 0; right: 0; top: calc(50% - 10cqw); display: grid; justify-items: center; }
  .face { position: relative; grid-area: 1 / 1; display: flex; flex-direction: column; align-items: center; gap: 2cqw; }
  .big-row { height: 20cqw; display: flex; align-items: center; justify-content: center; gap: 2cqw; }
  .number { position: relative; top: .03em; line-height: 1; font-weight: 400; white-space: nowrap; } /* digits sit a touch high in their line box; the nudge puts their middle on the buttons' middle */
  .number::before, .number .unit { font-size: .36em; vertical-align: top; line-height: 1.5; }
  .number::before { content: "\xB0"; visibility: hidden; } /* balances the unit so the digits sit dead centre */
  /* The target and the fan speed share one fixed-width slot, sized for a whole-degree target
     ("22\xB0"), so \u2212 and + sit in the same place on every face and never move as the number changes.
     A target with a decimal ("22.5\xB0") is set a little smaller to fit the same slot. */
  .number.target, .number.speed { width: 34cqw; text-align: center; }
  .number.target { font-size: 17cqw; }
  .number.target.decimal { font-size: 14.5cqw; }
  /* Readings face: temperature and humidity side by side, each over its own half of the ring;
     the humidity in the softer grey, like its bar. */
  .number.big { font-size: 14cqw; width: 38cqw; text-align: center; }
  .number.big.hum { color: var(--secondary-text-color); }
  .face-readings .big-row { gap: 4cqw; }
  /* Each reading: its icon in front (in place of the hidden balancing "\xB0"), and a slightly
     larger unit than the target's, so "\xB0" and "%" read clearly at a glance. */
  .number.big::before { content: none; }
  .number.big .icon { --mdc-icon-size: .55em; color: var(--secondary-text-color); vertical-align: middle; margin-right: .04em; position: relative; top: -.08em; }
  .number.big .unit { font-size: .52em; line-height: 1.2; }
  .number.speed { font-size: 17cqw; }
  .number.speed::before { content: none; }
  /* A word ("Auto") sits in the same slot as the number, so \u2212 and + never move. */
  .number.speed.word { font-size: clamp(14px, 8cqw, 20px); font-weight: 500; }
  /* \u2212 and +: square, the same height as the card's rows where the dial has room (18.5% of its width keeps
     \u2212 22.0 + inside the ring), smaller on a narrow card. Same corner radius as the rows. */
  .step { pointer-events: auto; flex: none; width: min(var(--cdc-row-height), 18.5cqw); height: min(var(--cdc-row-height), 18.5cqw); --control-button-border-radius: var(--cdc-radius); --control-button-padding: 0; --mdc-icon-size: clamp(16px, 9cqw, 22px); }
  .line { position: absolute; left: 0; right: 0; top: 42cqw; transform: translateY(-50%); transition: opacity .25s ease; display: flex; justify-content: center; gap: 4cqw; min-height: 1.3em; font-size: clamp(11px, 5.8cqw, 13px); line-height: 1.3; color: var(--secondary-text-color); --mdc-icon-size: 1.2em; }
  .line .item { display: inline-flex; align-items: center; gap: .15em; }

  /* Faces: "controls" (dial, \u2212 target +) and "readings" (room temperature, big). Both stay in
     the page. On a switch the old face drops out quickly, then the new one settles in, while
     the dial ring winds in or out. (A transition uses the timings of the state it is going to.) */
  .face { transition: opacity .3s ease .12s, transform .5s var(--cdc-ease) .1s; }
  .dial:not([data-face="controls"]) .face-controls, .dial:not([data-face="readings"]) .face-readings, .dial:not([data-face="fan"]) .face-fan { opacity: 0; transition: opacity .14s ease, transform .3s ease; }
  .dial:not([data-face="controls"]) .face-controls, .dial:not([data-face="fan"]) .face-fan { transform: scale(.8); }
  .dial:not([data-face="readings"]) .face-readings { transform: translateY(18cqw) scale(.45); } /* the big reading grows up out of the small line, and sinks back into it */
  .dial:not([data-face="controls"]) .face-controls .step, .dial:not([data-face="fan"]) .face-fan .step { pointer-events: none; }
  /* Reading bars (readings face): the room temperature up the left half of the ring, the
     humidity up the right half, on top of the whole idle ring. They grow in on the switch and
     drain as the card comes on. Round ends like HA's ring; a bar is hidden while it is empty, so no stray dot shows. */
  .reading-arcs { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .reading-arcs path { fill: none; stroke-width: 24; stroke-linecap: round; }
  .reading-arcs .fill { opacity: 0; stroke-dasharray: var(--arc-length) var(--arc-length); stroke-dashoffset: calc(var(--arc-length) * (1 - var(--share, 0)));
                        transition: stroke-dashoffset .25s ease, opacity .1s ease, stroke .4s ease; } /* leaving: gone before the drain shows its round ends */
  .dial[data-face="readings"] .reading-arcs .fill:not(.none) { opacity: 1; transition: stroke-dashoffset 1s var(--cdc-ease) .25s, opacity .2s ease .25s, stroke .4s ease; }
  /* Two greys, like the rest of the off card: the temperature in the main text colour, the humidity in the softer one. */
  .reading-arcs .fill.temp { stroke: var(--cdc-temp-color, var(--primary-text-color)); stroke-opacity: .75; }
  .reading-arcs .fill.hum { stroke: var(--cdc-humidity-color, var(--secondary-text-color)); stroke-opacity: .6; }
  .reading-arcs .fill.air { stroke: var(--air-color); stroke-opacity: .85; }
  .dial[data-face="readings"] .reading-arcs .fill.air:not(.none) { transition-delay: .55s, .55s, 0s; } /* the air colour comes in last */
  .dial[data-face="readings"] .reading-arcs .fill.hum:not(.none) { transition-delay: .4s, .4s, 0s; } /* humidity follows the temperature in */
  .dial[data-face="readings"] .dial-slider { pointer-events: none; } /* the whole ring stays, idle, as the bars' track: nothing to set */

  /* The target number gives a small nudge when it changes. */
  @keyframes cdc-bump { from { transform: translateY(-6%); opacity: .5; } to { transform: none; opacity: 1; } }
  .number.target.bump { animation: cdc-bump .25s ease-out; }

  /* Fan row: fan button | option toggles. Plain buttons on the card, no track behind them. */
  .fan-row { flex: none; height: var(--cdc-row-height); display: flex; align-items: center; justify-content: center; gap: 4px; }
  .fan-row ha-control-button { height: 100%; --control-button-background-opacity: 0; --control-button-border-radius: var(--cdc-radius); --control-button-padding: 0; --mdc-icon-size: 20px; }
  .fan-button { flex: 1 0 auto; max-width: 100%; min-width: 0; width: auto; }
  .fan-row:not(.split) .fan-button { flex: 1; }
  .fan-button .label { display: inline-flex; align-items: center; justify-content: center; gap: 2px; max-width: 100%; box-sizing: border-box; padding: 0 8px; font-size: 14px; font-weight: 500; }
  /* One slot for the wedge or the word, as wide as the wedge (which fits "Auto"), so the fan icon
     stays put whichever one shows. A longer level name of your own widens it. */
  .fan-button .value { flex: 0 1 auto; min-width: var(--cdc-fan-value-width); display: inline-flex; align-items: center; justify-content: flex-start; overflow: hidden; }
  .fan-button .text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .fan-button .fan-icon { flex: none; margin-inline-end: 4px; --mdc-icon-size: 20px; }
  /* The wedge: the faint one is the whole range, the solid one is cut off at the speed. */
  .gauge { position: relative; flex: none; width: var(--cdc-fan-value-width); height: 12px; }
  .gauge span { position: absolute; inset: 0; }
  .gauge svg { display: block; width: 100%; height: 100%; }
  .gauge .range { opacity: .25; }
  .gauge .level { clip-path: inset(0 calc(100% - var(--share, 0) * 100%) 0 0); transition: clip-path .35s var(--cdc-ease); }
  /* Idle (device off or unavailable): not pressable, drawn in the colours HA gives its own
     disabled buttons. A lit option keeps its filled button, in grey, so "was on" still reads.
     (Not the buttons' own disabled switch: that would put a grey box behind every one of them.) */
  .fan-row ha-control-button.idle { pointer-events: none; --control-button-icon-color: var(--disabled-text-color); }
  .options ha-control-button.on.idle { --control-button-background-color: var(--disabled-color); --control-button-background-opacity: .2; --control-button-icon-color: var(--disabled-text-color); }
  .divider { flex: none; width: 1px; height: 20px; margin: 0 4px; background: var(--divider-color, rgba(127, 127, 127, .3)); }
  .fan-row:not(.split) .divider { display: none; }
  .options { flex: 0 1 auto; min-width: 0; height: 100%; display: flex; align-items: center; justify-content: center; gap: 4px; }
  .options ha-control-button { flex: 0 1 auto; width: var(--cdc-row-height); min-width: 24px; --control-button-icon-color: var(--secondary-text-color); transition: --control-button-background-opacity .3s; }
  .options ha-control-button.on { --control-button-background-color: var(--cdc-option-color); --control-button-background-opacity: .2; --control-button-icon-color: var(--cdc-option-color); }
  .options .text { font-size: 12px; padding: 0 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  /* Strip picker (few speeds): takes the fan row's place while open. */
  @keyframes cdc-rise { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
  .fan-strip { display: none; flex: 1; min-width: 0; height: 100%; align-items: center; gap: 4px; }
  .fan-row.picking > :not(.fan-strip) { display: none; }
  .fan-row.picking .fan-strip { display: flex; animation: cdc-rise .3s var(--cdc-ease); }
  .fan-strip ha-control-select { flex: 1; min-width: 0; --control-select-color: var(--cdc-option-color); }
  .fan-strip .close { flex: none; width: var(--cdc-row-height); --control-button-icon-color: var(--secondary-text-color); }
  @container (max-width: 190px) {
    .fan-button .label { font-size: 13px; padding: 0 6px; }
    .fan-row, .options { gap: 2px; }
    .divider { margin: 0 2px; }
    .fan-picker .shortcuts, .fan-strip ha-control-select { font-size: 12px; }
    .slider-row { gap: 4px; }
  }

  /* Mode row and the pickers' buttons: HA's select control set up exactly the way HA's own card
     features set it up (row height, feature radius, no inset around the buttons), so a theme
     that styles tile feature rows gets the same look here. */
  ha-control-select { flex: none; --control-select-thickness: var(--cdc-row-height); --control-select-border-radius: var(--cdc-radius); --control-select-button-border-radius: var(--cdc-radius); --control-select-padding: 0; }

  /* Slider picker (many speeds): takes the place of the two bottom rows (the fan row and the
     mode row fade back, the picker rises in); the dial stays. Its rows line up exactly with the
     rows it covers. A one-line readout sits above them, in the open bottom of the dial's ring. */
  .fan-picker { position: absolute; inset-inline: 12px; bottom: 12px; z-index: 2; display: flex; flex-direction: column; gap: var(--cdc-gap);
                opacity: 0; visibility: hidden; transform: translateY(12px);
                transition: opacity .2s ease, transform .4s var(--cdc-ease), visibility 0s linear .4s; }
  .fan-picker.open { opacity: 1; visibility: visible; transform: none; transition: opacity .3s ease .08s, transform .4s var(--cdc-ease) .08s, visibility 0s; }
  .fan-row, .mode-row { transition: opacity .25s ease; }
  .dial.fan-picking .line { opacity: 0; } /* the picker's readout takes the ring's open bottom */
  .fan-row.picker-open, .mode-row.picker-open { opacity: 0; pointer-events: none; }
  .readout { position: absolute; left: 0; right: 0; bottom: calc(100% + 2px); display: flex; justify-content: center; align-items: baseline; gap: .3em; pointer-events: none;
             font-size: 13px; line-height: 18px; white-space: nowrap; color: var(--secondary-text-color); }
  .readout .value { font-size: 15px; font-weight: 500; color: var(--primary-text-color); overflow: hidden; text-overflow: ellipsis; }
  .readout .of:empty { display: none; }
  .slider-row { display: flex; gap: var(--cdc-gap); height: var(--cdc-row-height); }
  .fan-picker .close { flex: none; width: var(--cdc-row-height); height: 100%; --control-button-background-opacity: 0; --control-button-border-radius: var(--cdc-radius); --control-button-padding: 0; --control-button-icon-color: var(--secondary-text-color); --mdc-icon-size: 20px; }
  .fan-picker .speed { flex: 1; min-width: 0; --control-slider-thickness: var(--cdc-row-height); --control-slider-border-radius: var(--cdc-radius); --control-slider-color: var(--cdc-option-color); }
  .fan-picker .shortcuts { flex: none; height: var(--cdc-row-height); --control-select-color: var(--cdc-option-color); }
  /* One mark per speed, drawn inside the slider's track where its handle stops:
     handle centre = margin + half handle + travel * position (HA: margin = thickness / 8, handle 4px). */
  .ticks { --m: calc(var(--cdc-row-height) / 8); }
  .ticks span { position: absolute; top: 36%; height: 28%; width: 2px; margin-left: -1px; border-radius: 1px; background: var(--primary-text-color); opacity: .22;
                left: calc(var(--m) + 2px + (100% - 2 * var(--m) - 4px) * var(--at)); }
  /* "fan" layout (a plain fan such as an air purifier): no ring. A header line set like a tile
     card's (icon, name, words under it), then the one mode row. A card only one row tall
     shows just the header. */
  .header { display: none; flex: none; align-items: center; gap: 10px; min-width: 0; height: var(--cdc-row-height); }
  .body[data-layout="fan"] .header { display: flex; }
  .body[data-layout="fan"] .upper { display: none; }
  .body[data-layout="fan"] { justify-content: space-between; }
  /* One row tall: just the header. A tap on the name swaps it for the mode row (like the dial
     card's fan strip); it swaps back after a pick or a few seconds. */
  ha-card { container: card / size; }
  @container card (max-height: 90px) {
    .body[data-layout="fan"] { justify-content: center; padding: 10px; }
    .body[data-layout="fan"] .mode-row { display: none; }
    .body[data-layout="fan"].row-open .header { display: none; }
    .body[data-layout="fan"].row-open .mode-row { display: flex; animation: cdc-rise .3s var(--cdc-ease); }
    .body[data-layout="fan"] .header .info { cursor: pointer; }
  }
  /* The icon is a square button with the rows' corner radius, like the card's other buttons. */
  .fan-icon-button { all: unset; cursor: pointer; flex: none; width: var(--cdc-row-height); height: var(--cdc-row-height); border-radius: var(--cdc-radius); box-sizing: border-box; display: flex; align-items: center; justify-content: center; -webkit-tap-highlight-color: transparent;
                     --mdc-icon-size: 22px; color: var(--cdc-icon-color); background: color-mix(in srgb, var(--cdc-icon-color) 20%, transparent); transition: color .3s, background-color .3s; }
  .header .info { min-width: 0; flex: 1; }
  .header .name { font-size: var(--ha-tile-info-primary-font-size, var(--ha-font-size-m, 14px)); line-height: var(--ha-tile-info-primary-line-height, var(--ha-line-height-normal, 20px)); font-weight: var(--ha-tile-info-primary-font-weight, var(--ha-font-weight-medium, 500)); letter-spacing: var(--ha-tile-info-primary-letter-spacing, 0.1px); color: var(--ha-tile-info-primary-color, var(--primary-text-color)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .header .words, .centre .state { display: flex; align-items: center; justify-content: inherit; gap: 4px; white-space: nowrap; overflow: hidden; }
  .header .words { font-size: var(--ha-tile-info-secondary-font-size, var(--ha-font-size-s, 12px)); line-height: var(--ha-tile-info-secondary-line-height, 16px); color: var(--ha-tile-info-secondary-color, var(--secondary-text-color)); }
  .centre .state { justify-content: center; }
  .sep { opacity: .6; }
  .filter-due { flex: none; --mdc-icon-size: 1.25em; color: var(--warning-color, #ff9800); }
  [hidden].sep, [hidden].air, ha-svg-icon[hidden] { display: none !important; }

  @media (prefers-reduced-motion: reduce) {
    *, *::before { transition: none !important; animation: none !important; }
  }
`;

// src/nodes/load-ha-elements.js
var NEEDED = [
  "ha-control-circular-slider",
  "ha-control-select",
  "ha-control-slider",
  "ha-control-button",
  "ha-svg-icon"
];
var loading = null;
async function askHaToLoad() {
  const helpers = await window.loadCardHelpers?.();
  if (!helpers) return;
  try {
    helpers.createCardElement({ type: "thermostat", entity: "climate.preload" });
  } catch (e) {
  }
  try {
    helpers.createCardElement({ type: "tile", entity: "climate.preload", features: [{ type: "climate-hvac-modes" }] });
  } catch (e) {
  }
  for (const domain of ["climate", "fan", "cover"]) {
    try {
      await helpers.importMoreInfoControl?.(domain);
    } catch (e) {
    }
  }
}
function loadHaElements() {
  if (NEEDED.every((name) => customElements.get(name))) return Promise.resolve();
  if (!loading) {
    const ready = Promise.all(NEEDED.map((name) => customElements.whenDefined(name)));
    const giveUp = new Promise((resolve) => setTimeout(resolve, 1e4));
    loading = askHaToLoad().then(() => Promise.race([ready, giveUp]));
  }
  return loading;
}

// src/nodes/act-fan-device-mode.js
function setFanDeviceMode(hass, facts, mode) {
  const fan = facts.fan;
  if (!fan) return Promise.resolve();
  const [kind, arg] = String(mode).split(":");
  if (kind === "off") return callService(hass, "fan.turn_off", fan.id);
  if (kind === "preset") return callService(hass, "fan.set_preset_mode", fan.id, { preset_mode: arg });
  if (kind === "speed") return callService(hass, "fan.set_percentage", fan.id, { percentage: Math.min(100, Math.round(Number(arg) * fan.stepPct)) });
  return Promise.resolve();
}

// src/nodes/act-mode.js
async function powerOn(hass, facts) {
  if (facts.power && !facts.power.on) await callService(hass, "switch.turn_on", facts.power.id);
}
async function setMode(hass, facts, mode) {
  const c = facts.climate;
  if (!c) return setFanDeviceMode(hass, facts, mode);
  const fan = facts.fan;
  if (mode === "off") {
    const calls = [];
    if (c.mode !== "off") calls.push(callService(hass, "climate.set_hvac_mode", c.id, { hvac_mode: "off" }));
    if (fan && fan.on) calls.push(callService(hass, "fan.turn_off", fan.id));
    await Promise.all(calls);
    if (facts.power && facts.power.on) await callService(hass, "switch.turn_off", facts.power.id);
    return;
  }
  await powerOn(hass, facts);
  if (mode === "fan_only" && !c.modes.includes("fan_only")) {
    if (c.mode !== "off") await callService(hass, "climate.set_hvac_mode", c.id, { hvac_mode: "off" });
    if (fan && !fan.on) await callService(hass, "fan.turn_on", fan.id);
    return;
  }
  await callService(hass, "climate.set_hvac_mode", c.id, { hvac_mode: mode });
}

// src/nodes/act-temperature.js
var SEND_AFTER_MS2 = 700;
var FORGET_AFTER_MS2 = 5e3;
var clamp = (v, min, max) => Math.min(max, Math.max(min, v));
var roundTo = (v, step) => Math.round(v / step) * step;
function send(hass, facts, value) {
  const c = facts.climate;
  const dual = c.target == null && c.low != null && c.high != null;
  if (dual) {
    const shift = value - c.low;
    return callService(hass, "climate.set_temperature", c.id, { target_temp_low: value, target_temp_high: c.high + shift });
  }
  return callService(hass, "climate.set_temperature", c.id, { temperature: value });
}
function createTargetControl(onChange) {
  let pending = null;
  let sendTimer = null;
  let forgetTimer = null;
  const set = (value) => {
    pending = value;
    onChange();
  };
  const forgetLater = () => {
    clearTimeout(forgetTimer);
    forgetTimer = setTimeout(() => {
      if (!sendTimer) set(null);
    }, FORGET_AFTER_MS2);
  };
  const sendNow = (hass, facts) => {
    clearTimeout(sendTimer);
    sendTimer = null;
    send(hass, facts, pending);
    forgetLater();
  };
  return {
    get pending() {
      return pending;
    },
    nudge(hass, facts, steps) {
      const c = facts.climate;
      if (!c) return;
      const base = pending ?? c.target ?? c.low ?? c.min;
      set(clamp(roundTo(base + steps * c.step, c.step), c.min, c.max));
      clearTimeout(sendTimer);
      sendTimer = setTimeout(() => sendNow(hass, facts), SEND_AFTER_MS2);
    },
    preview(value) {
      set(value);
    },
    commit(hass, facts, value) {
      set(value);
      sendNow(hass, facts);
    },
    sync(facts) {
      const c = facts.climate;
      if (pending != null && !sendTimer && c && (c.target === pending || c.low === pending)) {
        clearTimeout(forgetTimer);
        pending = null;
      }
    }
  };
}

// src/nodes/act-hold.js
var RECHECK_AFTER_MS = [1e3, 2e3];
var SETTLE_MS = 500;
var MAX_MS = 1e4;
var wait = (ms, timers) => new Promise((resolve) => timers.push(setTimeout(resolve, ms)));
function createHolds(onChange) {
  const holds = /* @__PURE__ */ new Map();
  const standing = (key, entry) => holds.get(key) === entry;
  const release = (key, entry) => {
    if (!standing(key, entry)) return;
    entry.timers.forEach(clearTimeout);
    holds.delete(key);
    onChange();
  };
  return {
    get held() {
      return Object.fromEntries([...holds].map(([k, e]) => [k, e.value]));
    },
    hold(key, value, work, recheck) {
      const old = holds.get(key);
      if (old) old.timers.forEach(clearTimeout);
      const entry = { value, timers: [] };
      holds.set(key, entry);
      entry.timers.push(setTimeout(() => release(key, entry), MAX_MS));
      let chain = Promise.resolve(work).catch(() => {
      });
      for (const ms of RECHECK_AFTER_MS) {
        chain = chain.then(() => standing(key, entry) ? wait(ms, entry.timers) : null).then(() => standing(key, entry) && recheck ? recheck() : null).catch(() => {
        });
      }
      chain.then(() => wait(SETTLE_MS, entry.timers)).then(() => release(key, entry));
      onChange();
    },
    sync(actual) {
      let dropped = false;
      for (const [key, entry] of holds) {
        if (actual[key] === entry.value) {
          entry.timers.forEach(clearTimeout);
          holds.delete(key);
          dropped = true;
        }
      }
      return dropped;
    }
  };
}

// src/nodes/act-recheck.js
function recheckEntities(hass, facts) {
  const ids = [facts.climate, facts.fan, facts.power].filter(Boolean).map((e) => e.id);
  return ids.length ? callService(hass, "homeassistant.update_entity", ids) : Promise.resolve();
}

// src/nodes/act-card.js
var DEFAULT_ACTIONS = {
  tap_action: { action: "none" },
  hold_action: { action: "none" },
  double_tap_action: { action: "more-info" }
};
function runCardAction(element, config, gesture) {
  const actionConfig = {
    entity: config.entity,
    tap_action: config.tap_action || DEFAULT_ACTIONS.tap_action,
    hold_action: config.hold_action || DEFAULT_ACTIONS.hold_action,
    double_tap_action: config.double_tap_action || DEFAULT_ACTIONS.double_tap_action
  };
  element.dispatchEvent(new CustomEvent("hass-action", {
    detail: { config: actionConfig, action: gesture },
    bubbles: true,
    composed: true
  }));
}

// src/nodes/act-fan-toggle.js
function toggleFan(hass, facts) {
  if (!facts.fan) return Promise.resolve();
  return callService(hass, facts.fan.on ? "fan.turn_off" : "fan.turn_on", facts.fan.id);
}

// src/nodes/detect-gesture.js
var HOLD_MS = 500;
var DOUBLE_MS = 250;
function detectGesture(element, onGesture) {
  let holdTimer = null;
  let held = false;
  let tapTimer = null;
  element.addEventListener("pointerdown", (e) => {
    if (e.target.closest("[data-control]")) return;
    held = false;
    holdTimer = setTimeout(() => {
      held = true;
      onGesture("hold");
    }, HOLD_MS);
  });
  const cancelHold = () => {
    clearTimeout(holdTimer);
    holdTimer = null;
  };
  element.addEventListener("pointercancel", cancelHold);
  element.addEventListener("pointerleave", cancelHold);
  element.addEventListener("pointerup", (e) => {
    if (e.target.closest("[data-control]")) return;
    cancelHold();
    if (held) return;
    if (tapTimer) {
      clearTimeout(tapTimer);
      tapTimer = null;
      onGesture("double_tap");
    } else {
      tapTimer = setTimeout(() => {
        tapTimer = null;
        onGesture("tap");
      }, DOUBLE_MS);
    }
  });
}

// src/nodes/render/render-dial.js
var render_dial_exports = {};
__export(render_dial_exports, {
  create: () => create,
  update: () => update
});
function create(handlers) {
  const el = document.createElement("ha-control-circular-slider");
  el.className = "dial-slider";
  el.dataset.control = "dial";
  el.setAttribute("prevent-interaction-on-scroll", "");
  el.addEventListener("value-changing", (e) => {
    e.stopPropagation();
    if (e.detail?.value != null) handlers.preview(e.detail.value, el.dataset.kind);
  });
  el.addEventListener("value-changed", (e) => {
    e.stopPropagation();
    if (e.detail?.value != null) handlers.commit(e.detail.value, el.dataset.kind);
  });
  return el;
}
function update(el, view) {
  const d = view.dial;
  el.dataset.kind = d.kind || "temperature";
  el.min = d.min;
  el.max = d.max;
  el.step = d.step;
  el.value = d.value;
  el.current = d.current ?? void 0;
  el.mode = d.mode;
  el.inactive = d.inactive;
  el.disabled = d.disabled;
  el.label = d.kind === "fan" ? "Fan speed" : view.readout?.name;
  el.style.setProperty("--control-circular-slider-color", view.tone);
}

// src/nodes/render/render-centre.js
var render_centre_exports = {};
__export(render_centre_exports, {
  create: () => create2,
  update: () => update2
});
function create2() {
  const el = document.createElement("div");
  el.className = "centre";
  el.innerHTML = `<div class="head"><div class="name"></div></div><div class="faces"></div><div class="state"><span class="mode-word"></span><span class="sep">\xB7</span><span class="air"></span><ha-svg-icon class="filter-due"></ha-svg-icon></div>`;
  el.querySelector(".filter-due").path = ICONS.filter;
  return el;
}
function update2(el, view) {
  const r = view.readout;
  if (!r) return;
  el.querySelector(".name").textContent = r.name;
  const state = el.querySelector(":scope > .state");
  const word = state.querySelector(".mode-word");
  word.textContent = r.word;
  word.style.color = view.running ? view.tone : "";
  const air = state.querySelector(".air");
  air.hidden = !view.air;
  state.querySelector(".sep").hidden = !view.air;
  air.textContent = view.air ? view.air.word : "";
  air.style.color = view.air ? view.air.color : "";
  state.querySelector(".filter-due").hidden = !view.filter?.due;
}

// src/nodes/render/render-reading-arcs.js
var render_reading_arcs_exports = {};
__export(render_reading_arcs_exports, {
  create: () => create3,
  update: () => update3
});
var R = 145;
var GAP_DEG = 9;
var lengthOf = (deg) => Math.PI * R * deg / 180;
var at = (deg) => {
  const r = deg * Math.PI / 180;
  return `${(160 + R * Math.cos(r)).toFixed(2)} ${(160 + R * Math.sin(r)).toFixed(2)}`;
};
var arc = (from, deg, sweep) => `M ${at(from)} A ${R} ${R} 0 0 ${sweep} ${at(sweep ? from + deg : from - deg)}`;
var AIR_DEG = 50;
var SIDE = (270 - AIR_DEG - 2 * GAP_DEG) / 2;
var SPLITS = {
  2: { temp: [arc(135, 135, 1), 135], hum: [arc(45, 135, 0), 135], air: null },
  3: { temp: [arc(135, SIDE, 1), SIDE], hum: [arc(45, SIDE, 0), SIDE], air: [arc(135 + SIDE + GAP_DEG, AIR_DEG, 1), AIR_DEG] }
};
function create3() {
  const ns = "http://www.w3.org/2000/svg";
  const el = document.createElementNS(ns, "svg");
  el.setAttribute("class", "reading-arcs");
  el.setAttribute("viewBox", "0 0 320 320");
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = ["temp", "hum", "air"].map((key) => `<path class="fill ${key}" />`).join("");
  return el;
}
function place(fill, shape) {
  if (!shape) return false;
  const [d, deg] = shape;
  if (fill.getAttribute("d") !== d) {
    fill.setAttribute("d", d);
    fill.setAttribute("pathLength", lengthOf(deg).toFixed(2));
    fill.style.setProperty("--arc-length", lengthOf(deg).toFixed(2));
  }
  return true;
}
function update3(el, view) {
  const arcs = view.arcs || { split: 2, temp: null, hum: null, air: null };
  const split = SPLITS[arcs.split] || SPLITS[2];
  const first = !el._drawn && view.face === "readings";
  el._drawn = true;
  if (first) requestAnimationFrame(() => requestAnimationFrame(() => update3(el, view)));
  const shown = view.face === "readings" && !first;
  for (const key of ["temp", "hum", "air"]) {
    const a = arcs[key];
    const fill = el.querySelector(`.fill.${key}`);
    const placed = place(fill, split[key]);
    fill.classList.toggle("none", !a || !placed);
    if (key === "air" && a) fill.style.setProperty("--air-color", a.color);
    const value = key === "air" ? 1 : a?.share;
    fill.style.setProperty("--share", String(a && shown ? value : 0));
  }
}

// src/nodes/render/render-target-face.js
var render_target_face_exports = {};
__export(render_target_face_exports, {
  create: () => create4,
  update: () => update4
});

// src/nodes/render/line-item.js
function lineItem(className, iconPath) {
  const el = document.createElement("span");
  el.className = `item ${className}`;
  const icon = document.createElement("ha-svg-icon");
  icon.path = iconPath;
  el.append(icon, document.createElement("span"));
  return el;
}
function setLineItem(el, text) {
  el.hidden = text == null;
  el.lastChild.textContent = text ?? "";
}

// src/nodes/render/render-target-face.js
function stepButton(path, label, onPress) {
  const b = document.createElement("ha-control-button");
  b.className = "step";
  b.label = label;
  b.dataset.control = "step";
  const i = document.createElement("ha-svg-icon");
  i.path = path;
  b.append(i);
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    onPress();
  });
  return b;
}
function create4(handlers) {
  const el = document.createElement("div");
  el.className = "face face-controls";
  el.innerHTML = `<div class="big-row"><div class="number target"><span class="value"></span><span class="unit"></span></div></div><div class="line"></div>`;
  const row = el.querySelector(".big-row");
  row.prepend(stepButton(ICONS.minus, "Lower target", () => handlers.nudge(-1)));
  row.append(stepButton(ICONS.plus, "Raise target", () => handlers.nudge(1)));
  el.querySelector(".line").append(lineItem("temp", ICONS.thermometer), lineItem("hum", ICONS.water));
  return el;
}
function update4(el, view) {
  const r = view.readout;
  if (!r) return;
  el.querySelector(".target .value").textContent = r.targetText;
  el.querySelector(".target").classList.toggle("decimal", String(r.targetText).includes("."));
  el.querySelector(".target .unit").textContent = r.unit;
  setLineItem(el.querySelector(".temp"), r.current == null ? null : `${r.current}\xB0`);
  setLineItem(el.querySelector(".hum"), r.humidity == null ? null : `${Math.round(r.humidity)}%`);
  for (const b of el.querySelectorAll(".step")) b.disabled = view.dial.disabled || view.face !== "controls";
}

// src/nodes/render/render-readings-face.js
var render_readings_face_exports = {};
__export(render_readings_face_exports, {
  create: () => create5,
  update: () => update5
});
function create5() {
  const el = document.createElement("div");
  el.className = "face face-readings";
  el.innerHTML = `<div class="big-row"><div class="number big temp"><ha-svg-icon class="icon"></ha-svg-icon><span class="value"></span><span class="unit">\xB0</span></div><div class="number big hum"><ha-svg-icon class="icon"></ha-svg-icon><span class="value"></span><span class="unit">%</span></div></div>`;
  el.querySelector(".temp .icon").path = ICONS.thermometer;
  el.querySelector(".hum .icon").path = ICONS.water;
  return el;
}
function show(slot, text) {
  slot.hidden = text == null;
  slot.querySelector(".value").textContent = text ?? "";
}
function update5(el, view) {
  const r = view.readout;
  if (!r) return;
  show(el.querySelector(".temp"), r.current == null ? null : String(r.current));
  show(el.querySelector(".hum"), r.humidity == null ? null : String(Math.round(r.humidity)));
}

// src/nodes/render/render-fan-face.js
var render_fan_face_exports = {};
__export(render_fan_face_exports, {
  create: () => create6,
  update: () => update6
});
function stepButton2(path, label, onPress) {
  const b = document.createElement("ha-control-button");
  b.className = "step";
  b.label = label;
  b.dataset.control = "fan-step";
  const i = document.createElement("ha-svg-icon");
  i.path = path;
  b.append(i);
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    onPress();
  });
  return b;
}
function create6(handlers) {
  const el = document.createElement("div");
  el.className = "face face-fan";
  el.innerHTML = `<div class="big-row"><div class="number speed"><span class="value"></span></div></div><div class="line"></div>`;
  const row = el.querySelector(".big-row");
  row.prepend(stepButton2(ICONS.minus, "Slower", () => handlers.nudgeFan(-1)));
  row.append(stepButton2(ICONS.plus, "Faster", () => handlers.nudgeFan(1)));
  el.querySelector(".line").append(lineItem("temp", ICONS.thermometer), lineItem("hum", ICONS.water));
  return el;
}
function update6(el, view) {
  const f = view.fanDial;
  const r = view.readout;
  if (!f || !r) return;
  const value = el.querySelector(".speed");
  value.querySelector(".value").textContent = f.text;
  value.classList.toggle("word", !f.numeric);
  setLineItem(el.querySelector(".temp"), r.current == null ? null : `${r.current}\xB0`);
  setLineItem(el.querySelector(".hum"), r.humidity == null ? null : `${Math.round(r.humidity)}%`);
  const [lower, raise] = el.querySelectorAll(".step");
  const off = view.dial.disabled || view.face !== "fan";
  lower.disabled = off || !f.canLower;
  raise.disabled = off || !f.canRaise;
}

// src/nodes/render/render-fan-button.js
var render_fan_button_exports = {};
__export(render_fan_button_exports, {
  create: () => create7,
  update: () => update7
});

// src/nodes/render/fan-gauge.js
var WEDGE = `<svg viewBox="0 0 34 12" aria-hidden="true"><path d="M1.5 10.5 L32.5 10.5 L32.5 1.5 Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;
function fanGauge() {
  const el = document.createElement("span");
  el.className = "gauge";
  el.innerHTML = `<span class="range">${WEDGE}</span><span class="level">${WEDGE}</span>`;
  return el;
}
function setFanGauge(el, share2) {
  el.hidden = share2 == null;
  if (share2 != null) el.style.setProperty("--share", String(Math.min(1, Math.max(0, share2))));
}

// src/nodes/render/render-fan-button.js
function create7(handlers) {
  const el = document.createElement("ha-control-button");
  el.className = "fan-button";
  el.dataset.control = "fan-button";
  el.innerHTML = `<span class="label"><span class="value"><span class="text"></span></span></span>`;
  const fan = document.createElement("ha-svg-icon");
  fan.className = "fan-icon";
  fan.path = MODE_ICONS.fan_only;
  el.querySelector(".label").prepend(fan);
  el.querySelector(".value").prepend(fanGauge());
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!el.classList.contains("idle")) handlers.togglePicker();
  });
  return el;
}
function update7(el, view) {
  el.hidden = !view.levels;
  if (el.hidden) return;
  setFanGauge(el.querySelector(".gauge"), view.fanGauge);
  const text = el.querySelector(".text");
  text.textContent = view.fanLabel;
  text.hidden = view.fanGauge != null;
  el.label = `Fan ${view.fanLabel}`;
  const idle = view.dial.disabled || !view.fanReady;
  el.classList.toggle("idle", idle);
  el.setAttribute("aria-disabled", String(idle));
}

// src/nodes/render/render-options.js
var render_options_exports = {};
__export(render_options_exports, {
  create: () => create8,
  update: () => update8
});

// src/nodes/render/centre-icon-ink.js
var BOX = 24;
function findPath(icon) {
  const svgIcon = icon.localName === "ha-icon" ? icon.shadowRoot?.querySelector("ha-svg-icon") : icon;
  return svgIcon?.shadowRoot?.querySelector("svg path") || null;
}
var TRIES = 20;
var wait2 = (ms) => new Promise((r) => setTimeout(r, ms));
function measure(icon) {
  const path = findPath(icon);
  if (!path || !path.getAttribute("d")) return null;
  try {
    const box = path.getBBox();
    return box.width && box.height ? box : null;
  } catch {
    return null;
  }
}
async function centreIconInk(icon) {
  let box = null;
  for (let i = 0; i < TRIES && !box; i++) {
    await icon.updateComplete;
    box = measure(icon);
    if (!box) await wait2(100);
  }
  if (!box) return;
  const dx = BOX / 2 - (box.x + box.width / 2);
  const dy = BOX / 2 - (box.y + box.height / 2);
  icon.style.translate = `${(dx / BOX * 100).toFixed(1)}% ${(dy / BOX * 100).toFixed(1)}%`;
}

// src/nodes/render/render-options.js
function optionButton(option) {
  const b = document.createElement("ha-control-button");
  b.dataset.key = option.key;
  b.dataset.control = "option";
  b.label = option.label;
  b.title = option.label;
  if (option.icon) {
    const i = document.createElement("ha-icon");
    i.icon = option.icon;
    b.append(i);
  } else if (option.path) {
    const i = document.createElement("ha-svg-icon");
    i.path = option.path;
    b.append(i);
  } else {
    const t = document.createElement("span");
    t.className = "text";
    t.textContent = option.label;
    b.append(t);
  }
  return b;
}
function create8(handlers) {
  const el = document.createElement("div");
  el.className = "options";
  el.dataset.control = "options";
  el.addEventListener("click", (e) => {
    const b = e.target.closest("ha-control-button");
    if (!b) return;
    e.stopPropagation();
    if (b.classList.contains("idle")) return;
    handlers.toggleOption(b.dataset.key);
  });
  return el;
}
function update8(el, view) {
  const keys = view.options.map((o) => `${o.key}=${o.label}=${o.icon || ""}`).join("|");
  if (el.dataset.keys !== keys) {
    el.replaceChildren(...view.options.map(optionButton));
    el.dataset.keys = keys;
    for (const icon of el.querySelectorAll("ha-icon, ha-svg-icon")) centreIconInk(icon);
  }
  for (const b of el.children) {
    const opt = view.options.find((o) => o.key === b.dataset.key);
    b.classList.toggle("on", Boolean(opt && opt.on));
    const idle = view.dial.disabled || !view.optionsReady;
    b.classList.toggle("idle", idle);
    b.setAttribute("aria-disabled", String(idle));
  }
  el.hidden = view.options.length === 0;
}

// src/nodes/render/render-mode-row.js
var render_mode_row_exports = {};
__export(render_mode_row_exports, {
  create: () => create9,
  update: () => update9
});
function create9(handlers) {
  const el = document.createElement("ha-control-select");
  el.className = "mode-row";
  el.dataset.control = "modes";
  el.addEventListener("value-changed", (e) => {
    e.stopPropagation();
    handlers.setMode(e.detail.value);
  });
  return el;
}
function update9(el, view) {
  el.options = view.modes.map((m) => m.path ? { value: m.value, path: m.path } : { value: m.value, label: m.label });
  el.value = view.mode ?? void 0;
  el.disabled = view.dial.disabled;
  el.style.setProperty("--control-select-color", view.tone);
  el.hidden = view.modes.length === 0;
}

// src/nodes/render/render-glow.js
var render_glow_exports = {};
__export(render_glow_exports, {
  create: () => create10,
  update: () => update10
});
function create10() {
  const el = document.createElement("div");
  el.className = "glow";
  return el;
}
function update10(el, view) {
  el.classList.toggle("on", Boolean(view.running) && view.glow !== false);
  el.style.setProperty("--cdc-glow", view.tone);
}

// src/nodes/render/render-header.js
var render_header_exports = {};
__export(render_header_exports, {
  create: () => create11,
  update: () => update11
});
function create11(handlers) {
  const el = document.createElement("div");
  el.className = "header";
  el.innerHTML = `<button class="fan-icon-button" data-control="fan-toggle"><ha-svg-icon></ha-svg-icon></button><div class="info"><div class="name"></div><div class="words"><span class="word"></span><span class="sep">\xB7</span><span class="air"></span><ha-svg-icon class="filter-due"></ha-svg-icon></div></div>`;
  el.querySelector(".filter-due").path = ICONS.filter;
  el.querySelector("button").addEventListener("click", (e) => {
    e.stopPropagation();
    handlers.toggleFan();
  });
  el.querySelector(".info").addEventListener("click", (e) => {
    if (handlers.openRow()) e.stopPropagation();
  });
  return el;
}
function update11(el, view) {
  if (view.layout !== "fan") return;
  const look = view.look;
  el.querySelector(".name").textContent = view.name;
  el.querySelector(".word").textContent = look.word;
  const button = el.querySelector("button");
  button.querySelector("ha-svg-icon").path = look.path;
  button.setAttribute("aria-label", `${view.name}: turn ${view.running ? "off" : "on"}`);
  button.style.setProperty("--cdc-icon-color", view.running ? view.tone : "var(--disabled-text-color, var(--secondary-text-color))");
  button.classList.toggle("on", view.running);
  const air = el.querySelector(".air");
  air.textContent = view.air ? view.air.word : "";
  air.style.color = view.air ? view.air.color : "";
  el.querySelector(".sep").hidden = !view.air;
  air.hidden = !view.air;
  el.querySelector(".filter-due").hidden = !view.filter?.due;
}

// src/nodes/render/render-fan-picker.js
var render_fan_picker_exports = {};
__export(render_fan_picker_exports, {
  create: () => create12,
  update: () => update12
});
var speedsOf2 = (view) => view.levels.items.filter((l) => !l.auto);
var isNumber = (s) => /^\d+$/.test(String(s));
function readoutOf(view, previewIndex) {
  const speeds = speedsOf2(view);
  const cur = previewIndex != null ? speeds[previewIndex - 1] : view.levels.currentItem;
  if (!cur || previewIndex == null && !view.fanOn) return { value: "Off", of: "" };
  if (cur.auto) return { value: cur.name, of: "" };
  return { value: String(speeds.indexOf(cur) + 1), of: `of ${speeds.length}` };
}
function drawReadout(el, view, previewIndex) {
  const { value, of } = readoutOf(view, previewIndex);
  const v = el.querySelector(".readout .value");
  v.textContent = value;
  v.classList.toggle("word", !isNumber(value));
  el.querySelector(".readout .of").textContent = of;
}
function closeButton(handlers) {
  const b = document.createElement("ha-control-button");
  b.className = "close";
  b.label = "Close";
  const x = document.createElement("ha-svg-icon");
  x.path = ICONS.close;
  b.append(x);
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    handlers.closePicker();
  });
  return b;
}
function create12(handlers) {
  const el = document.createElement("div");
  el.className = "fan-picker";
  el.dataset.control = "fan-picker";
  el.innerHTML = `<div class="readout"><span class="caption">Fan</span><span class="value"></span><span class="of"></span></div>`;
  const slider = document.createElement("ha-control-slider");
  slider.className = "speed";
  slider.min = 1;
  slider.step = 1;
  slider.showHandle = true;
  slider.tooltipMode = "never";
  slider.innerHTML = `<div slot="background" class="ticks"></div>`;
  slider.addEventListener("slider-moved", (e) => {
    e.stopPropagation();
    handlers.touchPicker();
    el._preview = e.detail?.value ?? null;
    drawReadout(el, el._view, el._preview);
  });
  slider.addEventListener("value-changed", (e) => {
    e.stopPropagation();
    el._preview = null;
    const level = speedsOf2(el._view)[e.detail.value - 1];
    if (level) handlers.pickLevel(level.key, { close: false });
  });
  const select = document.createElement("ha-control-select");
  select.className = "shortcuts";
  select.addEventListener("value-changed", (e) => {
    e.stopPropagation();
    handlers.pickLevel(e.detail.value, { close: true });
  });
  const sliderRow = document.createElement("div");
  sliderRow.className = "slider-row";
  sliderRow.append(slider, closeButton(handlers));
  el.append(select, sliderRow);
  return el;
}
function drawTicks(ticks, count) {
  if (ticks.dataset.count === String(count)) return;
  ticks.replaceChildren(...Array.from({ length: count }, (_, i) => {
    const t = document.createElement("span");
    t.style.setProperty("--at", String(count > 1 ? i / (count - 1) : 0.5));
    return t;
  }));
  ticks.dataset.count = String(count);
}
function update12(el, view) {
  el._view = view;
  if (!view.levels || view.picker !== "slider") return;
  const speeds = speedsOf2(view);
  const cur = view.levels.currentItem;
  if (el._preview == null) drawReadout(el, view, null);
  const slider = el.querySelector(".speed");
  slider.max = Math.max(2, speeds.length);
  slider.value = view.fanOn && cur && !cur.auto ? speeds.indexOf(cur) + 1 : void 0;
  slider.label = "Fan speed";
  slider.disabled = view.dial.disabled;
  drawTicks(slider.querySelector(".ticks"), speeds.length);
  const auto = view.levels.items.find((l) => l.auto);
  const picks = view.shortcuts.map((s) => ({ value: s.key, label: s.name }));
  const options = [...auto ? [{ value: auto.key, label: auto.name }] : [], ...picks];
  const select = el.querySelector(".shortcuts");
  select.options = options;
  select.hidden = options.length === 0;
  select.disabled = view.dial.disabled;
  select.value = view.fanOn && cur && options.some((o) => o.value === cur.key) ? cur.key : void 0;
}

// src/nodes/render/render-fan-strip.js
var render_fan_strip_exports = {};
__export(render_fan_strip_exports, {
  create: () => create13,
  update: () => update13
});
function create13(handlers) {
  const el = document.createElement("div");
  el.className = "fan-strip";
  el.dataset.control = "fan-strip";
  const select = document.createElement("ha-control-select");
  select.addEventListener("value-changed", (e) => {
    e.stopPropagation();
    handlers.pickLevel(e.detail.value, { close: true });
  });
  const close = document.createElement("ha-control-button");
  close.className = "close";
  close.label = "Close";
  const x = document.createElement("ha-svg-icon");
  x.path = ICONS.close;
  close.append(x);
  close.addEventListener("click", (e) => {
    e.stopPropagation();
    handlers.closePicker();
  });
  el.append(select, close);
  return el;
}
function update13(el, view) {
  if (!view.levels || view.picker !== "buttons") return;
  const cur = view.levels.currentItem;
  const select = el.querySelector("ha-control-select");
  select.options = view.levels.items.map((l) => ({ value: l.key, label: l.name }));
  select.disabled = view.dial.disabled;
  select.value = view.fanOn && cur ? cur.key : void 0;
}

// src/nodes/editor/editor-tidy.js
var SHORTCUT_SLOTS = [1, 2, 3];
var OPTION_NAME = "option_name:";
var OPTION_ICON = "option_icon:";
var OPTION_MAPS = { [OPTION_NAME]: "option_names", [OPTION_ICON]: "option_icons" };
var LISTS = {
  modes: (found) => found.modes.map((m) => m.value),
  options: (found) => found.options.map((o) => o.key),
  levels: (found) => found.levels ? found.levels.levels.map((l) => l.key) : []
};
function fillDefaults(config, found) {
  const data = { ...config };
  for (const [key, all] of Object.entries(LISTS)) if (!Array.isArray(data[key])) data[key] = all(found);
  (config.shortcuts || []).slice(0, SHORTCUT_SLOTS.length).forEach((s, i) => {
    data[`shortcut_${i + 1}_name`] = s.name;
    data[`shortcut_${i + 1}_level`] = String(s.level);
  });
  delete data.shortcuts;
  for (const [prefix, key] of Object.entries(OPTION_MAPS)) {
    for (const [option, value] of Object.entries(config[key] || {})) data[prefix + option] = value;
    delete data[key];
  }
  data.glow = config.glow !== false;
  if (config.target_step != null) data.target_step = String(config.target_step);
  return data;
}
function tidy(data, found) {
  const out = { ...data };
  for (const [key, all] of Object.entries(LISTS)) {
    const every = all(found);
    const picked = Array.isArray(out[key]) ? out[key] : every;
    if (picked.length === every.length && every.every((k) => picked.includes(k))) delete out[key];
  }
  if (out.level_names) {
    const names = Object.fromEntries(Object.entries(out.level_names).filter(([, v]) => v != null && String(v).trim() !== ""));
    if (Object.keys(names).length) out.level_names = names;
    else delete out.level_names;
  }
  const shortcuts = [];
  for (const n of SHORTCUT_SLOTS) {
    const name = String(out[`shortcut_${n}_name`] ?? "").trim();
    const level = out[`shortcut_${n}_level`];
    if (name && level != null && level !== "") shortcuts.push({ name, level: String(level) });
    delete out[`shortcut_${n}_name`];
    delete out[`shortcut_${n}_level`];
  }
  if (shortcuts.length) out.shortcuts = shortcuts;
  else delete out.shortcuts;
  for (const [prefix, key] of Object.entries(OPTION_MAPS)) {
    const map = {};
    for (const field of Object.keys(out).filter((f) => f.startsWith(prefix))) {
      const value = String(out[field] ?? "").trim();
      if (value) map[field.slice(prefix.length)] = value;
      delete out[field];
    }
    if (Object.keys(map).length) out[key] = map;
    else delete out[key];
  }
  if (out.glow !== false) delete out.glow;
  if (out.target_step != null && out.target_step !== "") out.target_step = Number(out.target_step);
  delete out.level_display;
  for (const key of Object.keys(out)) if (out[key] === "" || out[key] == null) delete out[key];
  return out;
}

// src/nodes/editor/editor-schema.js
var opts = (items, valueOf, labelOf) => items.map((i) => ({ value: String(valueOf(i)), label: labelOf(i) }));
var LABELS = {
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
  shortcut_1_name: "Shortcut 1 name",
  shortcut_1_level: "Shortcut 1 speed",
  shortcut_2_name: "Shortcut 2 name",
  shortcut_2_level: "Shortcut 2 speed",
  shortcut_3_name: "Shortcut 3 name",
  shortcut_3_level: "Shortcut 3 speed",
  temperature_bar_min: "Temperature from",
  temperature_bar_max: "Temperature to",
  humidity_bar_min: "Humidity from",
  humidity_bar_max: "Humidity to",
  tap_action: "Tap on the card (default: nothing)",
  hold_action: "Hold (default: nothing)",
  double_tap_action: "Double tap (default: more info)"
};
function buildSchema(found) {
  const levels = found.levels ? found.levels.levels : [];
  const show2 = [];
  if (found.modes.length) show2.push({ name: "modes", selector: { select: { multiple: true, mode: "list", options: opts(found.modes, (m) => m.value, (m) => m.label) } } });
  if (found.options.length) show2.push({ name: "options", selector: { select: { multiple: true, mode: "list", options: opts(found.options, (o) => o.key, (o) => o.label) } } });
  if (levels.length) show2.push({ name: "levels", selector: { select: { multiple: true, mode: "list", options: opts(levels, (l) => l.key, (l) => l.name) } } });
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
      { name: "filter_due", selector: { number: { mode: "box", min: 0, max: 100, step: 1, unit_of_measurement: "%" } } }
    ] }
  ];
  show2.push({ name: "target_step", selector: { select: { mode: "dropdown", options: [{ value: "1", label: "Whole degrees" }, { value: "0.5", label: "Half degrees" }, { value: "0.1", label: "Tenths" }] } } });
  show2.push({ name: "glow", selector: { boolean: {} } });
  schema.push({ type: "expandable", flatten: true, title: "What to show", schema: show2 });
  if (levels.length) {
    schema.push({
      type: "expandable",
      name: "level_names",
      title: "Fan level names (blank = default)",
      schema: levels.map((l) => ({ name: l.key, selector: { text: {} } }))
    });
  }
  if (found.options.length) {
    schema.push({ type: "expandable", flatten: true, title: "Option buttons: name and icon (blank = default)", schema: found.options.map((o) => ({ type: "grid", name: "", schema: [
      { name: OPTION_NAME + o.key, selector: { text: {} } },
      { name: OPTION_ICON + o.key, selector: { icon: {} } }
    ] })) });
  }
  const speeds = levels.filter((l) => !l.auto);
  if (speeds.length > MAX_BUTTON_SPEEDS) {
    const levelOptions = opts(speeds, (l) => l.key, (l) => l.name);
    schema.push({ type: "expandable", flatten: true, title: "Fan slider shortcuts (blank = Low / Med / High)", schema: SHORTCUT_SLOTS.flatMap((n) => [
      { type: "grid", name: "", schema: [
        { name: `shortcut_${n}_name`, selector: { text: {} } },
        { name: `shortcut_${n}_level`, selector: { select: { mode: "dropdown", options: levelOptions } } }
      ] }
    ]) });
  }
  schema.push({ type: "expandable", flatten: true, title: "Reading bars when off (blank = 5 to 35 \xB0C, 30 to 70 %)", schema: [
    { type: "grid", name: "", schema: [
      { name: "temperature_bar_min", selector: { number: { mode: "box", step: 1 } } },
      { name: "temperature_bar_max", selector: { number: { mode: "box", step: 1 } } }
    ] },
    { type: "grid", name: "", schema: [
      { name: "humidity_bar_min", selector: { number: { mode: "box", min: 0, max: 100, step: 1, unit_of_measurement: "%" } } },
      { name: "humidity_bar_max", selector: { number: { mode: "box", min: 0, max: 100, step: 1, unit_of_measurement: "%" } } }
    ] }
  ] });
  schema.push({ type: "expandable", flatten: true, title: "Tap, hold and double tap", schema: [
    { name: "tap_action", selector: { ui_action: {} } },
    { name: "hold_action", selector: { ui_action: {} } },
    { name: "double_tap_action", selector: { ui_action: {} } }
  ] });
  return schema;
}
function levelLabel(found, key) {
  const level = found.levels?.levels.find((l) => l.key === key);
  if (!level) return key;
  return level.name === key ? level.name : `${level.name} (${key})`;
}
function optionLabel(found, field, word) {
  const option = found.options.find((o) => o.key === field);
  return `${option ? option.label : field} ${word}`;
}
function fieldLabel(found, name) {
  if (!name) return void 0;
  if (name.startsWith(OPTION_NAME)) return optionLabel(found, name.slice(OPTION_NAME.length), "name");
  if (name.startsWith(OPTION_ICON)) return optionLabel(found, name.slice(OPTION_ICON.length), "icon");
  return levelLabel(found, name);
}

// src/nodes/editor/editor.js
var ClimateDialCardEditor = class extends HTMLElement {
  setConfig(config) {
    this._config = config;
    this._render();
  }
  set hass(hass) {
    this._hass = hass;
    this._render();
  }
  _render() {
    if (!this._hass || !this._config) return;
    const found = findOffers(readFacts(this._hass, this._config));
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (e) => {
        const config = tidy(e.detail.value, this._found);
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    this._found = found;
    this._form.computeLabel = (s) => LABELS[s.name] || fieldLabel(found, s.name);
    this._form.hass = this._hass;
    this._form.schema = buildSchema(found);
    this._form.data = fillDefaults(this._config, found);
  }
};

// src/climate-dial-card.js
var VERSION = "0.3.0";
var PICKER_CLOSE_MS = 8e3;
var BUMP_MS = 250;
var ONE_ROW_MAX_PX = 90;
var PARTS = { glow: render_glow_exports, header: render_header_exports, readingArcs: render_reading_arcs_exports, dial: render_dial_exports, centre: render_centre_exports, targetFace: render_target_face_exports, readingsFace: render_readings_face_exports, fanFace: render_fan_face_exports, fanButton: render_fan_button_exports, options: render_options_exports, modeRow: render_mode_row_exports, fanPicker: render_fan_picker_exports, fanStrip: render_fan_strip_exports };
var ClimateDialCard = class extends HTMLElement {
  static getConfigElement() {
    return document.createElement("climate-dial-card-editor");
  }
  static getStubConfig(hass) {
    const entity = Object.keys(hass.states).find((id) => id.startsWith("climate.")) || "";
    return { entity };
  }
  constructor() {
    super();
    this._target = createTargetControl(() => this._render());
    this._fanSpeed = createFanSpeedControl(() => this._render());
    this._holds = createHolds(() => this._render());
    this._modeTargets = createModeTargets();
    this._pickerOpen = false;
  }
  setConfig(config) {
    if (!config || !config.entity) throw new Error("Pick a climate or fan entity");
    this._config = { ...config };
    this._render();
  }
  set hass(hass) {
    this._hass = hass;
    this._render();
  }
  get _isFan() {
    return String(this._config?.entity).startsWith("fan.");
  }
  getGridOptions() {
    return this._isFan ? { columns: 6, rows: 2, min_columns: 3, min_rows: 1 } : { columns: 6, rows: 5, min_columns: 4, min_rows: 4 };
  }
  getCardSize() {
    return this._isFan ? 2 : 5;
  }
  connectedCallback() {
    loadHaElements().then(() => {
      this._ready = true;
      this._render();
    });
  }
  /** Handlers the parts call when pressed. Each routes to one action node. */
  get _handlers() {
    const recheck = () => recheckEntities(this._hass, this._view.facts);
    return {
      preview: (value, kind) => kind === "fan" ? this._fanSpeed.preview(value) : this._target.preview(value),
      commit: (value, kind) => kind === "fan" ? this._fanSpeed.commit(this._hass, this._view.levels, value) : this._target.commit(this._hass, this._view.facts, value),
      nudge: (steps) => this._target.nudge(this._hass, this._view.facts, steps),
      nudgeFan: (steps) => this._fanSpeed.nudge(this._hass, this._view.levels, steps),
      togglePicker: () => this._setPicker(!this._pickerOpen),
      closePicker: () => this._setPicker(false),
      touchPicker: () => this._armPickerClose(),
      pickLevel: (key, { close = true } = {}) => {
        const level = this._view.levels?.items.find((l) => l.key === key);
        if (level) this._holds.hold("level", key, level.run(this._hass), recheck);
        if (close) this._setPicker(false);
        else this._armPickerClose();
      },
      toggleFan: () => toggleFan(this._hass, this._view.facts),
      /* no hold: turning on resumes whatever mode the fan had */
      openRow: () => this._openRow(),
      setMode: (mode) => {
        this._holds.hold("mode", mode, setMode(this._hass, this._view.facts, mode), recheck);
        this._closeRow();
      },
      toggleOption: (key) => {
        const option = this._view.options.find((o) => o.key === key);
        if (!option || `option:${key}` in this._holds.held) return;
        this._holds.hold(`option:${key}`, !option.on, option.run(this._hass), recheck);
      }
    };
  }
  /** One-row plain fan card: swap the header for the mode row until a pick or PICKER_CLOSE_MS. Out: true when it opened. */
  _openRow() {
    if (this._view?.layout !== "fan" || this._card.clientHeight > ONE_ROW_MAX_PX) return false;
    this._body.classList.add("row-open");
    clearTimeout(this._rowTimer);
    this._rowTimer = setTimeout(() => this._closeRow(), PICKER_CLOSE_MS);
    return true;
  }
  _closeRow() {
    clearTimeout(this._rowTimer);
    this._body?.classList.remove("row-open");
  }
  _setPicker(open) {
    this._pickerOpen = open && Boolean(this._view?.fanReady);
    this._armPickerClose();
    this._render();
  }
  /** (Re)starts the auto-close timer while a picker is open. */
  _armPickerClose() {
    clearTimeout(this._pickerTimer);
    if (!this._pickerOpen) return;
    this._pickerTimer = setTimeout(() => this._setPicker(false), PICKER_CLOSE_MS);
  }
  /** Builds the card once: ha-card > glow + body > upper (dial area, fan row with its strip picker) / mode row; the slider picker lies over the two rows. */
  _build() {
    const root = this.shadowRoot || this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${STYLES}</style><ha-card><div class="body"><div class="upper"><div class="dial-area"><div class="dial"></div></div><div class="fan-row"><div class="divider"></div></div></div></div></ha-card>`;
    const h = this._handlers;
    const p = Object.fromEntries(Object.entries(PARTS).map(([name, part]) => [name, part.create(h)]));
    this._parts = p;
    this._card = root.querySelector("ha-card");
    this._dialBox = root.querySelector(".dial");
    this._fanRow = root.querySelector(".fan-row");
    this._dialBox.append(p.dial, p.readingArcs, p.centre);
    p.centre.querySelector(".faces").append(p.targetFace, p.readingsFace, p.fanFace);
    root.querySelector(".body").append(p.fanPicker);
    this._fanRow.prepend(p.fanButton);
    this._fanRow.append(p.options, p.fanStrip);
    root.querySelector(".body").append(p.modeRow);
    root.querySelector(".body").prepend(p.header);
    this._body = root.querySelector(".body");
    this._card.prepend(p.glow);
    detectGesture(this._card, (gesture) => runCardAction(this, this._config, gesture));
  }
  _render() {
    if (!this._hass || !this._config || !this._ready) return;
    if (!this._card) this._build();
    const facts = readFacts(this._hass, this._config);
    this._target.sync(facts);
    const reportedMode = pickMode(facts);
    this._modeTargets.note(reportedMode, facts.climate?.target);
    const shownTarget = () => {
      const heldMode = this._holds.held.mode;
      const guess = heldMode && heldMode !== reportedMode ? this._modeTargets.get(heldMode) : null;
      return this._target.pending ?? guess;
    };
    const build = () => buildView(this._hass, this._config, shownTarget(), this._fanSpeed.pending, this._holds.held);
    this._view = build();
    if (this._holds.sync(this._view.actual)) this._view = build();
    this._fanSpeed.sync(this._view.levels);
    const v = this._view;
    this._body.dataset.layout = v.layout;
    if (!v.facts.climate && !v.facts.fan) {
      this._body.dataset.layout = "dial";
      this._parts.centre.querySelector(".name").textContent = `Not found: ${this._config.entity}`;
      return;
    }
    for (const [name, part] of Object.entries(PARTS)) part.update(this._parts[name], v);
    this._bumpTarget(v.readout?.targetText);
    if (!v.fanReady) this._pickerOpen = false;
    const pickerOpen = this._pickerOpen;
    const sliderOpen = pickerOpen && v.picker === "slider";
    this._dialBox.dataset.face = v.face;
    this._dialBox.classList.toggle("fan-picking", sliderOpen);
    this._fanRow.classList.toggle("picker-open", sliderOpen);
    this._parts.modeRow.classList.toggle("picker-open", sliderOpen);
    this._parts.fanPicker.classList.toggle("open", sliderOpen);
    this._fanRow.classList.toggle("picking", pickerOpen && v.picker === "buttons");
    this._fanRow.hidden = !v.levels && v.options.length === 0;
    this._fanRow.classList.toggle("split", Boolean(v.levels) && v.options.length > 0);
  }
};
ClimateDialCard.prototype._bumpTarget = function bumpTarget(text) {
  if (this._lastTarget !== void 0 && text !== this._lastTarget) {
    const t = this._parts.targetFace.querySelector(".target");
    t.classList.remove("bump");
    void t.offsetWidth;
    t.classList.add("bump");
    clearTimeout(this._bumpTimer);
    this._bumpTimer = setTimeout(() => t.classList.remove("bump"), BUMP_MS);
  }
  this._lastTarget = text;
};
if (!customElements.get("climate-dial-card-editor")) customElements.define("climate-dial-card-editor", ClimateDialCardEditor);
if (!customElements.get("climate-dial-card")) customElements.define("climate-dial-card", ClimateDialCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "climate-dial-card")) {
  window.customCards.push({ type: "climate-dial-card", name: "Climate Dial Card", description: "Thermostat dial with fan speed, swing and presets in one compact card.", preview: true });
}
console.info(`%c CLIMATE-DIAL-CARD %c ${VERSION} `, "background:#ffb300;color:#000", "");
