import { getGenreById, loadGenreSchema } from "./registry.js";
import type { GameSpecDocument, SpecStage } from "./types.js";

export interface StarterOptions {
  genre?: string;
  stage?: SpecStage;
  title?: string;
}

export function createStarterSpec(options: StarterOptions = {}): GameSpecDocument {
  const genreId = options.genre ?? "platformer-2d";
  const stage: SpecStage = options.stage ?? "loop";
  const entry = getGenreById(genreId);
  if (!entry) {
    throw new Error(`Unknown genre "${genreId}". Run \`gamespec list-genres\` to see valid IDs.`);
  }

  const genreSchema = loadGenreSchema(genreId);
  const genreConfig = synthesizeConfigFromSchema(genreSchema, entry.name);
  const today = new Date().toISOString().slice(0, 10);
  const title = options.title ?? `Untitled ${entry.name} Prototype`;

  const dimension = inferDimension(genreId);
  const perspective = inferPerspective(genreId, dimension);
  const timeMode = inferTimeMode(genreId);
  const framework = dimension === "3d" ? "threejs" : "canvas-2d";

  const baseSpec: GameSpecDocument = {
    $schema: "./schemas/gamespec.schema.json",
    meta: {
      schemaVersion: "1.0.0",
      stage,
      revision: 1,
      createdAt: today,
      updatedAt: today,
      tags: Array.from(new Set([entry.family, genreId])),
    },
    identity: {
      title,
      logline: `A focused ${entry.name.toLowerCase()} prototype exploring ${entry.summary.toLowerCase()}`,
      coreLoopSummary: `Engage core ${entry.name.toLowerCase()} verb -> read escalating challenge -> earn score/build reward -> push deeper`,
      inspirations: entry.exampleGames.slice(0, 2),
      sessionLengthMinutes: { min: 3, max: 10 },
    },
    technical: {
      dimension,
      targetPlatforms: ["web-browser"],
      framework,
      language: "typescript",
      assetStrategy: "procedural-primitives",
      targetFps: 60,
      persistence: "none",
      constraints: [
        "Zero external image or audio dependencies for Slice 1",
        "Instant one-key restart for rapid playtest iteration",
      ],
    },
    coreSystems: {
      camera: {
        perspective,
        behavior: perspective === "ui-board" || perspective === "fixed-screen" ? "static" : "follow-tight",
      },
      timeModel: {
        mode: timeMode,
        pacing: timeMode.startsWith("turn-based") ? "deliberate" : "brisk",
      },
      controls: {
        primaryInput: perspective === "ui-board" ? "mouse-only" : "keyboard-mouse",
        actionMap: [
          { action: "Primary Move / Select", binding: "WASD / Arrow Keys or Left Click" },
          { action: "Primary Action", binding: "Space / Left Click" },
          { action: "Quick Restart", binding: "R" },
        ],
      },
    },
    artDirection: {
      palette: {
        background: "#0F172A",
        surface: "#1E293B",
        primary: "#38BDF8",
        secondary: "#A78BFA",
        accent: "#F59E0B",
        hazard: "#F43F5E",
        text: "#F8FAFC",
      },
      styleKeywords: ["crisp-geometric", "high-contrast", "readable-silhouettes"],
      prototypeVisuals: {
        renderingStyle: "Clean geometric shapes rendered on a dark slate canvas with subtle glow cues.",
        readabilityRules: [
          "Player entity always uses bright cyan (#38BDF8) with crisp outline",
          "Lethal hazards and threats strictly use crimson (#F43F5E)",
          "Collectibles and interactive goals highlight in warm amber (#F59E0B)",
        ],
        placeholderShapes: "Geometric primitives (capsules, triangles, rings) with directional velocity trails.",
      },
    },
    mechanics: {
      primaryGenre: genreId,
      genres: {
        [genreId]: genreConfig,
      },
    },
    slices: [
      {
        id: "core-loop",
        name: "Slice 1: Core Loop Proof",
        purpose: `Validate that the core ${entry.name.toLowerCase()} loop feels responsive and immediately replayable.`,
        stageTarget: "loop",
        includedGenres: [genreId],
        includedMiniGames: [],
        outOfScope: [
          "Title screen, settings menu, and save/load persistence",
          "Custom hand-crafted sprites or audio tracks",
          "Meta-progression shops and late-game content trees",
        ],
        hypotheses: [
          {
            id: "h1",
            question: `Does the core ${entry.name.toLowerCase()} verb feel crisp and compelling within 60 seconds?`,
            passCriteria: "Playtesters voluntarily restart at least 3 times and understand the risk/reward loop without text tutorials.",
            status: "untested",
          },
        ],
        status: "planned",
      },
    ],
  };

  if (stage === "slices" || stage === "proposal") {
    baseSpec.coreSystems.gameFeel = {
      responsiveness: "Crisp low-latency response with clear anticipation and payoff frames.",
      feedbackChannels: ["hitstop", "micro-screenshake", "hit-flash", "particle-burst"],
      hitstopMs: 45,
      screenShakeIntensity: "subtle",
      inputBufferMs: 100,
    };
    baseSpec.coreSystems.audio = {
      prototypeApproach: "web-audio-synth",
      musicMood: "Minimal rhythmic pulse that builds during peak moments",
      keySfxEvents: ["primary-action", "success-chime", "hazard-hit", "restart"],
    };
    baseSpec.artDirection.targetVisuals = {
      renderingStyle: "Stylized high-contrast vector/sprite direction preserving Slice 1 silhouette clarity.",
      assetPipeline: "Vector/SVG or pixel sprite pipeline with procedural shader lighting and particle polish.",
      animationGoals: ["Expressive anticipation frames", "Snappy impact squash-and-stretch"],
      uiStyle: "Minimal diegetic indicators and crisp tabular numeric counters.",
    };
    baseSpec.artDirection.lightingAndMood = {
      atmosphere: "Focused high-contrast studio showcase lighting with vibrant focal accents.",
      lightingModel: "bloom-emissive",
    };
  }

  if (stage === "proposal") {
    baseSpec.proposal = {
      pillars: [
        {
          name: "Immediate Readability",
          description: "Every threat, opportunity, and state change is legible in under half a second without walls of text.",
        },
        {
          name: "Tight Risk-Reward Loop",
          description: "Pushing deeper into danger always yields crisp, meaningful mechanical advantages.",
        },
      ],
      targetAudience: {
        primarySegment: `Fans of ${entry.exampleGames.slice(0, 2).join(" and ")} seeking tight 5-15 minute sessions.`,
        playerMotivations: ["Skill mastery", "Experimentation", "Quick replayable runs"],
        comparableTitles: entry.exampleGames,
      },
      narrativeAndWorld: {
        notApplicable: true,
        reason: "Starter proposal scaffold defaults to mechanics-first opt-out; replace with setting/premise if narrative-driven.",
      },
      progressionArc: {
        onboarding: "Player learns core verbs through a safe 30-second opening challenge with immediate feedback.",
        midGame: "Escalating hazard combinations and build synergies test mastery of the primary twist.",
        endGameOrReplayability: "Score chasing, higher difficulty modifiers, and run variety keep sessions fresh.",
        estimatedPlaytime: "2-5 hours of replayable sessions",
      },
      scopeAndMilestones: {
        teamAssumptions: "Solo developer / small indie team iterating via prototype slices.",
        milestones: [
          {
            name: "M1: Validated Core Slice",
            goal: "Prove the primary mechanic and feel parameters via playtesting.",
            exitCriteria: ["Slice 1 hypotheses marked validated", "Core feel tuning locked"],
            targetDuration: "1-2 weeks",
          },
          {
            name: "M2: Vertical Slice & Target Visuals",
            goal: "Integrate target art direction, synthesized/final audio, and progression loop.",
            exitCriteria: ["Complete 10-minute vertical slice playable end-to-end"],
            targetDuration: "3-4 weeks",
          },
        ],
        nonGoals: ["Online live-service infrastructure", "Open-world filler content"],
      },
      risks: [
        {
          risk: "Core loop feels repetitive after the first few minutes of play.",
          severity: "medium",
          mitigation: "Validate escalation pacing in Slice 1 before investing in target visuals or content volume.",
        },
      ],
    };
  }

  return baseSpec;
}

