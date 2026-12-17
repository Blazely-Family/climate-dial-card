# Climate Dial Card

A compact Home Assistant dashboard card for anything that heats, cools, blows or cleans air. It puts the thermostat dial, fan speed, swing and presets into one half-width card. Point it at a plain fan, such as an air purifier, and it drops the dial and shows one row of controls instead.

It is built from Home Assistant's own controls: the thermostat dial, the select control used by tile features, and HA's control buttons. Themes and card-mod style it like the rest of your dashboard.

## What it shows

- **Dial:** HA's thermostat dial. Drag it to set the target. The arc takes the mode's colour, using the same theme variables as the stock thermostat card (`--state-climate-heat-color` and so on).
- **Inside the dial:** the name at the top, then one of the faces below, with what the device is doing (Heating, Cooling, Fan only, Off) under the big row and the room readings under that:
  - **Controls** (modes with a target): **−** target **+**, one step per press (presses are batched into one call), with room temperature and humidity underneath.
  - **Readings** (off, or fan only / dry with no fan speed to set): the room temperature big on the left and the humidity big on the right. The whole dial ring stays, idle and grey with no handle, since there is nothing to set, and two bars grow up it: the room temperature up the left half (5 to 35 °C by default) and the humidity up the right half (30 to 70 % by default), in two greys, meeting at the top when both are full. The readings grow up out of the small line, and sink back into it when the device comes on. The bars also grow in when the page loads.
  - Switching between the two is animated. With "reduce motion" set on the device, it switches instantly.
- **Fan row** (under the dial): a fan button with a fan icon and the speed as a small wedge that fills up, like a volume ramp (or the word "Auto" or "Off" when there is no speed to show), then the option toggles: swing, reverse, fan presets such as sleep, and climate presets such as eco. A lit option takes the option colour. The wedge and the word share one fixed-width slot, so nothing shifts when one replaces the other. While the device is off the whole row is disabled, and an option the device still reports as on keeps its filled button in grey.
- **Fan on the dial:** when there is no temperature to set but the fan is running (fan only, dry), the ring sets the fan speed instead: drag it, or use − and + in the middle, which shows the speed as a number from 1 up, even for devices that name their speeds ("Mid", "Medium low"), or "Auto". A device with Auto gets one more stop below 1: − from speed 1 (or the very start of the ring) picks Auto. The target and the speed share one fixed-width slot (a target with a decimal is set a little smaller to fit), so − and + sit in the same place on every face. The room temperature and humidity stay on the small line in the ring's gap.
- **Fan picker:** pressing the fan button opens the picker in the fan row's place (only while the fan is running; when the device is off the button just reads "Off"). The dial always stays put. Up to 3 speeds are plain buttons in the fan row. More speeds get Auto plus three shortcuts where the fan row was, and HA's slider with one detent per speed plus the ✕ at the very bottom where the mode row was, and a one-line readout ("Fan 5 of 10") in the open bottom of the dial. The last shortcut is always the top speed (Low / Med / High, or Low / Med / Max on a device whose speeds go past "high"). It closes on the ✕, on a button pick, or 8 seconds after the last touch.
- **Mode row** (bottom): one button per mode (Off, Fan, Cool, Heat …).
- **Air quality and filter:** for devices that report them, the word after the mode ("Heating · Air good") gives the air quality in its US EPA AQI band colour (good, moderate, poor, unhealthy, very unhealthy, hazardous), from the worst of the PM2.5 / PM10 readings, and a filter icon appears when a filter is at or below `filter_due` % life left (default 10). The card finds these sensors on the device by itself (PM sensors by device class, filter sensors as percent sensors with "filter" in their id), also on the hardware a combined device points to (`via_device`), or set `air_sensors` / `filter_sensors`. With an air reading, the off ring is shared three ways: temperature up the left, a short cap in the air-quality colour at the top, humidity up the right.
- **Plain fans (air purifiers):** with a `fan.` entity the card has no ring. It shows a header like a tile card (icon, name, and e.g. "Auto · Air good") and one row: Off, each preset (Sleep always before Auto, then any others) and each speed (up to 4). A preset lights in the fan colour, a hand-picked speed in red. The icon turns the fan on or off. Two grid rows by default; at one row tall it shows just the header. While the fan is off no air reading is shown, since many purifiers stop sampling in standby.
- **Glow:** a soft inner glow in the mode colour while the device runs. Set `glow: false` if your theme already colours active cards, so the two don't stack.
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
| **Fan entity** on its own | air purifier | no ring: header + one row of Off / presets / speeds, air quality and filter from the fan's device |
| Climate entity from a **combined device** | one device that gathers a heater's climate, fan and power switch, with extra entities that mirror one attribute each (they carry `source_entity` / `source_attribute`) | point the card at the combined climate entity alone: it finds the device's fan direction (a select, forward / reverse) and fan percentage (a number) by itself and shows them as the Reverse button and the numbered fan speeds |

