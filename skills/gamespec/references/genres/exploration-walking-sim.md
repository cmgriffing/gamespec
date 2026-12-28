# Exploration / Walking Sim (`exploration-walking-sim`)

- **Family:** Narrative & Atmosphere (`narrative-atmosphere`)
- **Roles:** `primary`, `overlay`
- **Example Games:** A Short Hike, Firewatch, Journey
- **Pairs Well With:** `mystery-deduction`, `platformer-3d`, `fishing-foraging`, `survival-horror`
- **Suggested Mini-Games:** `fishing-foraging`, `spatial-escape-puzzle`, `rhythm`
- **Schema:** `schemas/genres/exploration-walking-sim.schema.json`

## Stage 1: Core Loop Questions

Ask these 4 questions to define spatial curiosity, sightlines, and emotional resonance:

1. **World Topology (`worldTopology`)**: How is the space laid out to invite discovery?
   - `linear-scenic-trail` — Curated path with dramatic vantage points, gentle detours, and controlled emotional pacing.
   - `open-island-landmarks` — A Short Hike-style compact sandbox anchored by a tall central landmark visible from everywhere.
   - `layered-hub-and-vignettes` — Quiet central camp or crossroads branching into 3–5 self-contained memory spaces.
   - `recursive-impossible-spaces` — Non-Euclidean hallways or looping architecture that subtly mutates on each pass.

2. **Wayfinding Strategy (`wayfindingStrategy`)**: How do players orient themselves without heavy minimap clutter?
   - `visual-sightlines-and-landmarks` — Tall silhouettes, glowing towers, smoke plumes, and framed vistas pull the eye naturally.
   - `diegetic-compass-or-map` — Holdable paper map, brass compass, or signpost network you read in-world.
   - `audio-beacons-and-chimes` — Spatialized wind chimes, radio hums, or distant music swelling as you approach secrets.
   - `light-and-trail-breadcrumbs` — Lantern strings, worn footpaths, painted trail blazes, or firefly trails.
   - `minimal-hud-markers` — Subtle directional pips appearing only when pinged or requested.

3. **Narrative Delivery (`narrativeDelivery`)**: How does the world tell its story?
   - `environmental-props-only` — Wordless storytelling told purely through staged objects, architecture, and contrast.
   - `radio-or-companion-banter` — Firewatch-style walkie-talkie exchanges triggered by landmarks and player observations.
   - `discoverable-notes-and-audio-logs` — Letters, cassette tapes, or terminal entries rewarding curiosity off the path.
   - `visual-vignette-memories` — Stepping into echoes or silhouettes replays brief ghost tableaux of past events.
   - `interactive-object-inspection` — Picking up, rotating, and reading personal artifacts triggers concise reflections.

4. **Discovery Tool (`discoveryTool`)**: What tactile verb gives wandering an active rhythm?
   - `none-pure-observation` — Uncluttered walking, looking, and listening where atmosphere is the entire focus.
   - `camera-or-sketchbook` — Photographing or sketching wildlife, vistas, and anomalies fills a personal field journal.
   - `scanner-or-signal-tuner` — Tuning radio frequencies or pinging echo pulses reveals hidden stories and paths.
   - `flashlight-or-lantern` — Illuminating dark interiors or activating light-reactive murals and fog wards.
   - `glider-or-climbing-gear` — Expressive vertical traversal (scaling cliffs, soaring off ridges) turning terrain into a playground.

## Stage 2: Tuning & Feel Knobs