function synthesizeConfigFromSchema(
  schema: Record<string, unknown>,
  genreName: string
): Record<string, unknown> {
  const properties = (schema.properties ?? {}) as Record<string, Record<string, unknown>>;
  const required = (schema.required ?? []) as string[];
  const config: Record<string, unknown> = {};

  for (const key of required) {
    const propSchema = properties[key];
    if (!propSchema) continue;
    config[key] = synthesizeValue(propSchema, key, genreName);
  }

  if ("uniqueTwist" in properties && !("uniqueTwist" in config)) {
    config.uniqueTwist = `Signature ${genreName.toLowerCase()} twist to be sharpened after Slice 1 playtesting.`;
  }

  return config;
}

function synthesizeValue(
  schema: Record<string, unknown>,
  key: string,
  genreName: string
): unknown {
  if ("default" in schema) {
    return structuredClone(schema.default);
  }
  if ("const" in schema) {
    return structuredClone(schema.const);
  }
  if (Array.isArray(schema.enum) && schema.enum.length > 0) {
    return schema.enum[0];
  }

  const type = Array.isArray(schema.type) ? schema.type[0] : schema.type;

  if (type === "boolean") {
    return true;
  }
  if (type === "integer" || type === "number") {
    const min = typeof schema.minimum === "number" ? schema.minimum : 1;
    const max = typeof schema.maximum === "number" ? schema.maximum : min + 10;
    const exclusiveMin = typeof schema.exclusiveMinimum === "number" ? schema.exclusiveMinimum + 1 : null;
    const base = exclusiveMin !== null ? Math.max(min, exclusiveMin) : min;
    return Math.min(base, max);
  }
  if (type === "array") {
    const minItems = typeof schema.minItems === "number" ? Math.max(1, schema.minItems) : 1;
    const itemSchema = (schema.items ?? { type: "string" }) as Record<string, unknown>;
    const items: unknown[] = [];
    if (Array.isArray(itemSchema.enum) && itemSchema.enum.length > 0) {
      for (let i = 0; i < Math.min(minItems, itemSchema.enum.length); i++) {
        items.push(itemSchema.enum[i]);
      }
      return items;
    }
    for (let i = 0; i < minItems; i++) {
      items.push(synthesizeValue(itemSchema, `${key}-${i + 1}`, genreName));
    }
    return items;
  }
  if (type === "object") {
    const props = (schema.properties ?? {}) as Record<string, Record<string, unknown>>;
    const req = (schema.required ?? []) as string[];
    const obj: Record<string, unknown> = {};
    for (const childKey of req) {
      if (props[childKey]) {
        obj[childKey] = synthesizeValue(props[childKey], childKey, genreName);
      }
    }
    return obj;
  }

  // String fallback respecting pattern and minLength
  const pattern = typeof schema.pattern === "string" ? schema.pattern : "";
  if (pattern.includes("#[0-9A-Fa-f]{6}")) {
    return "#38BDF8";
  }
  if (pattern.includes("[a-z0-9]")) {
    return "starter-entry";
  }
  const minLen = typeof schema.minLength === "number" ? schema.minLength : 3;
  const candidate = `Starter ${key} definition for ${genreName}`;
  return candidate.length >= minLen ? candidate : candidate.padEnd(minLen, ".");
}

