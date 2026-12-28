import { readFileSync } from "node:fs";
import path from "node:path";
import Ajv2020Module from "ajv/dist/2020.js";
import type { ErrorObject, Options as AjvOptions, ValidateFunction } from "ajv";
import addFormatsModule from "ajv-formats";
import { getGenresDir, getRepoRoot, getSchemasDir, loadRegistry } from "./registry.js";
import type {
  GameSpecDocument,
  SpecStage,
  ValidationIssue,
  ValidationResult,
} from "./types.js";

interface AjvInstance {
  addSchema(schema: Record<string, unknown>, key?: string): AjvInstance;
  getSchema(keyRef: string): ValidateFunction | undefined;
}

type AjvCtor = new (opts?: AjvOptions) => AjvInstance;
type AddFormatsFn = (ajv: AjvInstance) => AjvInstance;

const Ajv2020 = (
  (Ajv2020Module as unknown as { default?: AjvCtor }).default ??
  (Ajv2020Module as unknown as AjvCtor)
);
const addFormats = (
  (addFormatsModule as unknown as { default?: AddFormatsFn }).default ??
  (addFormatsModule as unknown as AddFormatsFn)
);

const ROOT_SCHEMA_ID = "https://gamespec.dev/schemas/gamespec.schema.json";
const REGISTRY_SCHEMA_ID = "https://gamespec.dev/schemas/genres/registry.schema.json";

export interface ValidateOptions {
  stage?: SpecStage;
}

export class GameSpecValidator {
  private readonly ajv: AjvInstance;
  private readonly rootValidate: ValidateFunction;
  private readonly registryValidate: ValidateFunction;
  private readonly genreValidators: Map<string, ValidateFunction>;

  constructor() {
    this.ajv = new Ajv2020({
      allErrors: true,
      strict: false,
      allowUnionTypes: true,
    });
    addFormats(this.ajv);

    const schemasDir = getSchemasDir();
    const genresDir = getGenresDir();
    const repoRoot = getRepoRoot();
    const registry = loadRegistry();

    const coreSchemaFiles = [
      path.join(schemasDir, "core.schema.json"),
      path.join(schemasDir, "art-direction.schema.json"),
      path.join(schemasDir, "slice.schema.json"),
      path.join(schemasDir, "proposal.schema.json"),
      path.join(schemasDir, "minigame.schema.json"),
      path.join(genresDir, "_id.schema.json"),
      path.join(genresDir, "registry.schema.json"),
    ];

    for (const filePath of coreSchemaFiles) {
      this.ajv.addSchema(readJson(filePath));
    }

    for (const entry of registry.genres) {
      const schemaFullPath = path.join(repoRoot, entry.schemaPath);
      this.ajv.addSchema(readJson(schemaFullPath));
    }

    this.ajv.addSchema(readJson(path.join(genresDir, "_map.schema.json")));
    this.ajv.addSchema(readJson(path.join(schemasDir, "gamespec.schema.json")));

    const rootFn = this.ajv.getSchema(ROOT_SCHEMA_ID);
    if (!rootFn) {
      throw new Error(`Failed to compile root schema: ${ROOT_SCHEMA_ID}`);
    }
    this.rootValidate = rootFn;

    const registryFn = this.ajv.getSchema(REGISTRY_SCHEMA_ID);
    if (!registryFn) {
      throw new Error(`Failed to compile registry schema: ${REGISTRY_SCHEMA_ID}`);
    }
    this.registryValidate = registryFn;

    this.genreValidators = new Map();
    for (const entry of registry.genres) {
      const schemaId = `https://gamespec.dev/schemas/genres/${entry.id}.schema.json`;
      const fn = this.ajv.getSchema(schemaId);
      if (!fn) {
        throw new Error(`Failed to compile genre schema: ${schemaId}`);
      }
      this.genreValidators.set(entry.id, fn);
    }
  }

  public getGenreValidator(genreId: string): ValidateFunction | undefined {
    return this.genreValidators.get(genreId);
  }

  public validateRegistry(registryData: unknown = loadRegistry()): ValidationResult {
    const valid = Boolean(this.registryValidate(registryData));
    const errors = valid
      ? []
      : (this.registryValidate.errors ?? []).map((err) => formatAjvError(err, "", "schema"));
    return {
      valid: errors.length === 0,
      effectiveStage: null,
      errors,
    };
  }

