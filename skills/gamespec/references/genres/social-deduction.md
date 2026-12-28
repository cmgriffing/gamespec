# Social Deduction (`social-deduction`)

- **Family:** Social & Micro/Mini-Game (`social-minigame`)
- **Roles:** `primary`, `overlay`
- **Example Games:** Among Us, Town of Salem, Gnosia
- **Pairs Well With:** `mystery-deduction`, `visual-novel`, `party-microgames`, `stealth`
- **Suggested Mini-Games:** `lockpicking-hacking`, `inspection-paperwork`, `timing-bar-qte`, `party-microgames`
- **Schema:** `schemas/genres/social-deduction.schema.json`

Hidden roles, asymmetric objectives, task execution, and timed deliberation rounds where players weigh alibis, behavioral tells, and role claims before casting a vote.

## Stage 1: Core Loop Questions

1. **What is the faction asymmetry?** (`factionStructure`)
   - `informed-minority-vs-majority`: A small hidden team knows each other; the larger crew does not (Among Us / Werewolf).
   - `multi-faction-with-neutrals`: Crew vs. traitors plus wildcards like Jester or Survivor with personal win goals.
   - `hidden-traitor-coop`: Everyone works against a shared environmental threat while 1–2 saboteurs subtly undermine progress.
   - `one-vs-all-hunt`: A single apex shapeshifter or mole evading detection by a full roster.
   - `rotating-secret-allegiance`: Allegiances can shift mid-match via infection, bribery, or card swaps.

2. **How do action and deliberation alternate?** (`roundStructure`)
   - `free-roam-plus-meetings`: Real-time map movement interrupted by body reports or emergency buttons.
   - `strict-day-night-cycles`: Structured Night abilities followed by Day discussion and voting (Town of Salem / Gnosia).
   - `timed-task-waves-with-votes`: Short task sprints automatically followed by mandatory tribunal votes.
   - `structured-debate-rounds`: Pure statement/accusation/defense turns without spatial walking.

3. **What concrete evidence keeps voting logical instead of random?** (`evidenceSource`)
   - `spatial-alibi-and-sightlines`: Who was seen near which room, vents, or security logs.
   - `role-ability-investigations`: Seer/Detective scans, watcher logs, and role claim contradictions.
   - `task-progress-and-sabotage`: Visual task bars, sabotaged stations, and audit logs.
   - `statement-contradictions`: Tracked claims, alibi logs, and trust/suspicion statements (Gnosia style).
   - `hybrid-tasks-and-abilities`: Both physical task completion and special investigative roles.

4. **How do votes resolve elimination?** (`eliminationRule`)
   - `plurality-vote-with-skip`: Highest vote count is exiled unless Skip wins or ties occur.
   - `majority-threshold-vote`: Requires >50% of living voters to confirm an exile.
   - `accusation-trial-duel`: Top accused enters a short defense phase followed by Guilty/Innocent ballot.
   - `exile-on-ties-prevented`: Any tie automatically triggers a no-exile round.
   - `point-deduction-no-elimination`: Suspects lose influence/trust points rather than getting knocked out early.

## Stage 2: Tuning & Feel Knobs

