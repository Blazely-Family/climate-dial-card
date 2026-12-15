var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/nodes/read-climate.js
var num = (v) => v === null || v === void 0 || v === "" || Number.isNaN(Number(v)) ? null : Number(v);
var list = (v) => Array.isArray(v) ? v : [];
function readClimate(hass, config) {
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
  if (!config.fan_entity) return null;
  const st = hass.states[config.fan_entity];
  if (!st) return null;
  const a = st.attributes;
  const features = Number(a.supported_features) || 0;
  const stepPct = Number(a.percentage_step) || 0;
  return {
    id: config.fan_entity,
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
function readTemperature(hass, config) {
  if (!config.temperature_entity) return null;
  const st = hass.states[config.temperature_entity];
  const value = st ? Number(st.state) : NaN;
  return Number.isNaN(value) ? null : value;
}

// src/nodes/modes/climate-modes.js
var climate_modes_exports = {};
__export(climate_modes_exports, {
  detect: () => detect
});

// node_modules/@mdi/js/mdi.js
var mdiAccountArrowRight = "M18 16H14V18H18V20L21 17L18 14V16M11 4C8.8 4 7 5.8 7 8S8.8 12 11 12 15 10.2 15 8 13.2 4 11 4M11 14C6.6 14 3 15.8 3 18V20H12.5C12.2 19.2 12 18.4 12 17.5C12 16.3 12.3 15.2 12.9 14.1C12.3 14.1 11.7 14 11 14";
var mdiArrowOscillating = "M6 14H9L5 18L1 14H4C4 11.3 5.7 6.6 11 6.1V8.1C7.6 8.6 6 11.9 6 14M20 14C20 11.3 18.3 6.6 13 6.1V8.1C16.4 8.7 18 11.9 18 14H15L19 18L23 14H20Z";
var mdiClose = "M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z";
var mdiFan = "M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12.5,2C17,2 17.11,5.57 14.75,6.75C13.76,7.24 13.32,8.29 13.13,9.22C13.61,9.42 14.03,9.73 14.35,10.13C18.05,8.13 22.03,8.92 22.03,12.5C22.03,17 18.46,17.1 17.28,14.73C16.78,13.74 15.72,13.3 14.79,13.11C14.59,13.59 14.28,14 13.88,14.34C15.87,18.03 15.08,22 11.5,22C7,22 6.91,18.42 9.27,17.24C10.25,16.75 10.69,15.71 10.89,14.79C10.4,14.59 9.97,14.27 9.65,13.87C5.96,15.85 2,15.07 2,11.5C2,7 5.56,6.89 6.74,9.26C7.24,10.25 8.29,10.68 9.22,10.87C9.41,10.39 9.73,9.97 10.14,9.65C8.15,5.96 8.94,2 12.5,2Z";
var mdiFire = "M17.66 11.2C17.43 10.9 17.15 10.64 16.89 10.38C16.22 9.78 15.46 9.35 14.82 8.72C13.33 7.26 13 4.85 13.95 3C13 3.23 12.17 3.75 11.46 4.32C8.87 6.4 7.85 10.07 9.07 13.22C9.11 13.32 9.15 13.42 9.15 13.55C9.15 13.77 9 13.97 8.8 14.05C8.57 14.15 8.33 14.09 8.14 13.93C8.08 13.88 8.04 13.83 8 13.76C6.87 12.33 6.69 10.28 7.45 8.64C5.78 10 4.87 12.3 5 14.47C5.06 14.97 5.12 15.47 5.29 15.97C5.43 16.57 5.7 17.17 6 17.7C7.08 19.43 8.95 20.67 10.96 20.92C13.1 21.19 15.39 20.8 17.03 19.32C18.86 17.66 19.5 15 18.56 12.72L18.43 12.46C18.22 12 17.66 11.2 17.66 11.2M14.5 17.5C14.22 17.74 13.76 18 13.4 18.1C12.28 18.5 11.16 17.94 10.5 17.28C11.69 17 12.4 16.12 12.61 15.23C12.78 14.43 12.46 13.77 12.33 13C12.21 12.26 12.23 11.63 12.5 10.94C12.69 11.32 12.89 11.7 13.13 12C13.9 13 15.11 13.44 15.37 14.8C15.41 14.94 15.43 15.08 15.43 15.23C15.46 16.05 15.1 16.95 14.5 17.5H14.5Z";
var mdiHome = "M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z";
var mdiLeaf = "M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,13.5C2,15.5 3.75,17.25 3.75,17.25C7,8 17,8 17,8Z";
var mdiMinus = "M19,13H5V11H19V13Z";
var mdiPlus = "M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z";
var mdiPower = "M16.56,5.44L15.11,6.89C16.84,7.94 18,9.83 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12C6,9.83 7.16,7.94 8.88,6.88L7.44,5.44C5.36,6.88 4,9.28 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,9.28 18.64,6.88 16.56,5.44M13,3H11V13H13";
var mdiPowerSleep = "M18.73,18C15.4,21.69 9.71,22 6,18.64C2.33,15.31 2.04,9.62 5.37,5.93C6.9,4.25 9,3.2 11.27,3C7.96,6.7 8.27,12.39 12,15.71C13.63,17.19 15.78,18 18,18C18.25,18 18.5,18 18.73,18Z";
var mdiRadiator = "M7.95,3L6.53,5.19L7.95,7.4H7.94L5.95,10.5L4.22,9.6L5.64,7.39L4.22,5.19L6.22,2.09L7.95,3M13.95,2.89L12.53,5.1L13.95,7.3L13.94,7.31L11.95,10.4L10.22,9.5L11.64,7.3L10.22,5.1L12.22,2L13.95,2.89M20,2.89L18.56,5.1L20,7.3V7.31L18,10.4L16.25,9.5L17.67,7.3L16.25,5.1L18.25,2L20,2.89M2,22V14A2,2 0 0,1 4,12H20A2,2 0 0,1 22,14V22H20V20H4V22H2M6,14A1,1 0 0,0 5,15V17A1,1 0 0,0 6,18A1,1 0 0,0 7,17V15A1,1 0 0,0 6,14M10,14A1,1 0 0,0 9,15V17A1,1 0 0,0 10,18A1,1 0 0,0 11,17V15A1,1 0 0,0 10,14M14,14A1,1 0 0,0 13,15V17A1,1 0 0,0 14,18A1,1 0 0,0 15,17V15A1,1 0 0,0 14,14M18,14A1,1 0 0,0 17,15V17A1,1 0 0,0 18,18A1,1 0 0,0 19,17V15A1,1 0 0,0 18,14Z";
var mdiRocketLaunch = "M13.13 22.19L11.5 18.36C13.07 17.78 14.54 17 15.9 16.09L13.13 22.19M5.64 12.5L1.81 10.87L7.91 8.1C7 9.46 6.22 10.93 5.64 12.5M21.61 2.39C21.61 2.39 16.66 .269 11 5.93C8.81 8.12 7.5 10.53 6.65 12.64C6.37 13.39 6.56 14.21 7.11 14.77L9.24 16.89C9.79 17.45 10.61 17.63 11.36 17.35C13.5 16.53 15.88 15.19 18.07 13C23.73 7.34 21.61 2.39 21.61 2.39M14.54 9.46C13.76 8.68 13.76 7.41 14.54 6.63S16.59 5.85 17.37 6.63C18.14 7.41 18.15 8.68 17.37 9.46C16.59 10.24 15.32 10.24 14.54 9.46M8.88 16.53L7.47 15.12L8.88 16.53M6.24 22L9.88 18.36C9.54 18.27 9.21 18.12 8.91 17.91L4.83 22H6.24M2 22H3.41L8.18 17.24L6.76 15.83L2 20.59V22M2 19.17L6.09 15.09C5.88 14.79 5.73 14.47 5.64 14.12L2 17.76V19.17Z";
var mdiSnowflake = "M20.79,13.95L18.46,14.57L16.46,13.44V10.56L18.46,9.43L20.79,10.05L21.31,8.12L19.54,7.65L20,5.88L18.07,5.36L17.45,7.69L15.45,8.82L13,7.38V5.12L14.71,3.41L13.29,2L12,3.29L10.71,2L9.29,3.41L11,5.12V7.38L8.5,8.82L6.5,7.69L5.92,5.36L4,5.88L4.47,7.65L2.7,8.12L3.22,10.05L5.55,9.43L7.55,10.56V13.45L5.55,14.58L3.22,13.96L2.7,15.89L4.47,16.36L4,18.12L5.93,18.64L6.55,16.31L8.55,15.18L11,16.62V18.88L9.29,20.59L10.71,22L12,20.71L13.29,22L14.7,20.59L13,18.88V16.62L15.5,15.17L17.5,16.3L18.12,18.63L20,18.12L19.53,16.35L21.3,15.88L20.79,13.95M9.5,10.56L12,9.11L14.5,10.56V13.44L12,14.89L9.5,13.44V10.56Z";
var mdiSofa = "M12.5 7C12.5 5.89 13.39 5 14.5 5H18C19.1 5 20 5.9 20 7V9.16C18.84 9.57 18 10.67 18 11.97V14H12.5V7M6 11.96V14H11.5V7C11.5 5.89 10.61 5 9.5 5H6C4.9 5 4 5.9 4 7V9.15C5.16 9.56 6 10.67 6 11.96M20.66 10.03C19.68 10.19 19 11.12 19 12.12V15H5V12C5 10.9 4.11 10 3 10S1 10.9 1 12V17C1 18.1 1.9 19 3 19V21H5V19H19V21H21V19C22.1 19 23 18.1 23 17V12C23 10.79 21.91 9.82 20.66 10.03Z";
var mdiSunSnowflakeVariant = "M12.92 1.58L11.18 2.58L12.39 4.67L11.8 6.85L9 7.6L7.38 6L7.42 3.59L5.43 3.59L5.43 5.42L3.59 5.42L3.6 7.42L6 7.42L7.65 9.03L6.9 11.82L4.68 12.4L2.59 11.2L1.59 12.93L3.17 13.84L2.26 15.42L4 16.42L5.19 14.33L7.42 13.75L7.92 14.26L9.32 12.86L8.78 12.32L9.53 9.54L12.32 8.78L12.85 9.32L14.26 7.91L13.73 7.37L14.32 5.19L16.41 4L15.41 2.25L13.83 3.16L12.92 1.58M20.72 4L4 20.72L5.27 22L10.16 17.11C10.63 17.43 11.15 17.68 11.71 17.83C14.38 18.55 17.12 16.96 17.83 14.29C18.22 12.86 17.93 11.36 17.11 10.16L22 5.27L20.72 4M18.74 9C19.18 9.63 19.53 10.38 19.75 11.19C19.97 12 20.03 12.81 19.96 13.61L22.65 10.41L18.74 9M19.32 15.95C19 16.67 18.5 17.35 17.93 17.94C17.34 18.53 16.66 19 15.96 19.34L20.05 20.06L19.32 15.95M9 18.71L10.41 22.66L13.59 19.95C12.81 20 12 19.97 11.19 19.76C10.36 19.54 9.62 19.17 9 18.71Z";
var mdiSwapHorizontal = "M21,9L17,5V8H10V10H17V13M7,11L3,15L7,19V16H14V14H7V11Z";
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
  swing: mdiArrowOscillating,
  reverse: mdiSwapHorizontal,
  close: mdiClose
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

// src/nodes/levels/climate-fan-modes.js
var climate_fan_modes_exports = {};
__export(climate_fan_modes_exports, {
  detect: () => detect3
});

// src/nodes/call-service.js
function callService(hass, service, entityId, data = {}) {
  const [domain, name] = service.split(".");
  return Promise.resolve(hass.callService(domain, name, { entity_id: entityId, ...data })).catch((err) => console.warn(`climate-dial-card: ${service} failed`, err));
}

// src/nodes/levels/climate-fan-modes.js
var isAuto = (mode) => String(mode).toLowerCase() === "auto";
function detect3(facts) {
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
  detect: () => detect4
});
var MAX_STEPS = 10;
function speedPercents(fan) {
  if (fan.steps > 0 && fan.steps <= MAX_STEPS) {
    return Array.from({ length: fan.steps }, (_, i) => Math.round((i + 1) * fan.stepPct));
  }
  return [25, 50, 75, 100];
}
function detect4(facts) {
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

// src/nodes/options/fan-swing.js
var fan_swing_exports = {};
__export(fan_swing_exports, {
  detect: () => detect5
});
function detect5(facts) {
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
  detect: () => detect6
});
var PREFERRED = ["on", "both", "vertical"];
function detect6(facts) {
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
  detect: () => detect7
});
function detect7(facts) {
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
  detect: () => detect8
});
var NOT_OPTIONS = ["auto", "low", "medium", "high", "on", "off", "smart"];
function detect8(facts) {
  const fan = facts.fan;
  if (!fan || !fan.canPreset) return [];
  return fan.presets.filter((p) => !NOT_OPTIONS.includes(String(p).toLowerCase())).map((preset) => {
    const on = fan.on && fan.preset === preset;
    const backTo = fan.percentage || fan.stepPct || 50;
    return {
      key: `fan_preset:${preset}`,
      label: presetName(preset),
      path: PRESET_ICONS[String(preset).toLowerCase()],
      on,
      run: (hass) => on ? callService(hass, "fan.set_percentage", fan.id, { percentage: backTo }) : callService(hass, "fan.set_preset_mode", fan.id, { preset_mode: preset })
    };
  });
}

