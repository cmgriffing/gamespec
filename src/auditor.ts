import { contrastRatio, formatContrastBadge } from "./render/contrast.js";
import { validateSpec } from "./validator.js";
import type {
  AuditCheck,
  AuditResult,
  GameSpecDocument,
  GameSpecSlice,
} from "./types.js";

const PROCEDURAL_STRATEGIES = new Set(["procedural-primitives", "procedural-svg-canvas"]);

export function auditSpec(input: unknown): AuditResult {
  const validation = validateSpec(input);
  if (!validation.valid) {
    return {
      valid: false,
      passed: false,
      hasWarnings: false,
      validation,
      checks: [
        {
          id: "schema-valid",
          status: "fail",
          path: "/",
          message: `Specification has ${validation.errors.length} validation error(s).`,
          recommendation: "Run `gamespec validate` and resolve all schema/semantic errors before auditing readiness.",
        },
      ],
    };
  }

  const spec = input as GameSpecDocument;
  const checks: AuditCheck[] = [
    {
      id: "schema-valid",
      status: "pass",
      path: "/",
      message: `Spec passes Draft 2020-12 and semantic validation at stage "${spec.meta.stage}".`,
    },
  ];

  // 1. Check Slice 1 / loop slice asset strategy
  const loopSlices = getInitialLoopSlices(spec);
  for (const { slice, index } of loopSlices) {
    const strategy = slice.runtimeOverride?.assetStrategy ?? spec.technical.assetStrategy;
    const targetPath = slice.runtimeOverride?.assetStrategy
      ? `/slices/${index}/runtimeOverride/assetStrategy`
      : "/technical/assetStrategy";

    if (PROCEDURAL_STRATEGIES.has(strategy)) {
      checks.push({
        id: `slice-assets-${slice.id}`,
        status: "pass",
        path: targetPath,
        message: `Slice "${slice.id}" uses procedural asset strategy "${strategy}" (one-shot friendly).`,
      });
    } else if (strategy === "custom-hand-crafted-assets") {
      checks.push({
        id: `slice-assets-${slice.id}`,
        status: "warn",
        path: targetPath,
        message: `Slice "${slice.id}" depends on "custom-hand-crafted-assets" during initial loop prototyping.`,
        recommendation:
          'Switch Slice 1 to "procedural-primitives" or "procedural-svg-canvas" and document final art ambitions under artDirection.targetVisuals.',
      });
    } else {
      checks.push({
        id: `slice-assets-${slice.id}`,
        status: "warn",
        path: targetPath,
        message: `Slice "${slice.id}" relies on external placeholder/licensed assets ("${strategy}").`,
        recommendation:
          'Prefer "procedural-primitives" or "procedural-svg-canvas" for Slice 1 so AI prototyping has zero broken asset paths.',
      });
    }
  }

  // 2. Check outOfScope boundaries across slices
  spec.slices.forEach((slice, index) => {
    const outCount = slice.outOfScope?.length ?? 0;
    if (outCount === 0) {
      checks.push({
        id: `slice-out-of-scope-${slice.id}`,
        status: "warn",
        path: `/slices/${index}/outOfScope`,
        message: `Slice "${slice.id}" has no explicit outOfScope guardrails.`,
        recommendation:
          "List 3-5 explicitly excluded features (e.g., save menus, meta-progression, custom sprites) to stop one-shot scope creep.",
      });
    } else {
      checks.push({
        id: `slice-out-of-scope-${slice.id}`,
        status: "pass",
        path: `/slices/${index}/outOfScope`,
        message: `Slice "${slice.id}" declares ${outCount} explicit outOfScope boundary item(s).`,
      });
    }
  });

  // 3. Check testable hypotheses across slices
  spec.slices.forEach((slice, index) => {
    const hypotheses = slice.hypotheses ?? [];
    if (hypotheses.length === 0) {
      checks.push({
        id: `slice-hypotheses-${slice.id}`,
        status: "warn",
        path: `/slices/${index}/hypotheses`,
        message: `Slice "${slice.id}" defines no falsifiable playtest hypotheses.`,
        recommendation:
          "Add 1-3 hypotheses with observable passCriteria so playtesting yields clear keep/pivot decisions.",
      });
    } else {
      const vague = hypotheses.filter((h) => h.passCriteria.trim().length < 15);
      if (vague.length > 0) {
        checks.push({
          id: `slice-hypotheses-${slice.id}`,
          status: "warn",
          path: `/slices/${index}/hypotheses`,
          message: `Slice "${slice.id}" has ${vague.length} hypothesis passCriteria that may be too brief to falsify objectively.`,
          recommendation:
            "Make passCriteria concrete and observable (e.g., player actions, timing windows, voluntary replays).",
        });
      } else {
        checks.push({
          id: `slice-hypotheses-${slice.id}`,
          status: "pass",
          path: `/slices/${index}/hypotheses`,
          message: `Slice "${slice.id}" defines ${hypotheses.length} testable playtest hypothesis/hypotheses.`,
        });
      }
    }
  });

  // 4. Check Slice 1 genre + mini-game coupling cap (> 3 total triggers warning)
  for (const { slice, index } of loopSlices) {
    const genreCount = slice.includedGenres.length;
    const miniGameCount = slice.includedMiniGames?.length ?? 0;
    const totalModules = genreCount + miniGameCount;

    if (totalModules > 3) {
      checks.push({
        id: `slice-coupling-${slice.id}`,
        status: "warn",
        path: `/slices/${index}`,
        message: `Slice "${slice.id}" couples ${genreCount} genre(s) and ${miniGameCount} mini-game(s) (${totalModules} total > recommended cap of 3).`,
        recommendation:
          "Split Slice 1 into isolated loop slices (e.g., prove the primary loop first, then prototype secondary overlays or mini-games in Slice 2+).",
      });
    } else {
      checks.push({
        id: `slice-coupling-${slice.id}`,
        status: "pass",
        path: `/slices/${index}`,
        message: `Slice "${slice.id}" couples ${totalModules} module(s) (${genreCount} genre, ${miniGameCount} mini-game) within the <= 3 one-shot cap.`,
      });
    }
  }

  // 5. Check art palette contrast (text vs background + primary/hazard readability)
  const { palette } = spec.artDirection;
  const textBgRatio = contrastRatio(palette.text, palette.background);
  if (textBgRatio < 1.5) {
    checks.push({
      id: "palette-text-contrast",
      status: "fail",
      path: "/artDirection/palette/text",
      message: `Text (${palette.text}) vs background (${palette.background}) contrast is unreadable (${formatContrastBadge(textBgRatio)}).`,
      recommendation: "Choose a palette.text color achieving at least 4.5:1 WCAG AA contrast against palette.background.",
    });
  } else if (textBgRatio < 4.5) {
    checks.push({
      id: "palette-text-contrast",
      status: "warn",
      path: "/artDirection/palette/text",
      message: `Text (${palette.text}) vs background (${palette.background}) contrast is below WCAG AA (${formatContrastBadge(textBgRatio)}).`,
      recommendation: "Increase luminance separation between palette.text and palette.background to at least 4.5:1.",
    });
  } else {
    checks.push({
      id: "palette-text-contrast",
      status: "pass",
      path: "/artDirection/palette/text",
      message: `Text vs background contrast passes WCAG (${formatContrastBadge(textBgRatio)}).`,
    });
  }

  const primaryBgRatio = contrastRatio(palette.primary, palette.background);
  if (primaryBgRatio < 3.0) {
    checks.push({
      id: "palette-primary-contrast",
      status: "warn",
      path: "/artDirection/palette/primary",
      message: `Primary focal color (${palette.primary}) has low contrast against background (${palette.background}) (${formatContrastBadge(primaryBgRatio)}).`,
      recommendation: "Aim for >= 3.0:1 non-text contrast so player silhouettes read instantly in geometric prototypes.",
    });
  } else {
    checks.push({
      id: "palette-primary-contrast",
      status: "pass",
      path: "/artDirection/palette/primary",
      message: `Primary focal color stands out cleanly from background (${formatContrastBadge(primaryBgRatio)}).`,
    });
  }

  if (palette.hazard) {
    const hazardPrimaryRatio = contrastRatio(palette.hazard, palette.primary);
    if (palette.hazard.toLowerCase() === palette.primary.toLowerCase() || hazardPrimaryRatio < 1.3) {
      checks.push({
        id: "palette-hazard-separation",
        status: "warn",
        path: "/artDirection/palette/hazard",
        message: `Hazard (${palette.hazard}) is visually too close to primary (${palette.primary}).`,
        recommendation: "Differentiate hazard and primary colors strongly in hue and luminance so threats pop immediately.",
      });
    } else {
      checks.push({
        id: "palette-hazard-separation",
        status: "pass",
        path: "/artDirection/palette/hazard",
        message: `Hazard (${palette.hazard}) is clearly separated from primary (${palette.primary}).`,
      });
    }
  }

  // 6. Action map focus for loop stage
  const actionCount = spec.coreSystems.controls.actionMap.length;
  if (spec.meta.stage === "loop" && actionCount > 8) {
    checks.push({
      id: "controls-action-count",
      status: "warn",
      path: "/coreSystems/controls/actionMap",
      message: `Stage 1 loop defines ${actionCount} control bindings (can bloat initial prototyping).`,
      recommendation: "Trim Slice 1 controls to the 3-6 load-bearing verbs that power the core loop.",
    });
  }

  const hasFails = checks.some((c) => c.status === "fail");
  const hasWarnings = checks.some((c) => c.status === "warn");

  return {
    valid: true,
    passed: !hasFails,
    hasWarnings,
    validation,
    checks,
  };
}

function getInitialLoopSlices(
  spec: GameSpecDocument
): Array<{ slice: GameSpecSlice; index: number }> {
  const results: Array<{ slice: GameSpecSlice; index: number }> = [];
  spec.slices.forEach((slice, index) => {
    if (index === 0 || slice.stageTarget === "loop") {
      results.push({ slice, index });
    }
  });
  return results;
}