- **`landmarkCountPrototype`** (`integer`, `2..20`, default `4`): Three to five clearly differentiated landmarks (e.g., Lighthouse, Sunken Dock, Radio Tower, Overlook Cabin) make Slice 1 feel complete and memorable.
- **`traversalPace`** (`meditative-slow-walk` | `brisk-hike-with-sprint` | `expressive-climb-and-glide` | `floating-or-drifting`, default `brisk-hike-with-sprint`): Avoid agonizingly sluggish walk speeds unless intentional; brisk movement with a soft stroll toggle feels much better in playtests.
- **`environmentalInteractivity`** (`look-and-trigger-only` | `pickup-and-rotate-props` | `light-environmental-puzzles` | `reactive-flora-and-weather`, default `pickup-and-rotate-props`): Small tactile touches—rustling grass, ringing a bell, tuning a radio dial—elevate presence dramatically.
- **`atmosphereShiftCurve`** (`static-mood` | `time-of-day-progression` | `biome-zone-transitions` | `dynamic-weather-escalation` | `surreal-tone-twist`, default `time-of-day-progression`): Shifting sky color, fog density, and ambient chords across landmarks gives a short slice a full emotional arc.
- **`failStatePresence`** (`none-zero-failure` | `gentle-respawn-hazards` | `light-stamina-or-cold-nudge`, default `none-zero-failure`): Keep friction gentle so curiosity stays safe and meditative.
- **`collectibleRole`** (`none` | `optional-lore-fragments` | `unlock-traversal-upgrades` | `world-restoration-tokens`, default `optional-lore-fragments`): `unlock-traversal-upgrades` (like A Short Hike's golden feathers) turns exploration into an addictive positive feedback loop.
- **`uniqueTwist`** (`string`): Signature sensory or spatial twist (e.g., "Holding your tuning fork hums in harmony when pointed toward buried memories and shifts the world palette as you approach").
- **`notes`** (`string`): Notes on camera framing, ambient audio layers, or spatial scale.

## Quick Presets

### Preset 1: Cozy Peak-Climb Island Sandbox (A Short Hike-style)

```json
{
  "worldTopology": "open-island-landmarks",
  "wayfindingStrategy": "visual-sightlines-and-landmarks",
  "narrativeDelivery": "radio-or-companion-banter",
  "discoveryTool": "glider-or-climbing-gear",
  "landmarkCountPrototype": 5,
  "traversalPace": "expressive-climb-and-glide",
  "environmentalInteractivity": "reactive-flora-and-weather",
  "atmosphereShiftCurve": "biome-zone-transitions",
  "failStatePresence": "light-stamina-or-cold-nudge",
  "collectibleRole": "unlock-traversal-upgrades",
  "uniqueTwist": "Warm updraft vents appear near cliffs as the afternoon sun shifts, opening new glide lines back to early vistas."
}
```

### Preset 2: Atmospheric Signal-Hunting Trail (Firewatch / Oxenfree-style)

```json
{
  "worldTopology": "layered-hub-and-vignettes",
  "wayfindingStrategy": "audio-beacons-and-chimes",
  "narrativeDelivery": "discoverable-notes-and-audio-logs",
  "discoveryTool": "scanner-or-signal-tuner",
  "landmarkCountPrototype": 4,
  "traversalPace": "brisk-hike-with-sprint",
  "environmentalInteractivity": "pickup-and-rotate-props",
  "atmosphereShiftCurve": "time-of-day-progression",
  "failStatePresence": "none-zero-failure",
  "collectibleRole": "optional-lore-fragments",
  "uniqueTwist": "Tuning your handheld receiver to different frequencies reveals overlapping broadcasts from three different decades in the same spot."
}
```

## One-Shot Guardrails

- **Keep the Slice 1 world compact (60–90 seconds across end-to-end) with 3–5 unmistakable, color-contrasted landmarks** visible from the opening frame.
- **Give the player 1 active, tactile `discoveryTool`** (camera shutter, signal tuner, lantern pulse, or glide/hop) so exploring feels physically engaging even with geometric placeholder visuals.
- **Invest in atmosphere levers that are cheap in code**: layered fog/sky gradients, ambient Web Audio wind/chime drones, gentle footstep cadence, and subtle particle motes (dust, snow, fireflies).
- **Provide a crisp finale vista or summit payoff** once the player visits the key landmarks so the prototype has emotional closure.

## Common AI Prototyping Pitfalls

1. **Empty giant terrain with nothing to look at** — Generating a huge flat grid with sparse boxes creates aimless walking and boredom. *Fix:* Shrink world scale dramatically and apply the "15-second rule"—every vantage point should show an intriguing silhouette, trail marker, or interactive prop within 15 seconds of walking.
2. **Zero tactile feedback while moving or inspecting** — Floating silently across bare polygons feels like a broken camera demo, not an atmosphere game. *Fix:* Add subtle head-bob or footstep dust puffs, soft proximity-based ambient audio cues, and snappy hover/interact prompts on props.
3. **Text-box overload interrupting contemplation** — Popping up modal walls of lore every ten steps breaks immersion. *Fix:* Favor concise 1–2 line diegetic subtitles, radio chimes, or optional close-up inspection notes that never yank camera control abruptly.
4. **Getting lost with no sense of progress** — Removing all HUD cues without strong landmarks leaves players circling aimlessly. *Fix:* Frame the primary landmark directly in the opening camera sightline, add subtle trail lighting or compass bearings, and visibly change landmarks once discovered (e.g., lighting a beacon or clearing fog).
