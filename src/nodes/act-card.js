/**
 * act-card: runs the card's tap / hold / double tap action using Home Assistant's own action
 * handler (the same one the tile card uses), so every standard action works.
 * In:  card element, config, gesture name ("tap" | "hold" | "double_tap")
 * Out: nothing; fires a "hass-action" event for Home Assistant to handle.
 * Defaults: tap = nothing (a stray tap must never start a heater), hold = nothing,
 *           double tap = more-info.
 */
export const DEFAULT_ACTIONS = {
  tap_action: { action: "none" },
  hold_action: { action: "none" },
  double_tap_action: { action: "more-info" },
};

export function runCardAction(element, config, gesture) {
  const actionConfig = {
    entity: config.entity,
    tap_action: config.tap_action || DEFAULT_ACTIONS.tap_action,
    hold_action: config.hold_action || DEFAULT_ACTIONS.hold_action,
    double_tap_action: config.double_tap_action || DEFAULT_ACTIONS.double_tap_action,
  };
  element.dispatchEvent(new CustomEvent("hass-action", {
    detail: { config: actionConfig, action: gesture },
    bubbles: true,
    composed: true,
  }));
}
