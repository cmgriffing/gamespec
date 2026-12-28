import { describe, expect, it } from "vitest";
import { auditSpec } from "../src/auditor.js";
import { createStarterSpec } from "../src/starter.js";

describe("One-shot readiness auditor", () => {
  it("passes cleanly on a lean procedural starter spec", () => {
    const spec = createStarterSpec({ genre: "deckbuilder", stage: "loop" });
    const audit = auditSpec(spec);

    expect(audit.valid).toBe(true);
    expect(audit.passed).toBe(true);
    expect(audit.hasWarnings).toBe(false);
    expect(audit.checks.every((c) => c.status === "pass")).toBe(true);
  });

  it("flags custom-hand-crafted-assets and excessive Slice 1 genre/mini-game coupling", () => {
    const spec = createStarterSpec({ genre: "deckbuilder", stage: "loop" });
    spec.technical.assetStrategy = "custom-hand-crafted-assets";
    spec.mechanics.genres["roguelike-roguelite"] = {
      runStructure: "branching-node-map",
      metaProgression: "unlock-pool-only",
      rewardDraftModel: "pick-one-of-three",
      permadeathScope: "full-run-reset",
    };
    spec.mechanics.genres["dice-slot-engine"] = {
      engineType: "dice-allocation-pool",
      mitigationMechanics: ["reroll-charges"],
      symbolCustomization: "paint-or-forge-die-faces",
      pushYourLuckPenalty: "bust-loses-turn-score",
    };
    spec.mechanics.genres["inventory-packing"] = {
      gridDimensions: { columns: 6, rows: 5 },
      itemShapes: "polyominoes-tetris",
      rotationAllowed: true,
    };
    spec.mechanics.miniGames = [
      {
        id: "vault-hack",
        name: "Vault Hack",
        genre: "lockpicking-hacking",
        trigger: "Open sealed vault",
        durationSeconds: { min: 10, max: 20 },
        frequency: "once-per-run",
        stakes: { success: "Rare relic", failure: "Alarm wave" },
        optionalInMainLoop: true,
        config: {
          mechanism: "timing-ring-lock",
          pressureSource: "trace-countdown",
          failureConsequence: "trigger-alarm-or-alert",
        },
      },
      {
        id: "pond-break",
        name: "Pond Break",
        genre: "fishing-foraging",
        trigger: "Camp rest spot",
        durationSeconds: { min: 15, max: 25 },
        frequency: "between-runs",
        stakes: { success: "Heal tonic", failure: "No catch" },
        optionalInMainLoop: true,
        config: {
          catchMechanism: "tension-bar-reel",
          biteTell: "bobber-dip-and-splash",
          rarityTiers: 3,
        },
      },
      {
        id: "haggle-stall",
        name: "Black Market Haggle",
        genre: "haggling-shop",
        trigger: "Enter merchant stall",
        durationSeconds: { min: 15, max: 30 },
        frequency: "between-runs",
        stakes: { success: "30% discount", failure: "Shop closes" },
        optionalInMainLoop: true,
        config: {
          pricingMechanism: "turn-based-counter-offer",
          customerSignalModel: "patience-bar-and-barks",
          marketDynamics: "static-base-values",
          walkoutConsequence: "lose-sale-only",
        },
      },
    ];
    spec.slices[0]!.includedGenres = [
      "deckbuilder",
      "roguelike-roguelite",
      "dice-slot-engine",
      "inventory-packing",
    ];
    spec.slices[0]!.includedMiniGames = ["vault-hack", "pond-break", "haggle-stall"];

    const audit = auditSpec(spec);
    expect(audit.valid).toBe(true);
    expect(audit.hasWarnings).toBe(true);

    const assetCheck = audit.checks.find((c) => c.id.startsWith("slice-assets-"));
    expect(assetCheck?.status).toBe("warn");
    expect(assetCheck?.recommendation).toMatch(/procedural/i);

    const couplingCheck = audit.checks.find((c) => c.id.startsWith("slice-coupling-"));
    expect(couplingCheck?.status).toBe("warn");
    expect(couplingCheck?.message).toContain("4 genre(s) and 3 mini-game(s)");
  });

  it("warns when Stage 1 slices omit outOfScope or hypotheses", () => {
    const spec = createStarterSpec({ genre: "deckbuilder", stage: "loop" });
    delete spec.slices[0]!.outOfScope;
    delete spec.slices[0]!.hypotheses;

    const audit = auditSpec(spec);
    expect(audit.valid).toBe(true);
    expect(audit.checks.find((c) => c.id.startsWith("slice-out-of-scope-"))?.status).toBe("warn");
    expect(audit.checks.find((c) => c.id.startsWith("slice-hypotheses-"))?.status).toBe("warn");
  });

  it("fails audit when text vs background palette contrast is unreadable (< 1.5:1)", () => {
    const spec = createStarterSpec({ genre: "deckbuilder", stage: "loop" });
    spec.artDirection.palette.background = "#111111";
    spec.artDirection.palette.text = "#161616";

    const audit = auditSpec(spec);
    expect(audit.valid).toBe(true);
    expect(audit.passed).toBe(false);
    expect(audit.checks.find((c) => c.id === "palette-text-contrast")?.status).toBe("fail");
  });

  it("fails immediately when spec is schema-invalid", () => {
    const audit = auditSpec({ meta: { stage: "loop" } });
    expect(audit.valid).toBe(false);
    expect(audit.passed).toBe(false);
    expect(audit.checks[0]?.status).toBe("fail");
  });
});