  public validate(input: unknown, options?: ValidateOptions): ValidationResult {
    const target = applyStageOverride(input, options?.stage);
    const effectiveStage = extractStage(target);
    const issues: ValidationIssue[] = [];

    const rootOk = Boolean(this.rootValidate(target));
    if (!rootOk && this.rootValidate.errors) {
      for (const err of this.rootValidate.errors) {
        if (err.keyword === "if") continue;
        const source: ValidationIssue["source"] = err.instancePath.startsWith("/mechanics/genres/")
          ? "genre"
          : "schema";
        issues.push(formatAjvError(err, "", source));
      }
    }

    if (isRecord(target)) {
      this.validateMiniGames(target, issues);
      this.validateSemantics(target, issues);
    }

    const deduped = deduplicateIssues(issues);
    return {
      valid: deduped.length === 0,
      effectiveStage,
      errors: deduped,
    };
  }

  private validateMiniGames(spec: Record<string, unknown>, issues: ValidationIssue[]): void {
    const mechanics = spec.mechanics;
    if (!isRecord(mechanics) || !Array.isArray(mechanics.miniGames)) {
      return;
    }

    mechanics.miniGames.forEach((rawMiniGame, index) => {
      if (!isRecord(rawMiniGame)) return;
      const genreId = rawMiniGame.genre;
      const config = rawMiniGame.config;
      if (typeof genreId !== "string" || !isRecord(config)) return;

      const validator = this.genreValidators.get(genreId);
      if (!validator) return;

      const ok = Boolean(validator(config));
      if (!ok && validator.errors) {
        const prefix = `/mechanics/miniGames/${index}/config`;
        for (const err of validator.errors) {
          if (err.keyword === "if") continue;
          issues.push(formatAjvError(err, prefix, "minigame"));
        }
      }
    });
  }

  private validateSemantics(spec: Record<string, unknown>, issues: ValidationIssue[]): void {
    const mechanics = isRecord(spec.mechanics) ? spec.mechanics : null;
    const genreKeys = new Set<string>(
      mechanics && isRecord(mechanics.genres) ? Object.keys(mechanics.genres) : []
    );

    if (mechanics && typeof mechanics.primaryGenre === "string") {
      if (!genreKeys.has(mechanics.primaryGenre)) {
        issues.push({
          path: "/mechanics/primaryGenre",
          keyword: "semanticPrimaryGenre",
          message: `primaryGenre "${mechanics.primaryGenre}" must exist as a key in mechanics.genres`,
          source: "semantic",
        });
      }
    }

    const miniGameIds = new Set<string>();
    if (mechanics && Array.isArray(mechanics.miniGames)) {
      mechanics.miniGames.forEach((mg, index) => {
        if (!isRecord(mg)) return;
        if (typeof mg.id === "string") {
          if (miniGameIds.has(mg.id)) {
            issues.push({
              path: `/mechanics/miniGames/${index}/id`,
              keyword: "semanticDuplicateId",
              message: `Duplicate mini-game id "${mg.id}"`,
              source: "semantic",
            });
          } else {
            miniGameIds.add(mg.id);
          }
        }
        if (isRecord(mg.durationSeconds)) {
          const { min, max } = mg.durationSeconds;
          if (typeof min === "number" && typeof max === "number" && min > max) {
            issues.push({
              path: `/mechanics/miniGames/${index}/durationSeconds`,
              keyword: "semanticRange",
              message: `durationSeconds.min (${min}) cannot exceed durationSeconds.max (${max})`,
              source: "semantic",
            });
          }
        }
      });
    }

    if (isRecord(spec.identity) && isRecord(spec.identity.sessionLengthMinutes)) {
      const { min, max } = spec.identity.sessionLengthMinutes;
      if (typeof min === "number" && typeof max === "number" && min > max) {
        issues.push({
          path: "/identity/sessionLengthMinutes",
          keyword: "semanticRange",
          message: `sessionLengthMinutes.min (${min}) cannot exceed sessionLengthMinutes.max (${max})`,
          source: "semantic",
        });
      }
    }

    const sliceIds = new Set<string>();
    if (Array.isArray(spec.slices)) {
      spec.slices.forEach((slice, sliceIndex) => {
        if (!isRecord(slice)) return;

        if (typeof slice.id === "string") {
          if (sliceIds.has(slice.id)) {
            issues.push({
              path: `/slices/${sliceIndex}/id`,
              keyword: "semanticDuplicateId",
              message: `Duplicate slice id "${slice.id}"`,
              source: "semantic",
            });
          } else {
            sliceIds.add(slice.id);
          }
        }

        const includedGenres = Array.isArray(slice.includedGenres) ? slice.includedGenres : [];
        includedGenres.forEach((genreId, gIndex) => {
          if (typeof genreId === "string" && !genreKeys.has(genreId)) {
            issues.push({
              path: `/slices/${sliceIndex}/includedGenres/${gIndex}`,
              keyword: "semanticGenreRef",
              message: `Slice references genre "${genreId}" which is not defined in mechanics.genres`,
              source: "semantic",
            });
          }
        });

        const includedMiniGames = Array.isArray(slice.includedMiniGames)
          ? slice.includedMiniGames
          : [];
        includedMiniGames.forEach((mgId, mgIndex) => {
          if (typeof mgId === "string" && !miniGameIds.has(mgId)) {
            issues.push({
              path: `/slices/${sliceIndex}/includedMiniGames/${mgIndex}`,
              keyword: "semanticMiniGameRef",
              message: `Slice references mini-game "${mgId}" which is not defined in mechanics.miniGames`,
              source: "semantic",
            });
          }
        });

        if (includedGenres.length === 0 && includedMiniGames.length === 0) {
          issues.push({
            path: `/slices/${sliceIndex}`,
            keyword: "semanticEmptySliceScope",
            message: "Slice must include at least one genre in includedGenres or one mini-game in includedMiniGames",
            source: "semantic",
          });
        }
      });
    }
  }
}

