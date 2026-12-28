export type SpecStage = "loop" | "slices" | "proposal";

export type GenreFamilyId =
  | "action-movement"
  | "arcade-vehicle-sports"
  | "strategy-tactics"
  | "rpg-runs-risk"
  | "narrative-atmosphere"
  | "puzzle-card-dice-board"
  | "sim-sandbox-management"
  | "social-minigame"
  | "custom";

export type GenreRole = "primary" | "overlay" | "mini-game";

export interface GenreFamilyInfo {
  id: GenreFamilyId;
  name: string;
  description: string;
}

export interface GenreRegistryEntry {
  id: string;
  name: string;
  family: GenreFamilyId;
  roles: GenreRole[];
  summary: string;
  exampleGames: string[];
  pairsWellWith: string[];
  suggestedMiniGames: string[];
  schemaPath: string;
  guidePath: string;
}

export interface GenreRegistry {
  $schema?: string;
  version: string;
  families: GenreFamilyInfo[];
  genres: GenreRegistryEntry[];
}

export interface GameSpecMeta {
  schemaVersion: string;
  stage: SpecStage;
  revision: number;
  createdAt?: string;
  updatedAt?: string;
  authors?: string[];
  tags?: string[];
}

export interface GameSpecIdentity {
  title: string;
  workingCodename?: string;
  logline: string;
  elevatorPitch?: string;
  coreLoopSummary: string;
  playerFantasy?: string;
  inspirations?: string[];
  sessionLengthMinutes?: {
    min: number;
    max: number;
  };
}

export type AssetStrategy =
  | "procedural-primitives"
  | "procedural-svg-canvas"
  | "mixed-placeholder"
  | "licensed-asset-pack"
  | "custom-hand-crafted-assets";

export interface GameSpecTechnical {
  dimension: "2d" | "2.5d" | "3d" | "text-ui";
  targetPlatforms: string[];
  framework: string;
  language?: string;
  assetStrategy: AssetStrategy;
  targetFps?: number;
  resolution?: {
    width: number;
    height: number;
    scaling?: "letterbox" | "responsive" | "pixel-perfect" | "stretch";
  };
  persistence?: "none" | "local-storage" | "save-file" | "cloud";
  constraints?: string[];
}

export interface GameSpecActionBinding {
  action: string;
  binding: string;
  feelNote?: string;
}

export interface GameSpecCoreSystems {
  camera: {
    perspective: string;
    behavior?: string;
    notes?: string;
  };
  timeModel: {
    mode: string;
    pacing?: string;
    timeScaleMechanics?: string[];
    notes?: string;
  };
  controls: {
    primaryInput: string;
    actionMap: GameSpecActionBinding[];
    accessibilityOptions?: string[];
  };
  gameFeel?: {
    responsiveness: string;
    feedbackChannels: string[];
    hitstopMs?: number;
    screenShakeIntensity?: "none" | "subtle" | "punchy" | "heavy";
    inputBufferMs?: number;
    notes?: string;
  };
  audio?: {
    prototypeApproach: "silent" | "web-audio-synth" | "sfx-placeholders" | "full-audio";
    musicMood?: string;
    keySfxEvents?: string[];
    notes?: string;
  };
  multiplayer?: {
    mode: string;
    minPlayers?: number;
    maxPlayers?: number;
    networkModel?: string;
    notes?: string;
  };
}

export interface GameSpecPalette {
  background: string;
  surface?: string;
  primary: string;
  secondary?: string;
  accent: string;
  hazard?: string;
  text: string;
}

export interface GameSpecMoodboardItem {
  title: string;
  source: string;
  imagePath?: string;
  imageUrl?: string;
  take: string[];
  avoid: string[];
  notes?: string;
}

export interface GameSpecArtDirection {
  palette: GameSpecPalette;
  styleKeywords: string[];
  prototypeVisuals: {
    renderingStyle: string;
    readabilityRules: string[];
    placeholderShapes?: string;
  };
  targetVisuals?: {
    renderingStyle: string;
    assetPipeline: string;
    animationGoals?: string[];
    uiStyle?: string;
  };
  typography?: {
    displayFont?: string;
    bodyFont?: string;
    monoFont?: string;
    notes?: string;
  };
  lightingAndMood?: {
    atmosphere: string;
    lightingModel?: string;
    moodShifts?: string;
  };
  moodboard?: GameSpecMoodboardItem[];
}