function inferDimension(genreId: string): "2d" | "2.5d" | "3d" | "text-ui" {
  if (genreId === "platformer-3d" || genreId === "fps" || genreId === "third-person-action") {
    return "3d";
  }
  if (
    genreId === "visual-novel" ||
    genreId === "interactive-fiction" ||
    genreId === "inspection-paperwork" ||
    genreId === "word-trivia" ||
    genreId === "idle-incremental"
  ) {
    return "text-ui";
  }
  return "2d";
}

function inferPerspective(genreId: string, dimension: string): string {
  if (genreId === "fps") return "first-person";
  if (genreId === "third-person-action" || genreId === "platformer-3d") return "third-person-follow";
  if (
    genreId === "platformer-2d" ||
    genreId === "metroidvania" ||
    genreId === "fighting" ||
    genreId === "beat-em-up" ||
    genreId === "endless-runner"
  ) {
    return "side-view";
  }
  if (
    dimension === "text-ui" ||
    genreId === "deckbuilder" ||
    genreId === "card-battler" ||
    genreId === "dice-slot-engine" ||
    genreId === "board-tabletop" ||
    genreId === "grid-match-puzzle" ||
    genreId === "inventory-packing" ||
    genreId === "haggling-shop" ||
    genreId === "timing-bar-qte"
  ) {
    return "ui-board";
  }
  return "top-down";
}

function inferTimeMode(genreId: string): string {
  if (genreId === "rhythm") return "beat-synced";
  if (genreId === "idle-incremental") return "idle-tick";
  if (
    genreId === "turn-based-tactics" ||
    genreId === "turn-based-rpg" ||
    genreId === "4x-grand-strategy" ||
    genreId === "deckbuilder" ||
    genreId === "card-battler" ||
    genreId === "dice-slot-engine" ||
    genreId === "board-tabletop" ||
    genreId === "sokoban-logic-puzzle" ||
    genreId === "word-trivia" ||
    genreId === "visual-novel" ||
    genreId === "interactive-fiction" ||
    genreId === "mystery-deduction"
  ) {
    return "turn-based-strict";
  }
  return "real-time";
}
