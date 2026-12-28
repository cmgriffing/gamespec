# Rhythm (`rhythm`)

- **Family:** `action-movement` (Action & Movement)
- **Roles:** `primary`, `overlay`, `mini-game`
- **Example Games:** Crypt of the NecroDancer, Rhythm Heaven, Spin Rhythm XD
- **Pairs Well With:** `platformer-2d`, `dungeon-crawler`, `bullet-hell-shmup`, `fighting`
- **Suggested Mini-Games:** `timing-bar-qte`, `party-microgames`, `crafting-forging`
- **Schema:** `schemas/genres/rhythm.schema.json`

## Stage 1: Core Loop Questions

Define note telegraphing, track/verb architecture, timing strictness, and failure stakes:

1. **Note Presentation (`notePresentation`)** — How are upcoming beats communicated ahead of the hit moment?
   - `scrolling-note-highway`: Notes glide down lanes toward a fixed judgement line (Guitar Hero / DDR / osu!mania).
   - `radial-approach-circles`: Concentric rings contract onto target nodes or center beat markers (osu! / Muse Dash).
   - `beat-synced-world-actions`: Subtle bottom beat pulse paired with bobbing world entities where movement and attacks execute on the beat (Crypt of the NecroDancer / Hi-Fi RUSH).
   - `audio-call-and-response`: Minimal UI—musical phrases and rhythmic character cues prompt timed responses (Rhythm Heaven).
2. **Chart / Track Model (`chartTrackModel`)** — How many parallel rhythm channels or verbs does the player juggle?
   - `single-beat-tap`: One button mastered through syncopation, holds, and tempo tricks (Rhythm Doctor / One-button Rhythm Heaven).
   - `two-lane-dual`: Clean left/right or high/low two-button alternating flow (Muse Dash / Taiko).
   - `four-lane-highway`: Classic 4-key (`D F J K` / arrows) pattern reading with chords and streams.
   - `directional-world-verbs`: Cardinal moves or combat actions gated by the beat clock (Crypt of the NecroDancer).
   - `continuous-spin-track`: Analog wheel/cursor tracking slides, flicks, and spins (Spin Rhythm XD).
3. **Judgement Strictness (`judgementStrictness`)** — How tight should the timing groove feel?
   - `forgiving-groove`: Wide windows prioritizing flow state and accessibility—great for hybrid action-rhythm games.
   - `standard-arcade`: Distinct `PERFECT` / `GOOD` / `MISS` tiers rewarding tight precision while forgiving slight drift.
   - `strict-precision`: Narrow accuracy windows designed for dedicated rhythm score-chasers.
4. **Fail Condition (`failCondition`)** — How do mistakes affect song survival?
   - `health-gauge-drain`: Misses drain a lifeline bar that recovers on streaks; hitting zero ends the track early.
   - `no-fail-grade-chase`: Always finish the song and compete for S/A/B accuracy grades and Full Combo medals.
   - `streak-break-penalty-only`: Offbeat inputs drop the score/damage multiplier without aborting play (ideal for `overlay` rhythm hybrids).
   - `sudden-death-miss`: Single miss resets the phase immediately for intense arcade mastery.

## Stage 2: Tuning & Feel Knobs

Precision clock math, readable telegraph lead, and latency calibration are mandatory for real rhythm feel:

- **`bpmRange`** (`{ min: 40–300, max: 40–300 }`, default `{ min: 95, max: 145 }`): `105–132 BPM` (`454–571ms` per beat) is the ideal prototype sweet spot—energetic, groovy, and comfortably readable.
- **`perfectWindowMs`** (`15–120`, default `45`): Half-window (`+/- ms`) around the exact beat timestamp. Use `40–55ms` for crisp arcade feel, `60–85ms` for forgiving action-rhythm hybrids.
- **`goodWindowMs`** (`35–220`, default `105`): Outer half-window preserving combo streaks (`95–130ms` standard; must always exceed `perfectWindowMs`).
- **`visualTelegraphLeadBeats`** (`0.5–8`, default `2`): Gives eyes `2–4` full beats of approach time before hitting the target line so reading feels proactive rather than panicked.
- **`streakMultiplierCap`** (`1–16`, default `8`): Drives escalating audio/visual hype layers (e.g., extra synth track layers fading in at `x4` and `x8`).
- **`audioOffsetCalibrationMs`** (`-250–250`, default `0`): Essential user-tunable nudge (`-5ms / +5ms` buttons) to compensate for Bluetooth headphones or display lag.
- **`offbeatActionRule`** (`ignore-no-penalty`, `break-combo-multiplier`, `stumble-miss-damage`, `reduced-power-action`, default `break-combo-multiplier`): Prevents players from cheesing charts by mashing keys continuously between beats.
- **`uniqueTwist` / `notes`**: Document standout hooks (e.g., live beat-grid dungeon combat, polyrhythmic boss shifts, or dynamic synth stem layering tied to streak).