let sharedValidator: GameSpecValidator | null = null;

export function getValidator(): GameSpecValidator {
  if (!sharedValidator) {
    sharedValidator = new GameSpecValidator();
  }
  return sharedValidator;
}

export function validateSpec(spec: unknown, options?: ValidateOptions): ValidationResult {
  return getValidator().validate(spec, options);
}

export function validateSpecFile(
  filePath: string,
  options?: ValidateOptions
): { spec: GameSpecDocument; result: ValidationResult } {
  const raw = readFileSync(filePath, "utf8");
  const parsed = JSON.parse(raw) as GameSpecDocument;
  const result = validateSpec(parsed, options);
  return { spec: parsed, result };
}

function readJson(filePath: string): Record<string, unknown> {
  return JSON.parse(readFileSync(filePath, "utf8")) as Record<string, unknown>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function applyStageOverride(input: unknown, stage?: SpecStage): unknown {
  if (!stage || !isRecord(input)) {
    return input;
  }
  const existingMeta = isRecord(input.meta) ? input.meta : {};
  return {
    ...input,
    meta: {
      ...existingMeta,
      stage,
    },
  };
}

function extractStage(input: unknown): SpecStage | null {
  if (!isRecord(input) || !isRecord(input.meta)) return null;
  const s = input.meta.stage;
  if (s === "loop" || s === "slices" || s === "proposal") {
    return s;
  }
  return null;
}

function formatAjvError(
  err: ErrorObject,
  prefix: string,
  source: ValidationIssue["source"]
): ValidationIssue {
  const basePath = `${prefix}${err.instancePath || ""}`;
  let finalPath = basePath || "/";
  let message = err.message ?? "Schema validation error";

  if (err.keyword === "additionalProperties") {
    const extra = String((err.params as { additionalProperty?: string }).additionalProperty ?? "");
    if (extra) {
      finalPath = `${basePath}/${extra}`;
      message = `Unexpected property "${extra}" is not allowed`;
    }
  } else if (err.keyword === "required") {
    const missing = String((err.params as { missingProperty?: string }).missingProperty ?? "");
    if (missing) {
      finalPath = basePath ? `${basePath}/${missing}` : `/${missing}`;
      message = `Missing required property "${missing}"`;
    }
  } else if (err.keyword === "enum") {
    const allowed = (err.params as { allowedValues?: unknown[] }).allowedValues ?? [];
    const preview =
      allowed.length <= 12
        ? allowed.map((v) => JSON.stringify(v)).join(", ")
        : `${allowed.slice(0, 8).map((v) => JSON.stringify(v)).join(", ")}, ... (${allowed.length} allowed)`;
    message = `Must be one of: ${preview}`;
  } else if (err.keyword === "pattern") {
    const pattern = String((err.params as { pattern?: string }).pattern ?? "");
    message = `Does not match required pattern ${pattern}`;
  } else if (err.keyword === "oneOf") {
    message = `Must match exactly one valid schema variant at ${finalPath}`;
  }

  return {
    path: finalPath,
    keyword: err.keyword,
    message,
    source,
  };
}

function deduplicateIssues(issues: ValidationIssue[]): ValidationIssue[] {
  const seen = new Set<string>();
  const out: ValidationIssue[] = [];
  for (const issue of issues) {
    const key = `${issue.path}|${issue.keyword}|${issue.message}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(issue);
    }
  }
  return out;
}