- **`roleRevealOnElimination`** (`full-role` | `alignment-only` | `hidden-until-end` | `last-will-only`, default `alignment-only`): Revealing alignment gives immediate feedback on whether the group deduced correctly; hiding it amplifies paranoia.
- **`impostorRatio`** (`number`, 0.1–0.45, default `0.25`): Roughly 1 traitor per 4–5 participants keeps matches balanced across 3–5 voting rounds.
- **`discussionSeconds`** (`integer`, 15–300, default `60`): Keeps debate punchy; for AI-driven solo prototypes, use 20–45s or turn-capped exchanges instead of long dead clocks.
- **`sabotageOrDisruptionAvailable`** (`boolean`, default `true`): Forces innocent players to split up or rush crisis spots, creating alibi gaps.
- **`eliminatedPlayerRole`** (`ghost-tasks` | `spectator-only` | `haunt-abilities` | `reassigned-minor-role`, default `ghost-tasks`): Prevents round-1 victims from disengaging.
- **`botSimulationSupport`** (`none-human-only` | `ai-suspects-single-player` | `fill-empty-seats`, default `ai-suspects-single-player`): Crucial for one-shot prototyping—lets a single playtester immediately test bluffing and deduction against AI personas without spinning up a live lobby.
- **`emergencyMeetingCapPerPlayer`** (`integer`, 0–5, default `1`): Stops griefing or stalling via constant button presses.
- **`uniqueTwist`** (`string`): Signature deception hook (e.g., truth-serum meter that also reveals the interrogator's role, or limited oxygen forcing rapid votes).

## Quick Presets

### Preset 1: Solo AI-Driven Shipboard Debate (Gnosia-Style Slice)
```json
{
  "factionStructure": "informed-minority-vs-majority",
  "roundStructure": "strict-day-night-cycles",
  "evidenceSource": "statement-contradictions",
  "eliminationRule": "plurality-vote-with-skip",
  "roleRevealOnElimination": "alignment-only",
  "impostorRatio": 0.25,
  "discussionSeconds": 45,
  "sabotageOrDisruptionAvailable": false,
  "eliminatedPlayerRole": "spectator-only",
  "botSimulationSupport": "ai-suspects-single-player",
  "emergencyMeetingCapPerPlayer": 0,
  "uniqueTwist": "Each suspect carries a deterministic personality trait (blunt, paranoid, loyal) that warps how they react when accused."
}
```

### Preset 2: Top-Down Sabotage & Task Station
```json
{
  "factionStructure": "hidden-traitor-coop",
  "roundStructure": "free-roam-plus-meetings",
  "evidenceSource": "hybrid-tasks-and-abilities",
  "eliminationRule": "exile-on-ties-prevented",
  "roleRevealOnElimination": "full-role",
  "impostorRatio": 0.2,
  "discussionSeconds": 60,
  "sabotageOrDisruptionAvailable": true,
  "eliminatedPlayerRole": "ghost-tasks",
  "botSimulationSupport": "fill-empty-seats",
  "emergencyMeetingCapPerPlayer": 1,
  "uniqueTwist": "Security cameras only record silhouettes unless power is routed from the reactor, creating deliberate blind spots."
}
```

## One-Shot Guardrails

- **Default Slice 1 to `ai-suspects-single-player` with 6–8 participants and 3 roles max** (Crew, Impostor, 1 Investigator). Networking, voice chat, and 15-role rosters will sink a prototype before the core deduction loop is testable.
- **Give players structured claim buttons** (`Accuse`, `Defend`, `Claim Role`, `Share Alibi`, `Stay Quiet`) rather than freeform text parsing so AI agents and humans operate on the exact same legible state machine.
- **Limit spatial maps to 4–6 interconnected rooms** with clear sightlines and 2–3 instant micro-tasks if using `free-roam-plus-meetings`.
- **Keep matches under 4 minutes** so playtesters can run 3–5 rounds back-to-back and verify that both Innocent and Impostor roles feel winnable.

## Common AI Prototyping Pitfalls

1. **Random-voting bots with no memory:** AI agents that pick targets via `Math.random()` destroy deduction because players cannot read motives or form coalitions. *Fix:* Maintain a simple `trustMatrix[speaker][target]` updated deterministically whenever someone accuses, defends, or contradicts a verified claim.
2. **No concrete evidence trail:** If innocent players have zero sightings, scan results, or task logs, every vote degrades into blind coin flips. *Fix:* Guarantee at least 1–2 verifiable facts enter the table every round (room proximity logs, task meter delta, or investigator scan).
3. **Impostor bots exposing themselves on turn 1:** Naive bots immediately defend their partner or fabricate impossible room alibis. *Fix:* Give impostor bots a "blend-in" heuristic that votes with the herd unless their partner is about to hit majority, plus valid neighbor-room alibi selection.
4. **UI burying the claim history:** Players forget who claimed Detective or who accused whom two rounds ago. *Fix:* Render a persistent compact Claim & Vote Ledger right beside the suspect portraits.
