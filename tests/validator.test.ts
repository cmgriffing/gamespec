import path from "node:path";
import { describe, expect, it } from "vitest";
import { getRepoRoot } from "../src/registry.js";
import { createStarterSpec } from "../src/starter.js";
import { validateSpec, validateSpecFile } from "../src/validator.js";

const EXAMPLES_DIR = path.join(getRepoRoot(), "examples");

describe("GameSpec Ajv Draft 2020-12 & Semantic Validator", () => {
  it("validates all three Neon Tether progressive stage examples", () => {
    for (const file of [
      "loop-neon-tether.gamespec.json",
      "slices-neon-tether.gamespec.json",
      "proposal-neon-tether.gamespec.json",
    ]) {
      const { result } = validateSpecFile(path.join(EXAMPLES_DIR, file));
      expect(result.errors, `Errors in ${file}`).toEqual([]);
      expect(result.valid, `${file} should be valid`).toBe(true);
    }
  });

  it("rejects unknown top-level and nested properties (additionalProperties: false)", () => {
    const spec = createStarterSpec({ genre: "platformer-2d", stage: "loop" }) as unknown as Record<string, unknown>;
    (spec.identity as Record<string, unknown>).targetPlatformTypo = "web";
    spec.bogusTopLevel = 123;

    const result = validateSpec(spec);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.path === "/identity/targetPlatformTypo")).toBe(true);
    expect(result.errors.some((e) => e.path === "/bogusTopLevel")).toBe(true);
  });

  it("enforces Stage 2 (slices) required fields when stage is slices or overridden via --stage", () => {
    const loopSpec = createStarterSpec({ genre: "platformer-2d", stage: "loop" });
    delete loopSpec.slices[0]!.outOfScope;
    delete loopSpec.slices[0]!.hypotheses;

    // Valid at Stage 1 loop
    expect(validateSpec(loopSpec).valid).toBe(true);

    // Fails when previewing Stage 2 slices
    const preview = validateSpec(loopSpec, { stage: "slices" });
    expect(preview.valid).toBe(false);
    expect(preview.effectiveStage).toBe("slices");
    const paths = preview.errors.map((e) => e.path);
    expect(paths).toContain("/coreSystems/gameFeel");
    expect(paths).toContain("/artDirection/targetVisuals");
    expect(paths).toContain("/slices/0/outOfScope");
    expect(paths).toContain("/slices/0/hypotheses");
  });

  it("enforces Stage 3 (proposal) and accepts explicit non-narrative opt-out", () => {
    const loopSpec = createStarterSpec({ genre: "grid-match-puzzle", stage: "loop" });
    const preview = validateSpec(loopSpec, { stage: "proposal" });
    expect(preview.valid).toBe(false);
    expect(preview.errors.some((e) => e.path === "/proposal")).toBe(true);

    const abstractProposal = createStarterSpec({ genre: "grid-match-puzzle", stage: "proposal" });
    abstractProposal.proposal!.narrativeAndWorld = {
      notApplicable: true,
      reason: "Abstract score-attack arcade puzzle",
    };
    const validRes = validateSpec(abstractProposal);
    expect(validRes.errors).toEqual([]);
    expect(validRes.valid).toBe(true);

    // Omitting both narrative content and notApplicable: true fails
    const brokenProposal = structuredClone(abstractProposal);
    (brokenProposal.proposal as unknown as Record<string, unknown>).narrativeAndWorld = {
      notApplicable: false,
    };
    const brokenRes = validateSpec(brokenProposal);
    expect(brokenRes.valid).toBe(false);
    expect(brokenRes.errors.some((e) => e.path.startsWith("/proposal/narrativeAndWorld"))).toBe(true);
  });

  it("validates blended multi-genre specs and points directly to invalid secondary genre fields", () => {
    const spec = createStarterSpec({ genre: "platformer-2d", stage: "loop" });
    spec.mechanics.genres.deckbuilder = {
      acquisitionModel: "not-a-valid-enum",
      resourceSystem: "per-turn-energy",
      discardPolicy: "discard-all-at-turn-end",
      deckCycleBehavior: "reshuffle-discard-unlimited",
    };

    const res = validateSpec(spec);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.path === "/mechanics/genres/deckbuilder/acquisitionModel")).toBe(true);
  });

  it("dynamically validates embedded mini-game configs against their declared genre schema", () => {
    const spec = createStarterSpec({ genre: "top-down-action", stage: "loop" });
    spec.mechanics.miniGames = [
      {
        id: "camp-fishing",
        name: "Camp Pond Fishing",
        genre: "fishing-foraging",
        trigger: "Interact with dock between delves",
        durationSeconds: { min: 15, max: 30 },
        frequency: "between-runs",
        stakes: { success: "Cookable buff fish", failure: "Bait lost" },
        optionalInMainLoop: true,
        config: {
          // Missing required catchMechanism, biteTell, rarityTiers
          uniqueTwist: "Ghost fish bite only during lightning flashes",
        },
      },
    ];

    const res = validateSpec(spec);
    expect(res.valid).toBe(false);
    expect(
      res.errors.some((e) => e.path.startsWith("/mechanics/miniGames/0/config/") && e.source === "minigame")
    ).toBe(true);
  });

  it("supports the custom genre escape hatch under strict validation", () => {
    const spec = createStarterSpec({ genre: "custom", stage: "loop" });
    spec.mechanics.genres.custom = {
      archetypeName: "Magnetic Polarity Sculptor",
      coreVerb: "Flip magnetic poles on floating debris to sling orbits into gates",
      loopSummary: "Flip polarity -> build orbital chain -> launch through resonance ring",
      rules: [
        "Same polarity repels; opposite polarity snaps into orbit",
        "Chains of 3+ debris multiply gate score exponentially",
      ],
      uniqueTwist: "Your own body has two independently flippable hemispheres.",
    };
    const res = validateSpec(spec);
    expect(res.errors).toEqual([]);
    expect(res.valid).toBe(true);
  });

  it("rejects malformed hex colors in artDirection.palette", () => {
    const spec = createStarterSpec({ genre: "platformer-2d", stage: "loop" });
    spec.artDirection.palette.accent = "bright-pink";

    const res = validateSpec(spec);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.path === "/artDirection/palette/accent")).toBe(true);
  });

  it("enforces cross-field semantic integrity checks", () => {
    // 1. primaryGenre missing from mechanics.genres
    const missingPrimary = createStarterSpec({ genre: "roguelike-roguelite", stage: "loop" });
    missingPrimary.mechanics.primaryGenre = "fps";
    const res1 = validateSpec(missingPrimary);
    expect(res1.valid).toBe(false);
    expect(res1.errors.some((e) => e.path === "/mechanics/primaryGenre" && e.source === "semantic")).toBe(true);

    // 2. Slice referencing undeclared mini-game ID and undeclared genre ID
    const badSliceRefs = createStarterSpec({ genre: "top-down-action", stage: "loop" });
    badSliceRefs.slices[0]!.includedMiniGames = ["missing-id"];
    badSliceRefs.slices[0]!.includedGenres = ["top-down-action", "stealth"];
    const res2 = validateSpec(badSliceRefs);
    expect(res2.valid).toBe(false);
    expect(res2.errors.some((e) => e.path === "/slices/0/includedMiniGames/0" && e.source === "semantic")).toBe(true);
    expect(res2.errors.some((e) => e.path === "/slices/0/includedGenres/1" && e.source === "semantic")).toBe(true);

    // 3. Duplicate slice IDs and mini-game IDs
    const dupIds = createStarterSpec({ genre: "top-down-action", stage: "loop" });
    dupIds.slices.push(structuredClone(dupIds.slices[0]!));
    const res3 = validateSpec(dupIds);
    expect(res3.valid).toBe(false);
    expect(res3.errors.some((e) => e.path === "/slices/1/id" && e.keyword === "semanticDuplicateId")).toBe(true);

    // 4. Mini-game-only isolated slice is valid
    const miniGameOnly = createStarterSpec({ genre: "top-down-action", stage: "loop" });
    miniGameOnly.mechanics.miniGames = [
      {
        id: "vault-bypass",
        name: "Vault Bypass",
        genre: "lockpicking-hacking",
        trigger: "Door panel",
        durationSeconds: { min: 10, max: 20 },
        frequency: "once-per-run",
        stakes: { success: "Open vault", failure: "Alarm" },
        optionalInMainLoop: true,
        config: {
          mechanism: "timing-ring-lock",
          pressureSource: "trace-countdown",
          failureConsequence: "trigger-alarm-or-alert",
        },
      },
    ];
    miniGameOnly.slices.push({
      id: "vault-minigame",
      name: "Slice 2: Vault Bypass",
      purpose: "Test vault mini-game feel in isolation.",
      stageTarget: "slices",
      includedGenres: [],
      includedMiniGames: ["vault-bypass"],
      status: "planned",
    });
    const res4 = validateSpec(miniGameOnly);
    expect(res4.errors).toEqual([]);
    expect(res4.valid).toBe(true);
  });
});