## Quick Presets

### Crisp 4-Lane Synth Highway (Arcade-style)

```json
{
  "notePresentation": "scrolling-note-highway",
  "chartTrackModel": "four-lane-highway",
  "judgementStrictness": "standard-arcade",
  "failCondition": "no-fail-grade-chase",
  "bpmRange": { "min": 110, "max": 136 },
  "perfectWindowMs": 45,
  "goodWindowMs": 105,
  "visualTelegraphLeadBeats": 3,
  "streakMultiplierCap": 8,
  "audioOffsetCalibrationMs": 0,
  "offbeatActionRule": "break-combo-multiplier",
  "uniqueTwist": "Every x4 streak tier unlocks a live procedural Web Audio synth harmony layer that drops out smoothly if your combo breaks."
}
```

### Beat-Gated Action Overlay (Crypt of the NecroDancer-style)

```json
{
  "notePresentation": "beat-synced-world-actions",
  "chartTrackModel": "directional-world-verbs",
  "judgementStrictness": "forgiving-groove",
  "failCondition": "streak-break-penalty-only",
  "bpmRange": { "min": 108, "max": 128 },
  "perfectWindowMs": 70,
  "goodWindowMs": 140,
  "visualTelegraphLeadBeats": 2,
  "streakMultiplierCap": 4,
  "audioOffsetCalibrationMs": 0,
  "offbeatActionRule": "stumble-miss-damage",
  "uniqueTwist": "World floor tiles pulse in a checkerboard wave on every beat; moving on-beat maintains a gold-and-damage groove multiplier while enemies telegraph their next step one beat early."
}
```

## One-Shot Guardrails

- **Track Scope:** Ship **1 self-contained 60–75 second procedural Web Audio track** (synthesized kick, snare, hi-hat, bassline, and lead melody scheduled cleanly on `AudioContext.currentTime`)—zero external MP3 loading needed for Slice 1!
- **Chart Authoring:** Define the beat chart as a clean declarative array of `{ beat, lane, type }` entries (40–80 notes with deliberate phrase repetition and a brief climax chorus) rather than random noise.
- **Immediate Sync UX:** Show an unmistakable pulsing beat bar, crisp `PERFECT` / `GOOD` / `MISS` floating judgements (plus subtle `EARLY` / `LATE` arrows!), live combo multiplier, and a simple `+/- 10ms` offset calibration toggle right on the HUD.
- **Zero-Asset Juice:** Scale/pulse arena borders, background grid, and judgement receptors directly to `beatPhase` (`0..1`) so the entire screen breathes with the music.

## Common AI Prototyping Pitfalls

1. **Driving Music & Notes Off `setInterval` or `requestAnimationFrame` `dt`:** Accumulated frame-delta drift causes visual notes and audio beats to desynchronize by 150ms+ within 30 seconds, ruining the entire game. *Fix:* Anchor EVERYTHING to the hardware audio clock (`songTimeSec = audioCtx.currentTime - songStartTime - offsetSec`), compute exact note positions directly from `(noteTimeSec - songTimeSec)`, and lookahead-schedule Web Audio synth beats ~100ms ahead!
2. **Evaluating Inputs Only Against Visual Pixel Position:** Checking if a note's Y coordinate overlaps a box couples timing fairness to scroll speed and frame rate. *Fix:* Always judge inputs in pure milliseconds: `deltaMs = (inputAudioTimeSec - noteTargetTimeSec) * 1000`, matching against `perfectWindowMs` and `goodWindowMs`.
3. **Unmusical Random Note Placement:** Placing notes on arbitrary fractional timestamps makes the chart feel disconnected from the beat. *Fix:* Snap every chart note to musical subdivisions (`quarter = 1.0`, `eighth = 0.5`, occasional `sixteenth = 0.25`) aligned to actual percussive or melodic accents in the backing synth track.
4. **Silent Keypresses With No Tactile Confirmation:** Waiting for the next scheduled beat with no instant response makes input feel laggy. *Fix:* Trigger an immediate crisp visual receptor flash + subtle percussion tick (or harmonic hit chime on success / dull thud on miss) directly on keydown.
5. **Browser Autoplay Lock Freezing the Clock:** Initializing `AudioContext` before a user gesture leaves `audioCtx.currentTime` stuck at `0`, freezing all notes at spawn. *Fix:* Start/resume `AudioContext` strictly inside the explicit "PRESS START / CLICK TO PLAY" user gesture handler and kick off a clear 4-beat count-in ("1 - 2 - 3 - 4!") before the first active note.
