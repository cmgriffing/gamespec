# Core Interview Playbook

Use this playbook alongside 1–4 loaded `genres/<id>.md` files to gather non-genre fields in compact thematic beats rather than raw field-by-field forms.

---

## Step 0: Pitch-First Extraction Checklist

Before asking a single question, scan the user's opening message and pre-fill everything stated or strongly implied:
- **Title / Hook** → `identity.title`, `identity.logline`, `identity.inspirations`
- **Dimension & Stack** → `technical.dimension`, `technical.framework`, `technical.targetPlatforms`
- **Genres** → `mechanics.primaryGenre`, overlay keys in `mechanics.genres`
- **Camera & Time** → `coreSystems.camera.perspective`, `coreSystems.timeModel.mode`
- **Visual Cues** → `artDirection.styleKeywords`, initial `artDirection.palette` mood

Present a tight 4–6 line confirmation summary (*"Here's what I extracted — shout if anything's off:"*) and move directly to the missing high-leverage choices.

---

## Beat 1: Identity & Core Loop

Fill gaps in `identity`:
- **Title & Logline:** What's the 1-sentence hook (*"[Genre] where you [unique verb] to [goal], except [twist]"*)?
- **Core Loop Summary:** Complete the 3–4 verb chain: *"[Act] → [Risk/Decision] → [Reward] → [Escalate/Repeat]"*.
- **Player Fantasy & Session Target:** How long should one playable session or run take (`sessionLengthMinutes`: e.g., 3–8 min arcade run, 15–25 min roguelite run, 1–3 min puzzle board)?

---

## Beat 2: Technical Runtime & Cross-Cutting Core Systems

Keep `technical` one-shot friendly for Slice 1:
- **Dimension:** `2d` | `2.5d` | `3d` | `text-ui`
- **Target Platform & Framework:**
  - *Web fastest one-shot:* `web-browser` + `canvas-2d` (zero-dep), `phaser-3` (2D arcade/platformer), `pixi-js` (crisp 2D/UI), `threejs` (3D), `react-dom` (card/puzzle/paperwork/sim).
  - *Native engines:* `godot-4`, `unity`, `love2d`.
- **Asset Strategy (`technical.assetStrategy`):** Strongly recommend `procedural-primitives` or `procedural-svg-canvas` for Slice 1 so the prototype can be generated and played immediately without broken art paths. Save `custom-hand-crafted-assets` for `artDirection.targetVisuals`.

Declare cross-cutting systems **once** in `coreSystems`:
- **Camera (`coreSystems.camera`):** `perspective` (`side-view`, `top-down`, `top-down-angled`, `isometric`, `first-person`, `third-person-follow`, `third-person-fixed`, `fixed-screen`, `ui-board`, `split-screen`) + `behavior` (`static`, `follow-tight`, `follow-lookahead`, `room-snap`, `rail-scroll`, `free-pan-zoom`, `orbit`).
- **Time Model (`coreSystems.timeModel`):** `mode` (`real-time`, `real-time-with-pause`, `turn-based-strict`, `turn-based-simultaneous`, `active-time-bar`, `beat-synced`, `idle-tick`, `hybrid`) + `pacing` (`frantic`, `brisk`, `deliberate`, `cozy`, `alternating`).
- **Controls (`coreSystems.controls`):** `primaryInput` + minimal `actionMap[]` (3–6 core actions with bindings and optional `feelNote`).
- **Multiplayer (`coreSystems.multiplayer`, optional):** Omit or set `mode: "single-player"` unless co-op/versus/async is central to Slice 1.

### Stage 2 Additions (`slices` & `proposal`)
- **Game Feel (`coreSystems.gameFeel` — REQUIRED at Stage 2+):**
  - `responsiveness`: Crisp arcade snap vs. weighty animation commitment.
  - `feedbackChannels`: Pick 2–4 concrete cues (e.g., `hitstop`, `micro-screenshake`, `hit-flash`, `knockback-impulse`, `particle-burst`, `chromatic-pulse`).
  - Optional numeric targets: `hitstopMs` (30–90ms), `inputBufferMs` (80–150ms), `screenShakeIntensity`.
