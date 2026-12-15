/**
 * styles: all the card's CSS in one place. Sizes inside the dial scale with the dial
 * (container query units), so the same card fits a wide kitchen slot and a narrow tablet one.
 * Colours come from HA's theme variables; the HA control elements keep their own
 * --control-* variables, so themes and card-mod can restyle them like any HA control.
 * Card variables you can override in a theme:
 *   --cdc-option-color  lit options, fan chip and speed strip (default: HA's active colour)
 *   --cdc-row-height    height of the control rows (default: HA's feature height, 42px)
 * Out: CSS string
 */
export const STYLES = `
  :host {
    --cdc-option-color: var(--state-active-color, var(--amber-color, #ffc107));
    --cdc-row-height: var(--feature-height, 42px);
    --cdc-radius: var(--feature-border-radius, 12px);
    --cdc-pad: 4px;
    display: block;
    height: 100%;
  }
  ha-card { height: 100%; box-sizing: border-box; overflow: hidden; position: relative; }
  .body { position: relative; height: 100%; box-sizing: border-box; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
  .glow { position: absolute; inset: 0; border-radius: inherit; pointer-events: none; opacity: 0; transition: opacity .4s; box-shadow: inset 0 0 32px -8px var(--cdc-glow); }
  .glow.on { opacity: .8; }

  .dial-area { flex: 1; min-height: 0; container-type: size; display: flex; justify-content: center; align-items: center; }
  .dial { position: relative; width: min(100cqw, 100cqh); aspect-ratio: 1; container-type: inline-size; }
  .dial-slider { position: absolute; inset: 0; width: 100%; height: 100%; }

  .centre { position: absolute; left: 8%; right: 8%; top: 18%; display: flex; flex-direction: column; align-items: center; text-align: center; pointer-events: none; color: var(--primary-text-color); }
  .centre .name { max-width: 84%; font-size: 6.5cqw; line-height: 1.3; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .centre .word { font-size: 5.5cqw; line-height: 1.3; color: var(--secondary-text-color); }
  .target-row { display: flex; align-items: center; justify-content: center; gap: 2cqw; margin: 1cqw 0; }
  .target-row .step { pointer-events: auto; width: clamp(28px, 17cqw, 36px); height: clamp(28px, 17cqw, 36px); flex: none; --control-button-border-radius: 10px; --control-button-padding: 0; --mdc-icon-size: clamp(16px, 9cqw, 20px); }
  .target-slot { min-width: 30cqw; }
  .centre .target { font-size: 17cqw; line-height: 1.1; font-weight: 400; white-space: nowrap; }
  .centre .target .unit { font-size: 6cqw; vertical-align: top; margin-left: .5cqw; }
  .centre .line { display: flex; gap: 3cqw; font-size: 5.5cqw; line-height: 1.4; color: var(--secondary-text-color); --mdc-icon-size: 6cqw; }
  .centre .line > span { display: inline-flex; align-items: center; gap: .5cqw; }
  .centre .line [hidden] { display: none; }

  .chip { height: clamp(24px, 14cqw, 32px); width: auto; min-width: 34cqw; --control-button-padding: 0 10px; --control-button-border-radius: 10px;
          --control-button-background-color: var(--cdc-option-color); --control-button-background-opacity: .18; --control-button-icon-color: var(--cdc-option-color); --mdc-icon-size: 18px; }
  .chip[hidden], .chip.strip-hidden { display: none; }
  .chip .auto { font-size: 11px; font-weight: 500; margin-inline-end: 4px; }
  .chip .auto[hidden] { display: none; }
  .chip.is-auto .bars { opacity: .5; }
  .chip.is-off { --control-button-background-color: var(--disabled-color); --control-button-icon-color: var(--secondary-text-color); }
  .chip .name { display: none; font-size: 12px; }
  .chip.show-names .name { display: inline; }
  .chip.show-names .bars { display: none; }

  /* The dial's open bottom: the fan chip, or the speed strip while it is open. */
  .bottom { position: absolute; left: 0; right: 0; bottom: 2%; height: min(var(--cdc-row-height), 20cqw); display: flex; align-items: center; justify-content: center; }
  .bottom .strip { position: absolute; inset: 0; height: 100%; background: var(--ha-card-background, var(--card-background-color, #1c1c1c)); border-radius: var(--cdc-radius); }
  .bottom [hidden] { display: none; }

  .mode-row { flex: none; display: flex; gap: 8px; height: var(--cdc-row-height); }
  .mode-row > * { min-width: 0; }
  .mode-row [hidden] { display: none; }

  ha-control-select { --control-select-thickness: var(--cdc-row-height); --control-select-border-radius: var(--cdc-radius); --control-select-padding: var(--cdc-pad); }

  /* A joined set of buttons drawn like HA's select control: one rounded track, buttons inside. */
  .joined { position: relative; display: flex; gap: var(--cdc-pad); padding: var(--cdc-pad); box-sizing: border-box; height: var(--cdc-row-height); border-radius: var(--cdc-radius); }
  .joined::before { content: ""; position: absolute; inset: 0; border-radius: inherit; background: var(--control-select-background, var(--disabled-color)); opacity: var(--control-select-background-opacity, .2); pointer-events: none; }
  .joined ha-control-button { flex: 1; width: auto; height: 100%; min-width: 0; --control-button-background-opacity: 0; --control-button-border-radius: calc(var(--cdc-radius) - var(--cdc-pad)); --control-button-padding: 0; }
  .joined ha-control-button.on { --control-button-background-color: var(--cdc-option-color); --control-button-background-opacity: 1; --control-button-icon-color: var(--white-color, #fff); }
  .joined .text { font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;
