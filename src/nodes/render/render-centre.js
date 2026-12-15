/**
 * render-centre: the words that stay put inside the dial whatever it is doing: the name and
 * the mode word ("Heating", "Off"), together in .head. Below them is the slot the two faces
 * share (render-target-face, render-readings-face); the card puts both faces in it. The faces'
 * big row sits on the exact centre of the ring, with the head just above it.
 * In:  create() ; update(el, view) with view.readout, view.running, view.tone
 * Out: a div.centre with an empty .faces slot
 * The block ignores presses (they fall through to the card); only buttons inside take them.
 */
export function create() {
  const el = document.createElement("div");
  el.className = "centre";
  el.innerHTML = `<div class="head"><div class="name"></div><div class="word"></div></div><div class="faces"></div>`;
  return el;
}

export function update(el, view) {
  const r = view.readout;
  if (!r) return;
  el.querySelector(".name").textContent = r.name;
  const word = el.querySelector(".word");
  word.textContent = r.word;
  word.style.color = view.running ? view.tone : "";
}