## Install

Marketplace (HACS): add this repository as a custom repository (type **Dashboard**), install, then reload the browser.

Manual: copy `dist/climate-dial-card.js` to `/config/www/` and add it as a dashboard resource (`/local/climate-dial-card.js`, JavaScript module).

Needs Home Assistant 2025.1 or newer. The card uses HA's own frontend elements (`ha-control-circular-slider`, `ha-control-select`, `ha-control-slider`, `ha-control-button`). These are internal to HA, so a future frontend release could change them.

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
option_names: { reverse: Diffused }          # optional: your own name for an option button
option_icons: { reverse: "mdi:air-purifier" }   # optional: your own icon for an option button
shortcuts:                           # optional: the buttons under the fan slider
  - { name: Quiet, level: "10" }
  - { name: Normal, level: "50" }
  - { name: Max, level: "100" }
target_step: 1                       # optional: the card's own target step, for devices that claim 0.5 but only keep whole degrees
temperature_bar_min: 5               # optional: the off face's temperature bar runs from here (device's unit; default 5 °C / 41 °F)
temperature_bar_max: 35              # optional: ...to here (default 35 °C / 95 °F)
humidity_bar_min: 30                 # optional: humidity bar range in % (default 30 to 70)
humidity_bar_max: 70
glow: false                          # optional: turn the card's own glow off (default on)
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

Shortcuts apply to fans with more than 3 speeds. Left unset they are Low / Med / High: the device's own low, medium and high if it has them, otherwise a third, two thirds and all the way up the range (3, 7 and 10 of 10).

### Theme variables

| Variable | Default | Used for |
|---|---|---|
| `--cdc-option-color` | `--state-active-color` | lit options, fan slider, fan picker buttons |
| `--cdc-row-height` | `--feature-height` (42px) | fan row and mode row |
| `--cdc-radius` | `--feature-border-radius` (12px) | corners of the rows |
| `--state-climate-*-color` | HA defaults | dial and mode colours |
| `--cdc-temp-color` | `--primary-text-color` | the room temperature bar |
| `--cdc-humidity-color` | `--secondary-text-color` | the humidity bar |

## How the code is laid out

The card is a small pipeline of single-job files ("nodes"). Each file starts with a comment saying what it does, what it takes in and what it gives back. `src/nodes/pipeline.js` is the wiring: it lists which node runs at each stage and holds no logic of its own.

