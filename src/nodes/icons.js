/**
 * icons: every icon the card uses, as MDI path data (bundled at build time, so no icon font needed).
 * In:  nothing
 * Out: ICONS (name -> SVG path), MODE_ICONS (hvac mode -> path), PRESET_ICONS (preset name -> path)
 */
import {
  mdiPower, mdiFan, mdiSnowflake, mdiFire, mdiSunSnowflakeVariant, mdiWaterPercent,
  mdiThermostatAuto, mdiRotate360, mdiArrowUDownLeft, mdiPowerSleep, mdiLeaf,
  mdiSofa, mdiRocketLaunch, mdiHome, mdiAccountArrowRight, mdiMinus, mdiPlus,
  mdiThermometer, mdiWater, mdiWeatherWindy, mdiRadiator, mdiClose, mdiFanAuto, mdiAirFilter,
} from "@mdi/js";

export const ICONS = {
  minus: mdiMinus,
  plus: mdiPlus,
  thermometer: mdiThermometer,
  water: mdiWater,
  swing: mdiRotate360, /* the body turning on its own axis */
  reverse: mdiArrowUDownLeft, /* a U-turn: one arrow, so it does not read like the swing pair. A card can pick its own (option_icons). */
  close: mdiClose,
  filter: mdiAirFilter, /* a filter due for replacing */
};

export const MODE_ICONS = {
  off: mdiPower,
  fan_only: mdiFan,
  cool: mdiSnowflake,
  heat: mdiFire,
  heat_cool: mdiSunSnowflakeVariant,
  dry: mdiWaterPercent,
  auto: mdiThermostatAuto,
};

export const PRESET_ICONS = {
  auto: mdiFanAuto, /* a fan's Auto preset (purifiers) */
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
  full: mdiRadiator,
};
