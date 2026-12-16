/**
 * render-centre: the words that stay put inside the dial whatever it is doing: the name (in
 * .head, just above the faces' big row) and the mode word ("Heating", "Off"), which sits
 * between the big row and the small line of room readings. The slot the faces share
 * (render-target-face, render-readings-face, render-fan-face) is in between; the card puts
 * the faces in it. The faces' big row sits on the exact centre of the ring.
 * After the mode word: the air-quality word in its colour ("Air good") and a filter icon when a
 * filter is due, for devices that report them (read-air, read-filter).
 * In:  create() ; update(el, view) with view.readout, view.running, view.tone, view.air, view.filter
 * Out: a div.centre with an empty .faces slot
 * The block ignores presses (they fall through to the card); only buttons inside take them.
 */
import { ICONS } from "../icons.js";

export function create() {
  const el = document.createElement("div");
  el.className = "centre";
  el.innerHTML = `<div class="head"><div class="name"></div></div><div class="faces"></div><div class="state"><span class="mode-word"></span><span class="sep">·</span><span class="air"></span><ha-svg-icon class="filter-due"></ha-svg-icon></div>`;
  el.querySelector(".filter-due").path = ICONS.filter;
  return el;
}

export function update(el, view) {
  const r = view.readout;
  if (!r) return;
  el.querySelector(".name").textContent = r.name;
  const state = el.querySelector(":scope > .state"); // not ".word": a face uses that class too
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
