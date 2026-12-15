/**
 * line-item: one "icon + reading" pair for the small line under the big number
 * (e.g. thermometer 22.1°, drop 47%). Shared by both dial faces so they look the same.
 * In:  lineItem(className, iconPath) ; setLineItem(el, text or null)
 * Out: a span; setLineItem hides it when there is no reading
 */
export function lineItem(className, iconPath) {
  const el = document.createElement("span");
  el.className = `item ${className}`;
  const icon = document.createElement("ha-svg-icon");
  icon.path = iconPath;
  el.append(icon, document.createElement("span"));
  return el;
}

export function setLineItem(el, text) {
  el.hidden = text == null;
  el.lastChild.textContent = text ?? "";
}