export interface GameSpecMiniGame {
  id: string;
  name: string;
  genre: string;
  trigger: string;
  durationSeconds: {
    min: number;
    max: number;
  };
  frequency: string;
  stakes: {
    success: string;
    failure: string;
  };
  optionalInMainLoop: boolean;
  config: Record<string, unknown>;
  notes?: string;
}

export interface GameSpecMechanics {
  primaryGenre: string;
  genres: Record<string, Record<string, unknown>>;
  blendingNotes?: string;
  miniGames?: GameSpecMiniGame[];
}

export interface GameSpecHypothesis {
  id?: string;
  question: string;
  passCriteria: string;
  status: "untested" | "validated" | "invalidated" | "revised";
  notes?: string;
}

export interface GameSpecIteration {
  rev: number;
  date: string;
  feedback: string;
  specChanges: string[];
  verdict: "continue" | "pivot" | "validated" | "cut";
}

export interface GameSpecSlice {
  id: string;
  name: string;
  purpose: string;
  stageTarget: SpecStage;
  includedGenres: string[];
  includedMiniGames?: string[];
  runtimeOverride?: {
    dimension?: "2d" | "2.5d" | "3d" | "text-ui";
    framework?: string;
    assetStrategy?: AssetStrategy;
    notes?: string;
  };
  outOfScope?: string[];
  hypotheses?: GameSpecHypothesis[];
  iterations?: GameSpecIteration[];
  status: "planned" | "prototyping" | "playtesting" | "validated" | "pivoted" | "cut";
  notes?: string;
}

export type GameSpecNarrativeAndWorld =
  | {
      notApplicable: true;
      reason: string;
    }
  | {
      notApplicable?: false;
      premise: string;
      setting: string;
      tone: string;
      storyDelivery?: string;
      keyFactionsOrCharacters?: string[];
      worldRules?: string[];
    };

export interface GameSpecProposal {
  pillars: Array<{
    name: string;
    description: string;
  }>;
  targetAudience: {
    primarySegment: string;
    playerMotivations: string[];
    comparableTitles?: string[];
    accessibilityNotes?: string;
  };
  narrativeAndWorld: GameSpecNarrativeAndWorld;
  progressionArc: {
    onboarding: string;
    midGame: string;
    endGameOrReplayability: string;
    estimatedPlaytime?: string;
  };
  scopeAndMilestones: {
    teamAssumptions: string;
    milestones: Array<{
      name: string;
      goal: string;
      exitCriteria: string[];
      targetDuration?: string;
    }>;
    nonGoals?: string[];
  };
  risks: Array<{
    risk: string;
    severity: "low" | "medium" | "high";
    mitigation: string;
  }>;
}

export interface GameSpecDocument {
  $schema?: string;
  meta: GameSpecMeta;
  identity: GameSpecIdentity;
  technical: GameSpecTechnical;
  coreSystems: GameSpecCoreSystems;
  artDirection: GameSpecArtDirection;
  mechanics: GameSpecMechanics;
  slices: GameSpecSlice[];
  proposal?: GameSpecProposal;
}

export interface ValidationIssue {
  path: string;
  keyword: string;
  message: string;
  source: "schema" | "genre" | "minigame" | "semantic";
}

export interface ValidationResult {
  valid: boolean;
  effectiveStage: SpecStage | null;
  errors: ValidationIssue[];
}

export type AuditSeverity = "pass" | "warn" | "fail";

export interface AuditCheck {
  id: string;
  status: AuditSeverity;
  path?: string;
  message: string;
  recommendation?: string;
}

export interface AuditResult {
  valid: boolean;
  passed: boolean;
  hasWarnings: boolean;
  validation: ValidationResult;
  checks: AuditCheck[];
}