- **Audio (`coreSystems.audio`, recommended at Stage 2+):** For web prototypes, `web-audio-synth` (procedural beeps/thuds) gives immediate feel with zero external audio files.

---

## Beat 3: Art Direction & Visual Critique Board

Even throwaway prototypes feel 3x better with deliberate color hierarchy:
- **Palette (`artDirection.palette`):** Propose 4–7 exact 6-digit hex colors (`background`, `surface`, `primary`, `secondary`, `accent`, `hazard`, `text`) that guarantee strong contrast (`>= 4.5:1` for `text` vs `background`, distinct silhouette separation for `primary` player vs `hazard` danger).
- **Style Keywords:** 3–5 concrete visual anchors (avoid generic "cool/nice" — use terms like *"crisp-neon-vector"*, *"sun-bleached-cel"*, *"tactile-risograph"*, *"CRT-phosphor"*).
- **Prototype Visuals (`prototypeVisuals` — Stage 1 required):** How the one-shot prototype stays readable using primitives/SVG (`renderingStyle`, `readabilityRules[]`, `placeholderShapes`).
- **Target Visuals (`targetVisuals` — Stage 2+ required):** What the polished game should look like (`renderingStyle`, `assetPipeline`, `animationGoals`, `uiStyle`).
- **Moodboard (`moodboard[]`, recommended Stage 2–3):** Reference titles, screenshots, or local SVG/PNG sketches (`imagePath` or `imageUrl`) paired with explicit **`take[]`** (what to adopt) and **`avoid[]`** (what clichés or visual noise to reject).

---

## Beat 4: Playable Slices & Hypotheses

Design Slice 1 as a **laser-focused fun proof**:
- `id`: kebab-case slug (e.g., `core-loop`, `tether-movement`, `vault-hack-minigame`)
- `purpose`: One sentence naming the exact risk or joy this slice validates.
- `includedGenres` / `includedMiniGames`: Keep Slice 1 to 1–2 genres (and 0–1 mini-games).
- `outOfScope` (recommended Stage 1, **required Stage 2+**): Name 3–6 temptations explicitly banned from this slice (e.g., *"No save/load menu"*, *"No meta-progression shop"*, *"No custom sprite sheets"*).
- `hypotheses[]` (recommended Stage 1, **required Stage 2+**): 1–3 falsifiable questions with observable `passCriteria` (e.g., *"Does chaining 3 grapple swings feel thrilling without getting stuck on corners?"* / *"Playtesters voluntarily replay 3+ times and chain swings within 60 seconds."*).

---

## Stage 3 Promotion Beat (`proposal`)

Run `gamespec validate <spec> --stage proposal` first so you only ask for missing fields!

1. **Design Pillars (`proposal.pillars`):** 2–5 sharp non-negotiable trade-off rules (e.g., *"Momentum Is Armor — slowing down is always riskier than committing forward"*).
2. **Target Audience (`proposal.targetAudience`):** `primarySegment`, `playerMotivations[]`, `comparableTitles[]`, `accessibilityNotes`.
3. **Narrative & World (`proposal.narrativeAndWorld`):**
   - Ask first: *"Does this game need narrative/worldbuilding, or is it an abstract/mechanics-first game?"*
   - If abstract/mechanics-only, use the explicit opt-out: `{ "notApplicable": true, "reason": "..." }`.
   - Otherwise capture `premise`, `setting`, `tone`, optional `storyDelivery`, `keyFactionsOrCharacters[]`, `worldRules[]`.
4. **Progression Arc (`proposal.progressionArc`):** `onboarding` (first 2 minutes), `midGame` (mastery & escalation), `endGameOrReplayability`, `estimatedPlaytime`.
5. **Scope & Milestones (`proposal.scopeAndMilestones`):** `teamAssumptions`, 2–4 `milestones[]` (`name`, `goal`, `exitCriteria[]`, `targetDuration`), and `nonGoals[]`.
6. **Risks (`proposal.risks`):** 2–5 top gameplay, technical, or scope risks (`risk`, `severity`, `mitigation`).
