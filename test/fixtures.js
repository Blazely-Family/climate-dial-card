/**
 * fixtures: made-up Home Assistant states for the tests. No real house data.
 * Out: hassWith(states, entities) -> a fake hass that records service calls in hass.calls
 *      (entities: the entity registry entries, { entity_id: { entity_id, device_id } })
 */
export function hassWith(states, entities = {}) {
  const calls = [];
  return {
    states,
    entities,
    calls,
    config: { unit_system: { temperature: "°C" } },
    callService: (domain, service, data) => { calls.push(`${domain}.${service} ${JSON.stringify(data)}`); return Promise.resolve(); },
  };
}

export const ducted = {
  "climate.hall_ac": { state: "cool", attributes: { hvac_modes: ["fan_only", "dry", "cool", "heat", "heat_cool", "off"], min_temp: 16, max_temp: 30, target_temp_step: 1, fan_modes: ["Low", "Mid", "High"], fan_mode: "Mid", temperature: 22, current_temperature: 24, friendly_name: "Hall AC" } },
};

export const splitSystem = {
  "climate.loft_ac": { state: "off", attributes: { hvac_modes: ["off", "heat", "cool"], min_temp: 16, max_temp: 30, fan_modes: ["auto", "minimum", "low", "medium-high", "max"], fan_mode: "auto", swing_modes: ["off", "vertical", "horizontal"], swing_mode: "vertical", temperature: 21, current_temperature: 20, friendly_name: "Loft AC" } },
};

export const fanHeater = {
  "climate.study_heater": { state: "off", attributes: { hvac_modes: ["off", "heat"], min_temp: 1, max_temp: 37, temperature: 23.5, current_temperature: 22.1, friendly_name: "Study Heater" } },
  "fan.study_heater": { state: "on", attributes: { preset_modes: ["low", "medium", "high", "auto", "sleep_wind"], preset_mode: "auto", percentage: 20, percentage_step: 10, oscillating: true, direction: "forward", supported_features: 63 } },
  "switch.study_heater_power": { state: "on", attributes: {} },
  "sensor.study_humidity": { state: "47.4", attributes: { device_class: "humidity" } },
};

export const panelHeater = {
  "climate.den_panel": { state: "heat", attributes: { hvac_modes: ["heat", "off"], min_temp: 7, max_temp: 35, target_temp_step: 1, preset_modes: ["Full", "eco"], preset_mode: "Full", temperature: 21, current_temperature: 19, friendly_name: "Den Panel" } },
};

export const manySpeeds = {
  "climate.attic_ac": { state: "cool", attributes: { hvac_modes: ["off", "heat", "cool", "fan_only"], min_temp: 16, max_temp: 30, fan_modes: ["auto", "minimum", "low", "medium-low", "medium", "medium-high", "high", "very-high", "max"], fan_mode: "high", temperature: 22, current_temperature: 24, friendly_name: "Attic AC" } },
};

/** A combined device: one climate entity plus features that mirror the fan's attributes. */
export const combinedHeater = {
  "climate.nook_heater": { state: "fan_only", attributes: { hvac_modes: ["off", "fan_only", "heat"], min_temp: 1, max_temp: 37, temperature: 22, current_temperature: 20.5, current_humidity: 50, fan_modes: ["auto", "low", "medium", "high"], fan_mode: "low", preset_modes: ["none", "sleep"], preset_mode: "none", swing_modes: ["off", "on"], swing_mode: "on", friendly_name: "Nook Heater" } },
  "select.nook_heater_direction": { state: "forward", attributes: { options: ["forward", "reverse"], source_entity: "fan.nook_fan", source_attribute: "direction" } },
  "number.nook_heater_fan_speed": { state: "30", attributes: { min: 0, max: 100, step: 10, mode: "auto", source_entity: "fan.nook_fan", source_attribute: "percentage" } },
  "switch.nook_heater_power": { state: "on", attributes: { source_entity: "switch.nook_power", source_attribute: null } },
  "switch.nook_heater_swing": { state: "on", attributes: { source_entity: "fan.nook_fan", source_attribute: "oscillating" } },
};
export const combinedHeaterEntities = Object.fromEntries(Object.keys(combinedHeater).map((id) => [id, { entity_id: id, device_id: "dev_nook" }]));

/** A plain air purifier (a fan entity, no climate side): Auto and Sleep presets, 3 speeds,
    fine-dust sensors and a filter-life sensor on the same device. */
export const purifier = {
  "fan.den_purifier": { state: "on", attributes: { preset_modes: ["auto", "sleep"], preset_mode: "auto", percentage: 33, percentage_step: 33.333, supported_features: 57, friendly_name: "Den Purifier" } },
  "sensor.den_purifier_pm2_5": { state: "4", attributes: { device_class: "pm25", unit_of_measurement: "µg/m³" } },
  "sensor.den_purifier_pm10": { state: "7", attributes: { device_class: "pm10", unit_of_measurement: "µg/m³" } },
  "sensor.den_purifier_filter_progress": { state: "62", attributes: { unit_of_measurement: "%" } },
};
export const purifierEntities = Object.fromEntries(Object.keys(purifier).map((id) => [id, { entity_id: id, device_id: "dev_den_purifier" }]));

/** The real hardware behind combinedHeater (the combined device points at it with via_device):
    the fan heater's own air-quality and filter sensors live here, not on the combined device. */
export const combinedHeaterHardware = {
  "fan.nook_fan": { state: "on", attributes: { preset_modes: ["auto", "sleep_wind"], percentage: 30, percentage_step: 10, supported_features: 63 } },
  "sensor.nook_fan_pm2_5": { state: "2", attributes: { device_class: "pm25", unit_of_measurement: "µg/m³" } },
  "sensor.nook_fan_pm10": { state: "3", attributes: { device_class: "pm10", unit_of_measurement: "µg/m³" } },
  "sensor.nook_fan_hepa_filter_condition": { state: "80", attributes: { unit_of_measurement: "%" } },
  "sensor.nook_fan_activated_carbon_filter_condition": { state: "64", attributes: { unit_of_measurement: "%" } },
};
export const combinedHeaterHardwareEntities = Object.fromEntries(Object.keys(combinedHeaterHardware).map((id) => [id, { entity_id: id, device_id: "dev_nook_hw" }]));
export const combinedHeaterDevices = { dev_nook: { id: "dev_nook", via_device_id: "dev_nook_hw" }, dev_nook_hw: { id: "dev_nook_hw" } };
