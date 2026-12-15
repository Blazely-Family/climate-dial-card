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

  /* Faces: "controls" (dial, − target +) and "readings" (room temperature + humidity, big).
     Both stay in the page; switching cross-fades and scales so the change reads as one motion. */
  .dial-slider, .centre { transition: opacity .3s ease, transform .45s cubic-bezier(.2, .8, .2, 1); }
  .dial.face-readings .dial-slider { opacity: 0; transform: scale(.86); pointer-events: none; }
  .dial.face-readings .centre { opacity: 0; transform: scale(.92); }
  .dial.face-readings .centre * { pointer-events: none !important; }
  .readings { position: absolute; inset: 6% 6% 24% 6%; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
              pointer-events: none; opacity: 0; transform: scale(1.08); transition: opacity .3s ease .05s, transform .45s cubic-bezier(.2, .8, .2, 1); }
  .dial.face-readings .readings { opacity: 1; transform: none; }
  .readings .name { font-size: 6.5cqw; line-height: 1.3; font-weight: 500; color: var(--primary-text-color); }
  .readings .word { font-size: 5.5cqw; line-height: 1.3; color: var(--secondary-text-color); transition: color .3s; }
  .readings .big { font-size: 25cqw; line-height: 1.05; font-weight: 400; color: var(--primary-text-color); margin-top: 2cqw; }
  .readings .big .unit { font-size: 9cqw; vertical-align: top; }
  .readings .hum { display: inline-flex; align-items: center; gap: 1cqw; font-size: 9cqw; color: var(--secondary-text-color); --mdc-icon-size: 8cqw; }
  .readings [hidden] { display: none; }
  .centre .word { transition: color .3s; }
  .chip { transition: opacity .25s, transform .3s cubic-bezier(.2, .8, .2, 1); }

  /* The target number gives a small nudge when it changes. */
  @keyframes cdc-bump { from { transform: translateY(-4%); opacity: .55; } to { transform: none; opacity: 1; } }
  .centre .target.bump { animation: cdc-bump .25s ease-out; }

  /* Fan picker (many speeds): slides up over the dial. */
  .dial-area { position: relative; }
  .fan-picker { position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; justify-content: center; gap: 8px;
                background: var(--ha-card-background, var(--card-background-color, #1c1c1c)); border-radius: var(--cdc-radius);
                opacity: 0; visibility: hidden; transform: translateY(10%); transition: opacity .25s ease, transform .35s cubic-bezier(.2, .8, .2, 1), visibility 0s linear .35s; }
  .fan-picker.open { opacity: 1; visibility: visible; transform: none; transition: opacity .25s ease, transform .35s cubic-bezier(.2, .8, .2, 1), visibility 0s; }
  .dial.picker-open { opacity: 0; transform: scale(.96); }
  .dial { transition: opacity .25s ease, transform .35s cubic-bezier(.2, .8, .2, 1); }
  .fan-picker .head { position: relative; display: flex; align-items: center; justify-content: center; min-height: 32px; }
  .fan-picker .title { font-size: 14px; font-weight: 500; color: var(--primary-text-color); }
  .fan-picker .close { position: absolute; right: 0; width: 32px; height: 32px; --control-button-background-opacity: 0; --control-button-padding: 0; --mdc-icon-size: 20px; }
  .fan-picker .status { display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 15px; color: var(--primary-text-color); --mdc-icon-size: 20px; }
  .fan-picker .status ha-svg-icon { color: var(--secondary-text-color); }
  .fan-picker .speed { --control-slider-thickness: var(--cdc-row-height); --control-slider-border-radius: var(--cdc-radius); --control-slider-color: var(--cdc-option-color); }
  .fan-picker .ticks { position: relative; height: 6px; margin: 4px 10px 0; }
  .fan-picker .ticks span { position: absolute; top: 0; width: 3px; height: 6px; border-radius: 2px; transform: translateX(-50%); background: var(--secondary-text-color); opacity: .6; }

  @media (prefers-reduced-motion: reduce) {
    *, *::before { transition: none !important; animation: none !important; }
  }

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