```
hass + config
   │
   ▼  1. READERS  (read-*.js)            entity states  → plain facts
   │     read-climate, read-fan, read-power, read-humidity, read-temperature, read-features, read-air, read-filter
   │     (related-devices: the entity's device, the device it is "via", and the devices its features mirror)
   │     then ADJUSTERS: apply-target-step (card settings that override what the device says)
   ▼  2. SOURCES  (modes/, levels/, options/)   facts → what the device offers
   │     each file: detect(facts) → items, each item knows its own service call
   │     then HOLDS: apply-holds (the user's picks shown until HA reports them back)
   ▼  3. PICKERS  (pick-*.js)            facts + settings → view
   │     pick-mode, pick-tone, pick-items (filters + names), pick-readout, pick-face,
   │     pick-shortcuts, pick-fan-label, pick-fan-gauge, pick-fan-ready, pick-options-ready, pick-fan-dial, pick-reading-arcs,
   │     pick-air, pick-filter, pick-fan-device-mode, pick-fan-device-look
   ▼  4. PARTS    (render/*.js)          view → HA elements (made once, updated after)
   │     header (plain fans), dial, reading-arcs, centre, target-face, readings-face, fan-face, fan-button, options, fan-picker, fan-strip, mode-row, glow
   ▼  5. ACTIONS  (act-*.js)             presses → service calls
         act-mode (rules across climate/fan/power; plain fans go to act-fan-device-mode), act-fan-toggle (the plain-fan header icon), act-temperature (batched target; dial-value drops non-numbers from the dial), act-fan-speed (batched fan speed on the dial),
         act-hold (keeps a picked mode, level or option on screen until HA agrees), act-recheck (asks HA to
         read the device again when a pick hasn't shown up 1 s, and again 3 s, after its calls finished),
         remember-mode-targets (a picked mode shows its last target until the device answers), act-card (tap/hold/double tap)
```

| file | job |
|---|---|
| `src/climate-dial-card.js` | the card element: builds the parts once, runs the pipeline on each update, routes presses |
| `src/nodes/pipeline.js` | wiring only |
| `src/nodes/read-*.js` | turn one entity into plain facts |
| `src/nodes/apply-*.js` | things laid over the facts: card settings (e.g. the target step) and the user's picks still on their way (apply-holds) |
| `src/nodes/modes/*.js` | mode buttons: the climate's own modes, a Fan mode for devices with a separate fan, and a plain fan's Off / presets / speeds |
| `src/nodes/levels/*.js` | fan levels: from a combined device's speed feature, climate fan modes, or a fan entity's speeds |
| `src/nodes/options/*.js` | one file per kind of toggle: fan swing, climate swing, direction (from a combined device's feature or a fan entity), fan presets, climate presets |
| `src/nodes/pick-*.js` | current mode, colour, which face, which items to show, shortcuts, the words in the dial and on the fan button |
| `src/nodes/render/*.js` | draw and update one part of the card |
| `src/nodes/act-*.js` | what presses do |
| `src/nodes/editor/*.js` | the visual editor: schema from what the device offers, tidy config on save |
| `src/nodes/load-ha-elements.js` | makes HA load its control elements before the card draws |
| `src/nodes/sleep-before-auto.js` | shared ordering rule: a device's Sleep entry goes just before its Auto entry (purifier row, climate fan modes) |
| `src/nodes/styles.js` | all CSS |

To add a new kind of option, add one file to `src/nodes/options/` and list it in `pipeline.js`.

## Develop

```
npm install
npm test        # readers, sources, pickers and actions against made-up devices
npm run build   # bundles src/ into dist/climate-dial-card.js
```

### Checking how it looks

The card is built from Home Assistant's own controls, so only a real HA frontend shows it the way a dashboard will. `test/harness/real-ha.cjs` borrows the frontend of a test Home Assistant, draws the built card in it with the made-up devices from `test/fixtures.js`, and saves a screenshot. Nothing is sent to that Home Assistant.

```
npm run build
HA_URL=http://localhost:8123 HA_STATE=ha-state.json node test/harness/real-ha.cjs out.png
HA_URL=http://localhost:8123 HA_STATE=ha-state.json node test/harness/real-ha-air.cjs air.png   # purifiers, air quality, filter
```

`HA_STATE` is a Playwright storage-state file from a signed-in session on the test instance. Needs `playwright` installed.
