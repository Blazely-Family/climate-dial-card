/**
 * detect-gesture: turns presses on the card (outside its buttons) into tap / hold / double_tap.
 * In:  element to listen on, onGesture(name) callback
 * Out: nothing; calls onGesture("tap" | "hold" | "double_tap").
 * Presses that start on a control ([data-control]) are left to that control.
 * Timings: hold = 500 ms down, double tap = second tap within 250 ms.
 */
const HOLD_MS = 500;
const DOUBLE_MS = 250;

export function detectGesture(element, onGesture) {
  let holdTimer = null;
  let held = false;
  let tapTimer = null;

  element.addEventListener("pointerdown", (e) => {
    if (e.target.closest("[data-control]")) return;
    held = false;
    holdTimer = setTimeout(() => { held = true; onGesture("hold"); }, HOLD_MS);
  });

  const cancelHold = () => { clearTimeout(holdTimer); holdTimer = null; };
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
      tapTimer = setTimeout(() => { tapTimer = null; onGesture("tap"); }, DOUBLE_MS);
    }
  });
}
