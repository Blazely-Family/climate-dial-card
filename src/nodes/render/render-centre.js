/**
 * render-centre: the words that stay put inside the dial whatever it is doing: the name (in
 * .head, just above the faces' big row) and the mode word ("Heating", "Off"), which sits
 * between the big row and the small line of room readings. The slot the faces share
 * (render-target-face, render-readings-face, render-fan-face) is in between; the card puts
 * the faces in it. The faces' big row sits on the exact centre of the ring.
 * In:  create() ; update(el, view) with view.readout, view.running, view.tone
 * Out: a div.centre with an empty .faces slot
 * The block ignores presses (they fall through to the card); only buttons inside take them.
 */
export function create() {
  const el = document.createElement("div");
  el.className = "centre";
  el.innerHTML = `<div class="head"><div class="name"></div></div><div class="faces"></div><div class="state"></div>`;
  return el;
}

export function update(el, view) {
  const r = view.readout;
  if (!r) return;
  el.querySelector(".name").textContent = r.name;
  const word = el.querySelector(":scope > .state"); // not ".word": a face uses that class too
  word.textContent = r.word;
  word.style.color = view.running ? view.tone : "";
}