// src/nodes/options/climate-presets.js
var climate_presets_exports = {};
__export(climate_presets_exports, {
  detect: () => detect9
});
function detect9(facts) {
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

// src/nodes/pick-mode.js
function pickMode(facts) {
  const c = facts.climate;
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
function pickTone(mode) {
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
  const options = keep(found.options, config.options, (o) => o.key);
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
function pickFace(mode, facts) {
  const c = facts.climate;
  if (!c || !TARGET_MODES.includes(mode)) return "readings";
  if (c.target == null && c.low == null) return "readings";
  return "controls";
}

// src/nodes/pick-shortcuts.js
var NAMED = [["Low", ["low"]], ["Med", ["medium", "mid"]], ["High", ["high"]]];
var SPOTS = [["Low", 0.2], ["Med", 0.5], ["High", 0.9]];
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
  if (named.every(Boolean)) return named;
  const seen = /* @__PURE__ */ new Set();
  return SPOTS.map(([name, at]) => {
    const i = Math.min(speeds.length - 1, Math.max(0, Math.round(speeds.length * at) - 1));
    return { name, key: speeds[i].key };
  }).filter((s) => !seen.has(s.key) && seen.add(s.key));
}

// src/nodes/pipeline.js
var MAX_STRIP_SPEEDS = 5;
var READERS = { climate: readClimate, fan: readFan, power: readPower, humidity: readHumidity, temperature: readTemperature };
var MODE_SOURCES = [climate_modes_exports, fan_only_mode_exports];
var LEVEL_SOURCES = [climate_fan_modes_exports, fan_speeds_exports];
var OPTION_SOURCES = [fan_swing_exports, climate_swing_exports, fan_direction_exports, fan_presets_exports, climate_presets_exports];
function readFacts(hass, config) {
  const facts = {};
  for (const [key, read] of Object.entries(READERS)) facts[key] = read(hass, config);
  return facts;
}
function findOffers(facts) {
  const modes = MODE_SOURCES.flatMap((s) => s.detect(facts));
  let levels = null;
  for (const s of LEVEL_SOURCES) {
    levels = s.detect(facts);
    if (levels) break;
  }
  const seen = /* @__PURE__ */ new Set();
  const options = OPTION_SOURCES.flatMap((s) => s.detect(facts)).filter((o) => !seen.has(o.key) && seen.add(o.key));
  return { modes, levels, options };
}
function buildView(hass, config, pending) {
  const facts = readFacts(hass, config);
  const found = findOffers(facts);
  const mode = pickMode(facts);
  const items = pickItems(found, config);
  const c = facts.climate;
  const running = Boolean(mode && mode !== "off");
  const readout = pickReadout(facts, mode, config, pending);
  const fanOn = facts.fan ? facts.fan.on : running;
  return {
    facts,
    found,
    mode,
    running,
    tone: pickTone(running ? mode : "off"),
    modes: items.modes,
    options: items.options,
    levels: items.levels,
    shortcuts: pickShortcuts(items.levels, config),
    picker: items.levels ? items.levels.items.filter((l) => !l.auto).length > MAX_STRIP_SPEEDS ? "slider" : "strip" : null,
    face: pickFace(mode, facts),
    fanOn,
    levelDisplay: config.level_display || "bars",
    glow: config.glow,
    readout,
    dial: c ? {
      min: c.min,
      max: c.max,
      step: c.step,
      value: readout?.target ?? void 0,
      current: facts.temperature ?? c.current,
      mode: mode === "cool" ? "end" : "start",
      inactive: !running,
      disabled: !c.available
    } : { disabled: true }
  };
}

// src/nodes/styles.js
var STYLES = `
  :host {
    --cdc-option-color: var(--state-active-color, var(--amber-color, #ffc107));
    --cdc-row-height: var(--feature-height, 42px);
    --cdc-radius: var(--feature-border-radius, 12px);
    --cdc-pad: 4px;
    display: block;
    height: 100%;
  }
  ha-card { height: 100%; box-sizing: border-box; overflow: hidden; position: relative; }
  .body { position: relative; height: 100%; box-sizing: border-box; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
  .glow { position: absolute; inset: 0; border-radius: inherit; pointer-events: none; opacity: 0; transition: opacity .4s; box-shadow: inset 0 0 32px -8px var(--cdc-glow); }
  .glow.on { opacity: .8; }

  .dial-area { flex: 1; min-height: 0; container-type: size; display: flex; justify-content: center; align-items: center; }
  .dial { position: relative; width: min(100cqw, 100cqh); aspect-ratio: 1; container-type: inline-size; }
  .dial-slider { position: absolute; inset: 0; width: 100%; height: 100%; }

  .centre { position: absolute; left: 8%; right: 8%; top: 18%; display: flex; flex-direction: column; align-items: center; text-align: center; pointer-events: none; color: var(--primary-text-color); }
  .centre .name { max-width: 84%; font-size: 6.5cqw; line-height: 1.3; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .centre .word { font-size: 5.5cqw; line-height: 1.3; color: var(--secondary-text-color); }
  .target-row { display: flex; align-items: center; justify-content: center; gap: 2cqw; margin: 1cqw 0; }
  .target-row .step { pointer-events: auto; width: clamp(28px, 17cqw, 36px); height: clamp(28px, 17cqw, 36px); flex: none; --control-button-border-radius: 10px; --control-button-padding: 0; --mdc-icon-size: clamp(16px, 9cqw, 20px); }
  .target-slot { min-width: 30cqw; }
  .centre .target { font-size: 17cqw; line-height: 1.1; font-weight: 400; white-space: nowrap; }
  .centre .target .unit { font-size: 6cqw; vertical-align: top; margin-left: .5cqw; }
  .centre .line { display: flex; gap: 3cqw; font-size: 5.5cqw; line-height: 1.4; color: var(--secondary-text-color); --mdc-icon-size: 6cqw; }
  .centre .line > span { display: inline-flex; align-items: center; gap: .5cqw; }
  .centre .line [hidden] { display: none; }

  .chip { height: clamp(24px, 14cqw, 32px); width: auto; min-width: 34cqw; --control-button-padding: 0 10px; --control-button-border-radius: 10px;
          --control-button-background-color: var(--cdc-option-color); --control-button-background-opacity: .18; --control-button-icon-color: var(--cdc-option-color); --mdc-icon-size: 18px; }
  .chip[hidden], .chip.strip-hidden { display: none; }
  .chip .auto { font-size: 11px; font-weight: 500; margin-inline-end: 4px; }
  .chip .auto[hidden] { display: none; }
  .chip.is-auto .bars { opacity: .5; }
  .chip.is-off { --control-button-background-color: var(--disabled-color); --control-button-icon-color: var(--secondary-text-color); }
  .chip .name { display: none; font-size: 12px; }
  .chip.show-names .name { display: inline; }
  .chip.show-names .bars { display: none; }

  /* The dial's open bottom: the fan chip, or the speed strip while it is open. */
  .bottom { position: absolute; left: 0; right: 0; bottom: 2%; height: min(var(--cdc-row-height), 20cqw); display: flex; align-items: center; justify-content: center; }
  .bottom .strip { position: absolute; inset: 0; height: 100%; background: var(--ha-card-background, var(--card-background-color, #1c1c1c)); border-radius: var(--cdc-radius); }
  .bottom [hidden] { display: none; }

  /* Faces: "controls" (dial, \u2212 target +) and "readings" (room temperature + humidity, big).
     Both stay in the page; switching cross-fades and scales so the change reads as one motion. */
  .dial-slider, .centre { transition: opacity .3s ease, transform .45s cubic-bezier(.2, .8, .2, 1); }
  .dial.face-readings .dial-slider { opacity: 0; transform: scale(.86); pointer-events: none; }
  .dial.face-readings .centre { opacity: 0; transform: scale(.92); }
  .dial.face-readings .centre * { pointer-events: none !important; }
  .readings { position: absolute; inset: 6% 6% 24% 6%; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
              pointer-events: none; opacity: 0; transform: scale(1.08); transition: opacity .3s ease .05s, transform .45s cubic-bezier(.2, .8, .2, 1); }
  .dial.face-readings .readings { opacity: 1; transform: none; }
  .readings .name { font-size: 6.5cqw; line-height: 1.3; font-weight: 500; color: var(--primary-text-color); }
  .readings .word { font-size: 5.5cqw; line-height: 1.3; color: var(--secondary-text-color); transition: color .3s; }
  .readings .big { font-size: 25cqw; line-height: 1.05; font-weight: 400; color: var(--primary-text-color); margin-top: 2cqw; }
  .readings .big .unit { font-size: 9cqw; vertical-align: top; }
  .readings .hum { display: inline-flex; align-items: center; gap: 1cqw; font-size: 9cqw; color: var(--secondary-text-color); --mdc-icon-size: 8cqw; }
  .readings [hidden] { display: none; }
  .centre .word { transition: color .3s; }
  .chip { transition: opacity .25s, transform .3s cubic-bezier(.2, .8, .2, 1); }

  /* The target number gives a small nudge when it changes. */
  @keyframes cdc-bump { from { transform: translateY(-4%); opacity: .55; } to { transform: none; opacity: 1; } }
  .centre .target.bump { animation: cdc-bump .25s ease-out; }

  /* Fan picker (many speeds): slides up over the dial. */
  .dial-area { position: relative; }
  .fan-picker { position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; justify-content: center; gap: 8px;
                background: var(--ha-card-background, var(--card-background-color, #1c1c1c)); border-radius: var(--cdc-radius);
                opacity: 0; visibility: hidden; transform: translateY(10%); transition: opacity .25s ease, transform .35s cubic-bezier(.2, .8, .2, 1), visibility 0s linear .35s; }
  .fan-picker.open { opacity: 1; visibility: visible; transform: none; transition: opacity .25s ease, transform .35s cubic-bezier(.2, .8, .2, 1), visibility 0s; }
  .dial.picker-open { opacity: 0; transform: scale(.96); }
  .dial { transition: opacity .25s ease, transform .35s cubic-bezier(.2, .8, .2, 1); }
  .fan-picker .head { position: relative; display: flex; align-items: center; justify-content: center; min-height: 32px; }
  .fan-picker .title { font-size: 14px; font-weight: 500; color: var(--primary-text-color); }
  .fan-picker .close { position: absolute; right: 0; width: 32px; height: 32px; --control-button-background-opacity: 0; --control-button-padding: 0; --mdc-icon-size: 20px; }
  .fan-picker .status { display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 15px; color: var(--primary-text-color); --mdc-icon-size: 20px; }
  .fan-picker .status ha-svg-icon { color: var(--secondary-text-color); }
  .fan-picker .speed { --control-slider-thickness: var(--cdc-row-height); --control-slider-border-radius: var(--cdc-radius); --control-slider-color: var(--cdc-option-color); }
  .fan-picker .ticks { position: relative; height: 6px; margin: 4px 10px 0; }
  .fan-picker .ticks span { position: absolute; top: 0; width: 3px; height: 6px; border-radius: 2px; transform: translateX(-50%); background: var(--secondary-text-color); opacity: .6; }

  @media (prefers-reduced-motion: reduce) {
    *, *::before { transition: none !important; animation: none !important; }
  }

  .mode-row { flex: none; display: flex; gap: 8px; height: var(--cdc-row-height); }
  .mode-row > * { min-width: 0; }
  .mode-row [hidden] { display: none; }

  ha-control-select { --control-select-thickness: var(--cdc-row-height); --control-select-border-radius: var(--cdc-radius); --control-select-padding: var(--cdc-pad); }

  /* A joined set of buttons drawn like HA's select control: one rounded track, buttons inside. */
  .joined { position: relative; display: flex; gap: var(--cdc-pad); padding: var(--cdc-pad); box-sizing: border-box; height: var(--cdc-row-height); border-radius: var(--cdc-radius); }
  .joined::before { content: ""; position: absolute; inset: 0; border-radius: inherit; background: var(--control-select-background, var(--disabled-color)); opacity: var(--control-select-background-opacity, .2); pointer-events: none; }
  .joined ha-control-button { flex: 1; width: auto; height: 100%; min-width: 0; --control-button-background-opacity: 0; --control-button-border-radius: calc(var(--cdc-radius) - var(--cdc-pad)); --control-button-padding: 0; }
  .joined ha-control-button.on { --control-button-background-color: var(--cdc-option-color); --control-button-background-opacity: 1; --control-button-icon-color: var(--white-color, #fff); }
  .joined .text { font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;

// src/nodes/load-ha-elements.js
var NEEDED = [
  "ha-control-circular-slider",
  "ha-control-select",
  "ha-control-slider",
  "ha-control-button",
  "ha-control-button-group",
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

// src/nodes/act-mode.js
async function powerOn(hass, facts) {
  if (facts.power && !facts.power.on) await callService(hass, "switch.turn_on", facts.power.id);
}
async function setMode(hass, facts, mode) {
  const c = facts.climate;
  if (!c) return;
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
var SEND_AFTER_MS = 700;
var FORGET_AFTER_MS = 5e3;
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
    }, FORGET_AFTER_MS);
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
      sendTimer = setTimeout(() => sendNow(hass, facts), SEND_AFTER_MS);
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
function create(handlers) {
  const el = document.createElement("ha-control-circular-slider");
  el.className = "dial-slider";
  el.dataset.control = "dial";
  el.setAttribute("prevent-interaction-on-scroll", "");
  el.addEventListener("value-changing", (e) => {
    e.stopPropagation();
    if (e.detail?.value != null) handlers.preview(e.detail.value);
  });
  el.addEventListener("value-changed", (e) => {
    e.stopPropagation();
    if (e.detail?.value != null) handlers.commit(e.detail.value);
  });
  return el;
}
function update(el, view) {
  const d = view.dial;
  el.min = d.min;
  el.max = d.max;
  el.step = d.step;
  el.value = d.value;
  el.current = d.current ?? void 0;
  el.mode = d.mode;
  el.inactive = d.inactive;
  el.disabled = d.disabled;
  el.label = view.readout?.name;
  el.style.setProperty("--control-circular-slider-color", view.tone);
}

// src/nodes/render/render-centre.js
var icon = (path) => {
  const i = document.createElement("ha-svg-icon");
  i.path = path;
  return i;
};
function create2() {
  const el = document.createElement("div");
  el.className = "centre";
  el.innerHTML = `<div class="name"></div><div class="word"></div><div class="target"><span class="value"></span><span class="unit"></span></div><div class="line"><span class="temp"></span><span class="hum"></span></div>`;
  el.querySelector(".temp").append(icon(ICONS.thermometer), document.createElement("span"));
  el.querySelector(".hum").append(icon(ICONS.water), document.createElement("span"));
  return el;
}
function update2(el, view) {
  const r2 = view.readout;
  if (!r2) return;
  el.querySelector(".name").textContent = r2.name;
  const word = el.querySelector(".word");
  word.textContent = r2.word;
  word.style.color = view.running ? view.tone : "";
  el.querySelector(".target .value").textContent = r2.targetText;
  el.querySelector(".target .unit").textContent = r2.unit;
  const temp = el.querySelector(".temp");
  temp.hidden = r2.current == null;
  temp.lastChild.textContent = r2.current == null ? "" : `${r2.current}\xB0`;
  const hum = el.querySelector(".hum");
  hum.hidden = r2.humidity == null;
  hum.lastChild.textContent = r2.humidity == null ? "" : `${Math.round(r2.humidity)}%`;
}

// src/nodes/bars-path.js
var LEFT = 3;
var WIDTH = 18;
var BASE = 21;
var MIN_H = 5;
var MAX_H = 18;
var LINE = 1.4;
var r = (v) => Math.round(v * 100) / 100;
var rect = (x, y, w, h) => `M${r(x)} ${r(y)}h${r(w)}v${r(h)}h${r(-w)}Z`;
var hole = (x, y, w, h) => `M${r(x)} ${r(y)}v${r(h)}h${r(w)}v${r(-h)}Z`;
function barsPath(lit, count) {
  const n = Math.max(1, count);
  const gap = n > 6 ? 1 : 2;
  const w = (WIDTH - gap * (n - 1)) / n;
  let d = "";
  for (let i = 0; i < n; i++) {
    const h = n === 1 ? MAX_H : MIN_H + i * (MAX_H - MIN_H) / (n - 1);
    const x = LEFT + i * (w + gap);
    const y = BASE - h;
    if (i < lit) d += rect(x, y, w, h);
    else if (w >= 3.5) d += rect(x, y, w, h) + hole(x + LINE, y + LINE, w - 2 * LINE, h - 2 * LINE);
    else d += rect(x, BASE - 2, w, 2);
  }
  return d;
}

// src/nodes/render/render-chip.js
function create3(handlers) {
  const el = document.createElement("ha-control-button");
  el.className = "chip";
  el.dataset.control = "chip";
  el.innerHTML = `<span class="auto">A</span><span class="name"></span>`;
  const bars = document.createElement("ha-svg-icon");
  bars.className = "bars";
  el.append(bars);
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    handlers.toggleStrip();
  });
  return el;
}
function update3(el, view) {
  const lv = view.levels;
  el.hidden = !lv || view.mode === "off";
  if (el.hidden) return;
  const speeds = lv.items.filter((l) => !l.auto);
  const cur = lv.currentItem;
  const auto = Boolean(cur && cur.auto);
  const lit = auto ? speeds.length : cur ? speeds.indexOf(cur) + 1 : 0;
  el.classList.toggle("is-auto", auto);
  el.classList.toggle("is-off", !view.fanOn || !cur);
  el.classList.toggle("show-names", view.levelDisplay === "names");
  el.querySelector(".auto").hidden = !auto || view.levelDisplay === "names";
  el.querySelector(".name").textContent = cur ? cur.name : "Off";
  el.querySelector(".bars").path = barsPath(lit, Math.max(1, speeds.length));
  el.label = cur ? `Fan ${cur.name}` : "Fan off";
}

// src/nodes/render/render-stepper.js
function button(path, label, onPress) {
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
  el.className = "target-row";
  const slot = document.createElement("div");
  slot.className = "target-slot";
  el.append(button(ICONS.minus, "Lower target", () => handlers.nudge(-1)), slot, button(ICONS.plus, "Raise target", () => handlers.nudge(1)));
  return el;
}
function update4(el, view) {
  for (const b of el.querySelectorAll("ha-control-button")) b.disabled = view.dial.disabled;
}

// src/nodes/render/render-strip.js
var MAX_BAR_CELLS = 5;
function create5(handlers) {
  const el = document.createElement("ha-control-select");
  el.className = "strip";
  el.dataset.control = "strip";
  el.addEventListener("value-changed", (e) => {
    e.stopPropagation();
    handlers.pickLevel(e.detail.value);
  });
  return el;
}
function update5(el, view) {
  const lv = view.levels;
  if (!lv) return;
  const speeds = lv.items.filter((l) => !l.auto);
  const names = view.levelDisplay === "names" || speeds.length > MAX_BAR_CELLS;
  el.options = lv.items.map((l) => {
    if (l.auto) return { value: l.key, label: view.levelDisplay === "names" ? l.name : "A", ariaLabel: l.name };
    if (names) return { value: l.key, label: l.name };
    return { value: l.key, path: barsPath(speeds.indexOf(l) + 1, speeds.length), ariaLabel: l.name };
  });
  el.value = view.fanOn ? lv.current ?? void 0 : void 0;
  el.style.setProperty("--control-select-color", "var(--cdc-option-color)");
}

// src/nodes/render/render-mode-row.js
function create6(handlers) {
  const el = document.createElement("div");
  el.className = "mode-row";
  const modes = document.createElement("ha-control-select");
  modes.className = "modes";
  modes.dataset.control = "modes";
  modes.setAttribute("hide-option-label", "");
  modes.addEventListener("value-changed", (e) => {
    e.stopPropagation();
    handlers.setMode(e.detail.value);
  });
  const options = document.createElement("div");
  options.className = "joined options";
  options.dataset.control = "options";
  options.addEventListener("click", (e) => {
    const b = e.target.closest("ha-control-button");
    if (!b) return;
    e.stopPropagation();
    handlers.toggleOption(b.dataset.key);
  });
  el.append(modes, options);
  return el;
}
function optionButton(option) {
  const b = document.createElement("ha-control-button");
  b.dataset.key = option.key;
  b.dataset.control = "option";
  b.label = option.label;
  b.title = option.label;
  if (option.path) {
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
function update6(el, view) {
  const modes = el.querySelector(".modes");
  modes.options = view.modes.map((m) => ({ value: m.value, label: m.label, path: m.path }));
  modes.value = view.mode ?? void 0;
  modes.disabled = view.dial.disabled;
  modes.style.setProperty("--control-select-color", view.tone);
  modes.style.flex = String(Math.max(1, view.modes.length));
  modes.hidden = view.modes.length === 0;
  const options = el.querySelector(".options");
  const keys = view.options.map((o) => o.key).join("|");
  if (options.dataset.keys !== keys) {
    options.replaceChildren(...view.options.map(optionButton));
    options.dataset.keys = keys;
  }
  for (const b of options.children) {
    const opt = view.options.find((o) => o.key === b.dataset.key);
    b.classList.toggle("on", Boolean(opt && opt.on));
    b.disabled = view.dial.disabled;
  }
  options.style.flex = String(Math.max(1, view.options.length));
  options.hidden = view.options.length === 0;
}

// src/nodes/render/render-glow.js
function create7() {
  const el = document.createElement("div");
  el.className = "glow";
  return el;
}
function update7(el, view) {
  el.classList.toggle("on", Boolean(view.running) && view.glow !== false);
  el.style.setProperty("--cdc-glow", view.tone);
}

// src/nodes/render/render-readings.js
function create8() {
  const el = document.createElement("div");
  el.className = "readings";
  el.innerHTML = `<div class="name"></div><div class="word"></div><div class="big"><span class="value"></span><span class="unit">\xB0</span></div><div class="hum"><span></span></div>`;
  const drop = document.createElement("ha-svg-icon");
  drop.path = ICONS.water;
  el.querySelector(".hum").prepend(drop);
  return el;
}
function update8(el, view) {
  const r2 = view.readout;
  if (!r2) return;
  el.querySelector(".name").textContent = r2.name;
  const word = el.querySelector(".word");
  word.textContent = r2.word;
  word.style.color = view.running ? view.tone : "";
  el.querySelector(".big").hidden = r2.current == null;
  el.querySelector(".big .value").textContent = r2.current == null ? "" : String(r2.current);
  const hum = el.querySelector(".hum");
  hum.hidden = r2.humidity == null;
  hum.lastChild.textContent = r2.humidity == null ? "" : `${Math.round(r2.humidity)}%`;
}

// src/nodes/render/render-fan-picker.js
var speedsOf = (view) => view.levels.items.filter((l) => !l.auto);
var isNumber = (s) => /^\d+$/.test(String(s));
function statusText(view, previewIndex) {
  const speeds = speedsOf(view);
  const cur = previewIndex != null ? speeds[previewIndex - 1] : view.levels.currentItem;
  if (!view.fanOn || !cur) return "Off";
  if (cur.auto) return "Auto";
  const i = speeds.indexOf(cur) + 1;
  return isNumber(cur.name) ? `Speed ${i} of ${speeds.length}` : cur.name;
}
function create9(handlers) {
  const el = document.createElement("div");
  el.className = "fan-picker";
  el.dataset.control = "fan-picker";
  el.innerHTML = `<div class="head"><span class="title"></span></div><div class="status"><span></span></div><div class="slider-wrap"><div class="ticks"></div></div>`;
  const fan = document.createElement("ha-svg-icon");
  fan.path = MODE_ICONS.fan_only;
  el.querySelector(".status").prepend(fan);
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
  el.querySelector(".head").append(close);
  const slider = document.createElement("ha-control-slider");
  slider.className = "speed";
  slider.min = 1;
  slider.step = 1;
  slider.setAttribute("tooltip-mode", "never");
  slider.addEventListener("slider-moved", (e) => {
    e.stopPropagation();
    handlers.touchPicker();
    el._preview = e.detail?.value ?? null;
    el.querySelector(".status span").textContent = statusText(el._view, el._preview);
  });
  slider.addEventListener("value-changed", (e) => {
    e.stopPropagation();
    el._preview = null;
    const level = speedsOf(el._view)[e.detail.value - 1];
    if (level) handlers.pickLevel(level.key, { close: false });
  });
  el.querySelector(".slider-wrap").prepend(slider);
  const select = document.createElement("ha-control-select");
  select.className = "shortcuts";
  select.addEventListener("value-changed", (e) => {
    e.stopPropagation();
    handlers.pickLevel(e.detail.value, { close: true });
  });
  el.append(select);
  return el;
}
function update9(el, view) {
  el._view = view;
  if (!view.levels) return;
  const speeds = speedsOf(view);
  el.querySelector(".title").textContent = view.readout?.name || "";
  if (el._preview == null) el.querySelector(".status span").textContent = statusText(view, null);
  const slider = el.querySelector(".speed");
  slider.max = Math.max(2, speeds.length);
  const cur = view.levels.currentItem;
  slider.value = view.fanOn && cur && !cur.auto ? speeds.indexOf(cur) + 1 : void 0;
  slider.label = "Fan speed";
  const ticks = el.querySelector(".ticks");
  const marks = view.shortcuts.map((s) => speeds.findIndex((l) => l.key === s.key)).filter((i) => i >= 0);
  const sig = marks.join(",") + "/" + speeds.length;
  if (ticks.dataset.sig !== sig) {
    ticks.replaceChildren(...marks.map((i) => {
      const t = document.createElement("span");
      t.style.left = `${speeds.length > 1 ? i / (speeds.length - 1) * 100 : 50}%`;
      return t;
    }));
    ticks.dataset.sig = sig;
  }
  const auto = view.levels.items.find((l) => l.auto);
  const select = el.querySelector(".shortcuts");
  const options = [
    ...auto ? [{ value: auto.key, label: "Auto" }] : [],
    ...view.shortcuts.map((s) => ({ value: s.key, label: s.name }))
  ];
  select.options = options;
  const exact = view.fanOn && cur && options.some((o) => o.value === cur.key);
  select.value = exact ? cur.key : void 0;
}

// src/nodes/editor/editor-tidy.js
var SHORTCUT_SLOTS = [1, 2, 3];
var LISTS = {
  modes: (found) => found.modes.map((m) => m.value),
  options: (found) => found.options.map((o) => o.key),
  levels: (found) => found.levels ? found.levels.levels.map((l) => l.key) : []
};
function fillDefaults(config, found) {
  const data = { level_display: "bars", ...config };
  for (const [key, all] of Object.entries(LISTS)) if (!Array.isArray(data[key])) data[key] = all(found);
  (config.shortcuts || []).slice(0, SHORTCUT_SLOTS.length).forEach((s, i) => {
    data[`shortcut_${i + 1}_name`] = s.name;
    data[`shortcut_${i + 1}_level`] = String(s.level);
  });
  delete data.shortcuts;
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
  if (out.level_display === "bars") delete out.level_display;
  for (const key of Object.keys(out)) if (out[key] === "" || out[key] == null) delete out[key];
  return out;
}

// src/nodes/editor/editor-schema.js
var opts = (items, valueOf, labelOf) => items.map((i) => ({ value: String(valueOf(i)), label: labelOf(i) }));
var LABELS = {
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
  shortcut_1_name: "Shortcut 1 name",
  shortcut_1_level: "Shortcut 1 speed",
  shortcut_2_name: "Shortcut 2 name",
  shortcut_2_level: "Shortcut 2 speed",
  shortcut_3_name: "Shortcut 3 name",
  shortcut_3_level: "Shortcut 3 speed",
  tap_action: "Tap on the card (default: nothing)",
  hold_action: "Hold (default: nothing)",
  double_tap_action: "Double tap (default: more info)"
};
function buildSchema(found) {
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
      { name: "temperature_entity", selector: { entity: { domain: "sensor", device_class: "temperature" } } }
    ] }
  ];
  if (show.length) schema.push({ type: "expandable", flatten: true, title: "What to show", schema: show });
  if (levels.length) {
    schema.push({
      type: "expandable",
      name: "level_names",
      title: "Fan level names (blank = default)",
      schema: levels.map((l) => ({ name: l.key, selector: { text: {} } }))
    });
  }
  const speeds = levels.filter((l) => !l.auto);
  if (speeds.length > MAX_STRIP_SPEEDS) {
    const levelOptions = opts(speeds, (l) => l.key, (l) => l.name);
    schema.push({ type: "expandable", flatten: true, title: "Fan slider shortcuts (blank = Low / Med / High)", schema: SHORTCUT_SLOTS.flatMap((n) => [
      { type: "grid", name: "", schema: [
        { name: `shortcut_${n}_name`, selector: { text: {} } },
        { name: `shortcut_${n}_level`, selector: { select: { mode: "dropdown", options: levelOptions } } }
      ] }
    ]) });
  }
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
    this._form.computeLabel = (s) => LABELS[s.name] || levelLabel(found, s.name);
    this._form.hass = this._hass;
    this._form.schema = buildSchema(found);
    this._form.data = fillDefaults(this._config, found);
  }
};

// src/climate-dial-card.js
var VERSION = "0.1.0";
var CLOSE_MS = { strip: 4e3, slider: 8e3 };
var BUMP_MS = 250;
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
    this._pickerOpen = false;
  }
  setConfig(config) {
    if (!config || !config.entity) throw new Error("Pick a climate entity");
    this._config = { ...config };
    this._render();
  }
  set hass(hass) {
    this._hass = hass;
    this._render();
  }
  getGridOptions() {
    return { columns: 6, rows: 5, min_columns: 4, min_rows: 4 };
  }
  getCardSize() {
    return 5;
  }
  connectedCallback() {
    loadHaElements().then(() => {
      this._ready = true;
      this._render();
    });
  }
  /** Handlers the parts call when pressed. Each routes to one action node. */
  get _handlers() {
    return {
      preview: (value) => this._target.preview(value),
      commit: (value) => this._target.commit(this._hass, this._view.facts, value),
      nudge: (steps) => this._target.nudge(this._hass, this._view.facts, steps),
      toggleStrip: () => this._setPicker(!this._pickerOpen),
      closePicker: () => this._setPicker(false),
      touchPicker: () => this._armPickerClose(),
      pickLevel: (key, { close = true } = {}) => {
        const level = this._view.levels?.items.find((l) => l.key === key);
        if (level) level.run(this._hass);
        if (close) this._setPicker(false);
        else this._armPickerClose();
      },
      setMode: (mode) => setMode(this._hass, this._view.facts, mode),
      toggleOption: (key) => {
        const option = this._view.options.find((o) => o.key === key);
        if (option) option.run(this._hass);
      }
    };
  }
  _setPicker(open) {
    this._pickerOpen = open && Boolean(this._view?.levels);
    this._armPickerClose();
    this._render();
  }
  /** (Re)starts the auto-close timer while a picker is open. */
  _armPickerClose() {
    clearTimeout(this._pickerTimer);
    if (!this._pickerOpen) return;
    const ms = CLOSE_MS[this._view?.picker] || CLOSE_MS.strip;
    this._pickerTimer = setTimeout(() => this._setPicker(false), ms);
  }
  _build() {
    const root = this.shadowRoot || this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${STYLES}</style><ha-card><div class="body"><div class="dial-area"><div class="dial"><div class="bottom"></div></div></div></div></ha-card>`;
    const card = root.querySelector("ha-card");
    const h = this._handlers;
    this._parts = {
      glow: create7(),
      dial: create(h),
      centre: create2(),
      chip: create3(h),
      stepper: create4(h),
      strip: create5(h),
      modeRow: create6(h),
      readings: create8(),
      fanPicker: create9(h)
    };
    const p = this._parts;
    const dialBox = root.querySelector(".dial");
    dialBox.prepend(p.dial, p.centre, p.readings);
    root.querySelector(".dial-area").append(p.fanPicker);
    this._dialBox = dialBox;
    const target = p.centre.querySelector(".target");
    target.replaceWith(p.stepper);
    p.stepper.querySelector(".target-slot").append(target);
    this._bottom = root.querySelector(".bottom");
    this._bottom.append(p.chip, p.strip);
    root.querySelector(".body").append(p.modeRow);
    card.prepend(p.glow);
    detectGesture(card, (gesture) => runCardAction(this, this._config, gesture));
    this._card = card;
  }
  _render() {
    if (!this._hass || !this._config || !this._ready) return;
    if (!this._card) this._build();
    this._target.sync(readFacts(this._hass, this._config));
    this._view = buildView(this._hass, this._config, this._target.pending);
    const v = this._view;
    if (!v.facts.climate) {
      this._parts.centre.querySelector(".name").textContent = `Not found: ${this._config.entity}`;
      return;
    }
    update7(this._parts.glow, v);
    update(this._parts.dial, v);
    update2(this._parts.centre, v);
    update3(this._parts.chip, v);
    update4(this._parts.stepper, v);
    update5(this._parts.strip, v);
    update6(this._parts.modeRow, v);
    update8(this._parts.readings, v);
    update9(this._parts.fanPicker, v);
    this._dialBox.classList.toggle("face-readings", v.face === "readings");
    this._bumpTarget(v.readout?.targetText);
    const open = this._pickerOpen && Boolean(v.levels);
    const stripOpen = open && v.picker === "strip";
    const sliderOpen = open && v.picker === "slider";
    this._parts.chip.classList.toggle("strip-hidden", stripOpen);
    this._parts.strip.hidden = !stripOpen;
    this._parts.fanPicker.classList.toggle("open", sliderOpen);
    this._dialBox.classList.toggle("picker-open", sliderOpen);
  }
};
ClimateDialCard.prototype._bumpTarget = function bumpTarget(text) {
  if (this._lastTarget !== void 0 && text !== this._lastTarget) {
    const t = this._parts.stepper.querySelector(".target");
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
