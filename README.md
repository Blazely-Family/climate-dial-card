# Climate Dial Card

A compact Home Assistant dashboard card for anything that heats, cools or blows air. It puts the thermostat dial, fan speed, swing and presets into one half-width card.

It is built from Home Assistant's own controls: the thermostat dial, the select control used by tile features, and HA's control buttons. Themes and card-mod style it like the rest of your dashboard.

## What it shows

- **Dial:** HA's thermostat dial. Drag it to set the target. The arc takes the mode's colour, using the same theme variables as the stock thermostat card (`--state-climate-heat-color` and so on).
- **Inside the dial:**
  - the name
  - what the device is doing (Heating, Cooling, Fan only, Off)
  - the target
  - room temperature and humidity
- **Fan chip** (in the dial's open bottom): signal bars lit up to the current fan level. Auto shows an "A" with pale bars, and the chip is grey while the fan is off. Tap the chip to pick a level. The pick strip closes on a choice or after 4 seconds.
- **− / +** either side of the target, inside the dial: one step per press. Presses are batched into one call.
- **Bottom row:** mode buttons (Off, Fan, Cool, Heat …), plus option toggles beside them: swing, reverse, fan presets such as sleep, and climate presets such as eco.
- **Glow:** a soft inner glow in the mode colour while the device runs.
- **Gestures:** tap does nothing by default, so a stray tap never starts a heater. Double tap opens more-info and hold does nothing. Set `tap_action`, `hold_action` and `double_tap_action` to change them.

Default size is 6 × 5 grid cells. The card scales down to 4 columns and 4 rows.

## Devices it handles

| Device | Example | What the card does |
|---|---|---|
| Climate entity with fan modes | ducted or split AC | named fan levels (no unlabelled dots) |
| Climate entity with swing modes | split AC | swing toggle |
| Climate entity with presets | panel heater with eco | one button per preset |
| Climate entity **plus a separate fan entity** | fan heater, purifier-heater | adds a Fan mode, fan speeds, oscillation, direction and fan presets from the fan entity |
| Optional power switch | devices with a separate on/off switch | Off also switches it off; other modes switch it on first |

## Install

Marketplace (HACS): add this repository as a custom repository (type **Dashboard**), install, then reload the browser.

Manual: copy `dist/climate-dial-card.js` to `/config/www/` and add it as a dashboard resource (`/local/climate-dial-card.js`, JavaScript module).

Needs Home Assistant 2025.1 or newer. The card uses HA's own frontend elements (`ha-control-circular-slider`, `ha-control-select`, `ha-control-button`). These are internal to HA, so a future frontend release could change them.

## Configure

Everything can be set in the visual editor. The editor only offers the modes, options and fan levels your entities really have. Lists you leave alone show everything.

```yaml
type: custom:climate-dial-card
entity: climate.study_heater         # required
fan_entity: fan.study_heater         # optional: a separate fan for the same device
power_entity: switch.study_heater    # optional
humidity_entity: sensor.study_humidity   # optional: overrides the device's own humidity
temperature_entity: sensor.study_temp    # optional: overrides the device's own room temperature
name: Study                          # optional
modes: [off, fan_only, heat]         # optional: which mode buttons, unset = all
options: [swing, "fan_preset:sleep"] # optional: which option buttons, unset = all
levels: [auto, "20", "50", "80", "100"]   # optional: which fan levels, unset = all
level_names: { "20": Low, "50": Medium, "80": High, "100": Max }   # optional
level_display: bars                  # bars | names
double_tap_action: { action: more-info }
```

All entity ids above are examples.

Keys for `levels`:
- With climate fan modes, the key is the fan mode itself (`Low`, `medium-high`).
- With a fan entity, the key is the percentage (`"20"`) or `auto`. Fans with more than 10 speeds are offered as 25/50/75/100%.

Keys for `options`:
- `swing`
- `reverse`
- `fan_preset:<name>`
- `preset:<name>`

The speed strip shows bars for up to 5 speeds. With more, it shows names (numbers by default).

### Theme variables

| Variable | Default | Used for |
|---|---|---|
| `--cdc-option-color` | `--state-active-color` | lit options, fan chip, speed strip |
| `--cdc-row-height` | `--feature-height` (42px) | control rows |
| `--state-climate-*-color` | HA defaults | dial and mode colours |

## How the code is laid out

The card is a small pipeline of single-job files ("nodes"). Each file starts with a comment saying what it does, what it takes in and what it gives back. `src/nodes/pipeline.js` is the wiring: it lists which node runs at each stage and holds no logic of its own.

```
hass + config
   │
   ▼  1. READERS  (read-*.js)            entity states  → plain facts
   │     read-climate, read-fan, read-power, read-humidity
   ▼  2. SOURCES  (modes/, levels/, options/)   facts → what the device offers
   │     each file: detect(facts) → items, each item knows its own service call
   ▼  3. PICKERS  (pick-*.js)            facts + settings → view
   │     pick-mode, pick-tone, pick-items (filters + names), pick-readout
   ▼  4. PARTS    (render/*.js)          view → HA elements (made once, updated after)
   │     dial, centre, chip, stepper, strip, mode-row, glow
   ▼  5. ACTIONS  (act-*.js)             presses → service calls
         act-mode (rules across climate/fan/power), act-temperature (batched target), act-card (tap/hold/double tap)
```

| file | job |
|---|---|
| `src/climate-dial-card.js` | the card element: builds the parts once, runs the pipeline on each update, routes presses |
| `src/nodes/pipeline.js` | wiring only |
| `src/nodes/read-*.js` | turn one entity into plain facts |
| `src/nodes/modes/*.js` | mode buttons: the climate's own modes, and a Fan mode for devices with a separate fan |
| `src/nodes/levels/*.js` | fan levels: from climate fan modes, or from a fan entity's speeds |
| `src/nodes/options/*.js` | one file per kind of toggle: fan swing, climate swing, direction, fan presets, climate presets |
| `src/nodes/pick-*.js` | current mode, colour, which items to show, the words in the dial |
| `src/nodes/render/*.js` | draw and update one part of the card |
| `src/nodes/act-*.js` | what presses do |
| `src/nodes/editor/*.js` | the visual editor: schema from what the device offers, tidy config on save |
| `src/nodes/load-ha-elements.js` | makes HA load its control elements before the card draws |
| `src/nodes/bars-path.js` | draws the signal-bar icons |
| `src/nodes/styles.js` | all CSS |

To add a new kind of option, add one file to `src/nodes/options/` and list it in `pipeline.js`.

## Develop

```
npm install
npm test        # readers, sources, pickers and actions against made-up devices
npm run build   # bundles src/ into dist/climate-dial-card.js
```

`test/harness/page.html` shows the card with rough stand-ins for HA's elements, for a layout check outside Home Assistant (serve the repo root and open it).
