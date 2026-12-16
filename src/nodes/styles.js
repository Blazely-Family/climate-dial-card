/**
 * styles: all the card's CSS in one place.
 * Layout, top to bottom: the upper part (the dial area, with the words inside the dial, and the
 * fan row: fan button | option toggles), then the mode row. An open fan picker takes the fan
 * row's place: the strip (few speeds) swaps into the row; the slider picker (many speeds) lies
 * over the whole upper part, dial included. Both rows are the same height (HA's
 * feature height) and the same gap apart.
 * Sizes inside the dial scale with the dial (container query units, clamped so text stays
 * readable), so the same card fits a wide slot and a narrow one.
 * Colours come from HA's theme variables; the HA control elements keep their own --control-*
 * variables, so themes and card-mod can restyle them like any HA control.
 * Card variables you can override in a theme:
 *   --cdc-option-color  lit options, fan slider and fan buttons (default: HA's active colour)
 *   --cdc-row-height    height of the fan row and mode row (default: HA's feature height, 42px)
 *   --cdc-radius        corner radius of the rows (default: HA's feature radius, 12px)
 * Out: CSS string
 */
export const STYLES = `
  :host {
    --cdc-option-color: var(--state-active-color, var(--amber-color, #ffc107));
    --cdc-row-height: var(--feature-height, 42px);
    --cdc-radius: var(--feature-border-radius, 12px);
    --cdc-gap: 8px;
    --cdc-fan-value-width: 34px; /* the fan button's wedge, and the slot it shares with "Auto" / "Off" */
    --cdc-ease: cubic-bezier(.2, .8, .2, 1);
    display: block;
    height: 100%;
  }
  ha-card { height: 100%; box-sizing: border-box; overflow: hidden; position: relative; }
  .body { position: relative; height: 100%; box-sizing: border-box; padding: 12px; display: flex; flex-direction: column; gap: var(--cdc-gap); container-type: inline-size; }
  [hidden] { display: none !important; }
  .glow { position: absolute; inset: 0; border-radius: inherit; pointer-events: none; opacity: 0; transition: opacity .5s ease, box-shadow .5s ease; box-shadow: inset 0 0 32px -8px var(--cdc-glow); }
  .glow.on { opacity: .8; }

  /* Dial area: the dial is the biggest that fits. Its ring is open at the bottom, so only the
     top 87% of the square is drawn on; the square may hang 13% below the area, unseen. */
  .upper { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; gap: var(--cdc-gap); container-type: size; }
  .dial-area { position: relative; flex: 1; min-height: 0; container-type: size; display: flex; justify-content: center; align-items: center; }
  .dial { --cdc-dial: min(100cqw, 100cqh / .87); position: relative; flex: none; width: var(--cdc-dial); margin-bottom: calc(var(--cdc-dial) * -.13); aspect-ratio: 1; container-type: inline-size; transition: opacity .25s ease, transform .4s var(--cdc-ease); }
  .dial-slider { position: absolute; inset: 0; width: 100%; height: 100%; transition: opacity .35s ease, transform .5s var(--cdc-ease); }

  /* Words inside the dial. The faces' big row (− target +, or the big reading) is 20cqw tall and
     is pinned to the exact centre of the ring; the name sits just above it, and the mode word
     halfway between it and the small line. The small line (room temperature, humidity) sits down in the open bottom of the ring, level with
     the ring's two ends: HA's ring has radius 145 in a 320-wide box and ends 45° below level,
     so its ends are 145 / 320 × sin 45° = 32% of the dial's width below the centre. */
  .centre { position: absolute; inset: 0 8%; text-align: center; pointer-events: none; color: var(--primary-text-color); }
  .centre .head { position: absolute; left: 0; right: 0; bottom: calc(50% + 12cqw); display: flex; flex-direction: column; align-items: center; }
  /* The name is set exactly like a tile card's name (ha-tile-info primary, same theme variables), so it matches its neighbours at every size. */
  .centre .name { max-width: 82%; font-size: var(--ha-tile-info-primary-font-size, var(--ha-font-size-m, 14px)); line-height: var(--ha-tile-info-primary-line-height, var(--ha-line-height-normal, 20px)); font-weight: var(--ha-tile-info-primary-font-weight, var(--ha-font-weight-medium, 500)); letter-spacing: var(--ha-tile-info-primary-letter-spacing, 0.1px); color: var(--ha-tile-info-primary-color, var(--primary-text-color)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .centre .state { position: absolute; left: 0; right: 0; top: calc(50% + 21cqw); transform: translateY(-50%); font-size: clamp(11px, 5.8cqw, 13px); line-height: 1.25; white-space: nowrap; color: var(--secondary-text-color); transition: color .4s ease, opacity .25s ease; }
  .dial.fan-picking .centre .state { opacity: 0; } /* the picker's readout takes the ring's open bottom */
  .faces { position: absolute; left: 0; right: 0; top: calc(50% - 10cqw); display: grid; justify-items: center; }
  .face { position: relative; grid-area: 1 / 1; display: flex; flex-direction: column; align-items: center; gap: 2cqw; }
  .big-row { height: 20cqw; display: flex; align-items: center; justify-content: center; gap: 2cqw; }
  .number { position: relative; top: .03em; line-height: 1; font-weight: 400; white-space: nowrap; } /* digits sit a touch high in their line box; the nudge puts their middle on the buttons' middle */
  .number::before, .number .unit { font-size: .36em; vertical-align: top; line-height: 1.5; }
  .number::before { content: "°"; visibility: hidden; } /* balances the unit so the digits sit dead centre */
  /* The target and the fan speed share one fixed-width slot, sized for a whole-degree target
     ("22°"), so − and + sit in the same place on every face and never move as the number changes.
     A target with a decimal ("22.5°") is set a little smaller to fit the same slot. */
  .number.target, .number.speed { width: 34cqw; text-align: center; }
  .number.target { font-size: 17cqw; }
  .number.target.decimal { font-size: 14.5cqw; }
  /* Readings face: temperature and humidity side by side, each over its own half of the ring;
     the humidity in the softer grey, like its bar. */
  .number.big { font-size: 14cqw; width: 38cqw; text-align: center; }
  .number.big.hum { color: var(--secondary-text-color); }
  .face-readings .big-row { gap: 4cqw; }
  /* Each reading: its icon in front (in place of the hidden balancing "°"), and a slightly
     larger unit than the target's, so "°" and "%" read clearly at a glance. */
  .number.big::before { content: none; }
  .number.big .icon { --mdc-icon-size: .55em; color: var(--secondary-text-color); vertical-align: middle; margin-right: .04em; position: relative; top: -.08em; }
  .number.big .unit { font-size: .52em; line-height: 1.2; }
  .number.speed { font-size: 17cqw; }
  .number.speed::before { content: none; }
  /* A word ("Auto") sits in the same slot as the number, so − and + never move. */
  .number.speed.word { font-size: clamp(14px, 8cqw, 20px); font-weight: 500; }
  /* − and +: square, the same height as the card's rows where the dial has room (18.5% of its width keeps
     − 22.0 + inside the ring), smaller on a narrow card. Same corner radius as the rows. */
  .step { pointer-events: auto; flex: none; width: min(var(--cdc-row-height), 18.5cqw); height: min(var(--cdc-row-height), 18.5cqw); --control-button-border-radius: var(--cdc-radius); --control-button-padding: 0; --mdc-icon-size: clamp(16px, 9cqw, 22px); }
  .line { position: absolute; left: 0; right: 0; top: 42cqw; transform: translateY(-50%); transition: opacity .25s ease; display: flex; justify-content: center; gap: 4cqw; min-height: 1.3em; font-size: clamp(11px, 5.8cqw, 13px); line-height: 1.3; color: var(--secondary-text-color); --mdc-icon-size: 1.2em; }
  .line .item { display: inline-flex; align-items: center; gap: .15em; }

  /* Faces: "controls" (dial, − target +) and "readings" (room temperature, big). Both stay in
     the page. On a switch the old face drops out quickly, then the new one settles in, while
     the dial ring winds in or out. (A transition uses the timings of the state it is going to.) */
  .face { transition: opacity .3s ease .12s, transform .5s var(--cdc-ease) .1s; }
  .dial:not([data-face="controls"]) .face-controls, .dial:not([data-face="readings"]) .face-readings, .dial:not([data-face="fan"]) .face-fan { opacity: 0; transition: opacity .14s ease, transform .3s ease; }
  .dial:not([data-face="controls"]) .face-controls, .dial:not([data-face="fan"]) .face-fan { transform: scale(.8); }
  .dial:not([data-face="readings"]) .face-readings { transform: translateY(18cqw) scale(.45); } /* the big reading grows up out of the small line, and sinks back into it */
  .dial:not([data-face="controls"]) .face-controls .step, .dial:not([data-face="fan"]) .face-fan .step { pointer-events: none; }
  /* Reading bars (readings face): the room temperature up the left half of the ring, the
     humidity up the right half, on top of the whole idle ring. They grow in on the switch and
     drain as the card comes on. Round ends like HA's ring; a bar is hidden while it is empty, so no stray dot shows. */
  .reading-arcs { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .reading-arcs path { fill: none; stroke-width: 24; stroke-linecap: round; }
  .reading-arcs .fill { opacity: 0; stroke-dasharray: var(--arc-length) var(--arc-length); stroke-dashoffset: calc(var(--arc-length) * (1 - var(--share, 0)));
                        transition: stroke-dashoffset .25s ease, opacity .1s ease, stroke .4s ease; } /* leaving: gone before the drain shows its round ends */
  .dial[data-face="readings"] .reading-arcs .fill:not(.none) { opacity: 1; transition: stroke-dashoffset 1s var(--cdc-ease) .25s, opacity .2s ease .25s, stroke .4s ease; }
  /* Two greys, like the rest of the off card: the temperature in the main text colour, the humidity in the softer one. */
  .reading-arcs .fill.temp { stroke: var(--cdc-temp-color, var(--primary-text-color)); stroke-opacity: .75; }
  .reading-arcs .fill.hum { stroke: var(--cdc-humidity-color, var(--secondary-text-color)); stroke-opacity: .6; }
  .reading-arcs .fill.air { stroke: var(--air-color); stroke-opacity: .85; }
  .dial[data-face="readings"] .reading-arcs .fill.air:not(.none) { transition-delay: .55s, .55s, 0s; } /* the air colour comes in last */
  .dial[data-face="readings"] .reading-arcs .fill.hum:not(.none) { transition-delay: .4s, .4s, 0s; } /* humidity follows the temperature in */
  .dial[data-face="readings"] .dial-slider { pointer-events: none; } /* the whole ring stays, idle, as the bars' track: nothing to set */

  /* The target number gives a small nudge when it changes. */
  @keyframes cdc-bump { from { transform: translateY(-6%); opacity: .5; } to { transform: none; opacity: 1; } }
  .number.target.bump { animation: cdc-bump .25s ease-out; }

  /* Fan row: fan button | option toggles. Plain buttons on the card, no track behind them. */
  .fan-row { flex: none; height: var(--cdc-row-height); display: flex; align-items: center; justify-content: center; gap: 4px; }
  .fan-row ha-control-button { height: 100%; --control-button-background-opacity: 0; --control-button-border-radius: var(--cdc-radius); --control-button-padding: 0; --mdc-icon-size: 20px; }
  .fan-button { flex: 1 0 auto; max-width: 100%; min-width: 0; width: auto; }
  .fan-row:not(.split) .fan-button { flex: 1; }
  .fan-button .label { display: inline-flex; align-items: center; justify-content: center; gap: 2px; max-width: 100%; box-sizing: border-box; padding: 0 8px; font-size: 14px; font-weight: 500; }
  /* One slot for the wedge or the word, as wide as the wedge (which fits "Auto"), so the fan icon
     stays put whichever one shows. A longer level name of your own widens it. */
  .fan-button .value { flex: 0 1 auto; min-width: var(--cdc-fan-value-width); display: inline-flex; align-items: center; justify-content: flex-start; overflow: hidden; }
  .fan-button .text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .fan-button .fan-icon { flex: none; margin-inline-end: 4px; --mdc-icon-size: 20px; }
  /* The wedge: the faint one is the whole range, the solid one is cut off at the speed. */
  .gauge { position: relative; flex: none; width: var(--cdc-fan-value-width); height: 12px; }
  .gauge span { position: absolute; inset: 0; }
  .gauge svg { display: block; width: 100%; height: 100%; }
  .gauge .range { opacity: .25; }
  .gauge .level { clip-path: inset(0 calc(100% - var(--share, 0) * 100%) 0 0); transition: clip-path .35s var(--cdc-ease); }
  /* Idle (device off or unavailable): not pressable, drawn in the colours HA gives its own
     disabled buttons. A lit option keeps its filled button, in grey, so "was on" still reads.
     (Not the buttons' own disabled switch: that would put a grey box behind every one of them.) */
  .fan-row ha-control-button.idle { pointer-events: none; --control-button-icon-color: var(--disabled-text-color); }
  .options ha-control-button.on.idle { --control-button-background-color: var(--disabled-color); --control-button-background-opacity: .2; --control-button-icon-color: var(--disabled-text-color); }
  .divider { flex: none; width: 1px; height: 20px; margin: 0 4px; background: var(--divider-color, rgba(127, 127, 127, .3)); }
  .fan-row:not(.split) .divider { display: none; }
  .options { flex: 0 1 auto; min-width: 0; height: 100%; display: flex; align-items: center; justify-content: center; gap: 4px; }
  .options ha-control-button { flex: 0 1 auto; width: var(--cdc-row-height); min-width: 24px; --control-button-icon-color: var(--secondary-text-color); transition: --control-button-background-opacity .3s; }
  .options ha-control-button.on { --control-button-background-color: var(--cdc-option-color); --control-button-background-opacity: .2; --control-button-icon-color: var(--cdc-option-color); }
  .options .text { font-size: 12px; padding: 0 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  /* Strip picker (few speeds): takes the fan row's place while open. */
  @keyframes cdc-rise { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
  .fan-strip { display: none; flex: 1; min-width: 0; height: 100%; align-items: center; gap: 4px; }
  .fan-row.picking > :not(.fan-strip) { display: none; }
  .fan-row.picking .fan-strip { display: flex; animation: cdc-rise .3s var(--cdc-ease); }
  .fan-strip ha-control-select { flex: 1; min-width: 0; --control-select-color: var(--cdc-option-color); }
  .fan-strip .close { flex: none; width: var(--cdc-row-height); --control-button-icon-color: var(--secondary-text-color); }
  @container (max-width: 190px) {
    .fan-button .label { font-size: 13px; padding: 0 6px; }
    .fan-row, .options { gap: 2px; }
    .divider { margin: 0 2px; }
    .fan-picker .shortcuts, .fan-strip ha-control-select { font-size: 12px; }
    .slider-row { gap: 4px; }
  }

  /* Mode row and the pickers' buttons: HA's select control set up exactly the way HA's own card
     features set it up (row height, feature radius, no inset around the buttons), so a theme
     that styles tile feature rows gets the same look here. */
  ha-control-select { flex: none; --control-select-thickness: var(--cdc-row-height); --control-select-border-radius: var(--cdc-radius); --control-select-button-border-radius: var(--cdc-radius); --control-select-padding: 0; }

  /* Slider picker (many speeds): takes the place of the two bottom rows (the fan row and the
     mode row fade back, the picker rises in); the dial stays. Its rows line up exactly with the
     rows it covers. A one-line readout sits above them, in the open bottom of the dial's ring. */
  .fan-picker { position: absolute; inset-inline: 12px; bottom: 12px; z-index: 2; display: flex; flex-direction: column; gap: var(--cdc-gap);
                opacity: 0; visibility: hidden; transform: translateY(12px);
                transition: opacity .2s ease, transform .4s var(--cdc-ease), visibility 0s linear .4s; }
  .fan-picker.open { opacity: 1; visibility: visible; transform: none; transition: opacity .3s ease .08s, transform .4s var(--cdc-ease) .08s, visibility 0s; }
  .fan-row, .mode-row { transition: opacity .25s ease; }
  .dial.fan-picking .line { opacity: 0; } /* the picker's readout takes the ring's open bottom */
  .fan-row.picker-open, .mode-row.picker-open { opacity: 0; pointer-events: none; }
  .readout { position: absolute; left: 0; right: 0; bottom: calc(100% + 2px); display: flex; justify-content: center; align-items: baseline; gap: .3em; pointer-events: none;
             font-size: 13px; line-height: 18px; white-space: nowrap; color: var(--secondary-text-color); }
  .readout .value { font-size: 15px; font-weight: 500; color: var(--primary-text-color); overflow: hidden; text-overflow: ellipsis; }
  .readout .of:empty { display: none; }
  .slider-row { display: flex; gap: var(--cdc-gap); height: var(--cdc-row-height); }
  .fan-picker .close { flex: none; width: var(--cdc-row-height); height: 100%; --control-button-background-opacity: 0; --control-button-border-radius: var(--cdc-radius); --control-button-padding: 0; --control-button-icon-color: var(--secondary-text-color); --mdc-icon-size: 20px; }
  .fan-picker .speed { flex: 1; min-width: 0; --control-slider-thickness: var(--cdc-row-height); --control-slider-border-radius: var(--cdc-radius); --control-slider-color: var(--cdc-option-color); }
  .fan-picker .shortcuts { flex: none; height: var(--cdc-row-height); --control-select-color: var(--cdc-option-color); }
  /* One mark per speed, drawn inside the slider's track where its handle stops:
     handle centre = margin + half handle + travel * position (HA: margin = thickness / 8, handle 4px). */
  .ticks { --m: calc(var(--cdc-row-height) / 8); }
  .ticks span { position: absolute; top: 36%; height: 28%; width: 2px; margin-left: -1px; border-radius: 1px; background: var(--primary-text-color); opacity: .22;
                left: calc(var(--m) + 2px + (100% - 2 * var(--m) - 4px) * var(--at)); }
  /* "fan" layout (a plain fan such as an air purifier): no ring. A header line set like a tile
     card's (icon, name, words under it), then the one mode row. A card only one row tall
     shows just the header. */
  .header { display: none; flex: none; align-items: center; gap: 10px; min-width: 0; height: var(--cdc-row-height); }
  .body[data-layout="fan"] .header { display: flex; }
  .body[data-layout="fan"] .upper { display: none; }
  .body[data-layout="fan"] { justify-content: space-between; }
  /* One row tall: just the header. A tap on the name swaps it for the mode row (like the dial
     card's fan strip); it swaps back after a pick or a few seconds. */
  ha-card { container: card / size; }
  @container card (max-height: 90px) {
    .body[data-layout="fan"] { justify-content: center; padding: 10px; }
    .body[data-layout="fan"] .mode-row { display: none; }
    .body[data-layout="fan"].row-open .header { display: none; }
    .body[data-layout="fan"].row-open .mode-row { display: flex; animation: cdc-rise .3s var(--cdc-ease); }
    .body[data-layout="fan"].row-closed .header { animation: cdc-rise .3s var(--cdc-ease); } /* the header comes back the same way */
    .body[data-layout="fan"] .header .info { cursor: pointer; }
    .body[data-layout="fan"] .header .gauge:not([hidden]) { display: block; }
    .body[data-layout="fan"] .header .word.speed, .body[data-layout="fan"] .header .word.speed + .sep { display: none; }
  }
  /* The speed wedge at the right end of the header, on one-row cards only (a full card's lit speed button already says it). */
  .header .gauge { display: none; margin-inline-end: 4px; }
  .header ha-tile-icon { flex: none; } /* HA's tile icon: its size and shape come from HA and the theme */
  .header .info { min-width: 0; flex: 1; }
  .header .name { font-size: var(--ha-tile-info-primary-font-size, var(--ha-font-size-m, 14px)); line-height: var(--ha-tile-info-primary-line-height, var(--ha-line-height-normal, 20px)); font-weight: var(--ha-tile-info-primary-font-weight, var(--ha-font-weight-medium, 500)); letter-spacing: var(--ha-tile-info-primary-letter-spacing, 0.1px); color: var(--ha-tile-info-primary-color, var(--primary-text-color)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .header .words, .centre .state { display: flex; align-items: center; justify-content: inherit; gap: 4px; white-space: nowrap; overflow: hidden; }
  .header .words { font-size: var(--ha-tile-info-secondary-font-size, var(--ha-font-size-s, 12px)); line-height: var(--ha-tile-info-secondary-line-height, 16px); color: var(--ha-tile-info-secondary-color, var(--secondary-text-color)); }
  .centre .state { justify-content: center; }
  .sep { opacity: .6; }
  .header .words.changed { animation: cdc-rise .3s var(--cdc-ease); } /* new state words rise in, like the dial's mode word */
  .header .gauge { transition: color .35s var(--cdc-ease); }
  .filter-due { flex: none; width: 1.25em; height: 1.25em; --mdc-icon-size: 1.25em; color: var(--warning-color, #ff9800); }
  [hidden].sep, [hidden].air, ha-svg-icon[hidden] { display: none !important; }

  @media (prefers-reduced-motion: reduce) {
    *, *::before { transition: none !important; animation: none !important; }
  }
`;
