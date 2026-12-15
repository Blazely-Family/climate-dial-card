/**
 * render-readings-face: the dial's "readings" face, for when there is no target to set
 * (off, fan only, dry): the room temperature big, humidity on the small line underneath.
 * With no temperature to show, the humidity takes the big spot instead.
 * In:  create(); update(el, view) with view.readout
 * Out: a div.face.face-readings
 */
import { ICONS } from "../icons.js";
import { lineItem, setLineItem } from "./line-item.js";

export function create() {
  const el = document.createElement("div");
  el.className = "face face-readings";
  el.innerHTML = `<div class="big-row"><div class="number big"><span class="value"></span><span class="unit"></span></div></div><div class="line"></div>`;
  el.querySelector(".line").append(lineItem("hum", ICONS.water));
  return el;
}

export function update(el, view) {
  const r = view.readout;
  if (!r) return;
  const humidity = r.humidity == null ? null : `${Math.round(r.humidity)}`;
  const big = r.current != null ? { value: String(r.current), unit: "°" } : humidity != null ? { value: humidity, unit: "%" } : null;
  el.querySelector(".big").hidden = !big;
  el.querySelector(".big .value").textContent = big ? big.value : "";
  el.querySelector(".big .unit").textContent = big ? big.unit : "";
  setLineItem(el.querySelector(".hum"), r.current != null && humidity != null ? `${humidity}%` : null);
}
