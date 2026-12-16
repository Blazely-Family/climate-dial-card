/**
 * pick-air: the air-quality word and colour band, from the worst of the fine-dust readings,
 * using the US EPA AQI bands (the same bands most purifier apps use).
 * In:  facts ({ air, fan, climate }), config
 * Out: null (no readings, or a plain purifier that is off: many purifiers stop sampling in
 *      standby, so their last reading is stale), else
 *      { band: "good" | "moderate" | "sensitive" | "unhealthy" | "very-unhealthy" | "hazardous",
 *        word: "Air good" ..., color: CSS colour }
 */
const BANDS = [
  // [band, word, PM2.5 up to (µg/m³), PM10 up to (µg/m³), colour]
  ["good", "Air good", 9, 54, "var(--green-color, #4caf50)"],
  ["moderate", "Air moderate", 35.4, 154, "var(--yellow-color, #ffeb3b)"],
  ["sensitive", "Air poor", 55.4, 254, "var(--orange-color, #ff9800)"],
  ["unhealthy", "Air unhealthy", 125.4, 354, "var(--red-color, #f44336)"],
  ["very-unhealthy", "Air very unhealthy", 225.4, 424, "var(--purple-color, #9c27b0)"],
  ["hazardous", "Air hazardous", Infinity, Infinity, "#7e0023"],
];

const bandIndex = (value, col) => (value == null ? 0 : BANDS.findIndex((b) => value <= b[col]));

export function pickAir({ air, fan, climate }) {
  if (!air) return null;
  if (!climate && fan && !fan.on) return null;
  const i = Math.max(bandIndex(air.pm25, 2), bandIndex(air.pm10, 3));
  const [band, word, , , color] = BANDS[i];
  return { band, word, color };
}
