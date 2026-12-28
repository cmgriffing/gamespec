import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getGenresDir, getRepoRoot, getSkillDir, loadRegistry } from "../src/registry.js";
import { createStarterSpec } from "../src/starter.js";
import { GameSpecValidator } from "../src/validator.js";

const EXPECTED_FAMILY_COUNTS: Record<string, number> = {
  "action-movement": 14,
  "arcade-vehicle-sports": 5,
  "strategy-tactics": 5,
  "rpg-runs-risk": 6,
  "narrative-atmosphere": 7,
  "puzzle-card-dice-board": 10,
  "sim-sandbox-management": 9,
  "social-minigame": 8,
  custom: 1,
};

describe("Genre catalog 65-module parity", () => {
  const repoRoot = getRepoRoot();
  const genresDir = getGenresDir();
  const guidesDir = path.join(getSkillDir(), "references", "genres");
  const registry = loadRegistry(true);
  const registeredIds = registry.genres.map((g) => g.id);
  const registeredIdSet = new Set(registeredIds);
  const validator = new GameSpecValidator();

  it("validates registry.json against registry.schema.json with 65 unique modules", () => {
    const res = validator.validateRegistry(registry);
    expect(res.errors).toEqual([]);
    expect(res.valid).toBe(true);
    expect(registry.genres).toHaveLength(65);
    expect(registeredIdSet.size).toBe(65);

    const familyCounts: Record<string, number> = {};
    for (const genre of registry.genres) {
      familyCounts[genre.family] = (familyCounts[genre.family] ?? 0) + 1;
    }
    expect(familyCounts).toEqual(EXPECTED_FAMILY_COUNTS);
  });

  it("matches _id.schema.json enum and _map.schema.json properties 1-to-1", () => {
    const idSchema = JSON.parse(
      readFileSync(path.join(genresDir, "_id.schema.json"), "utf8")
    ) as { enum: string[] };
    const mapSchema = JSON.parse(
      readFileSync(path.join(genresDir, "_map.schema.json"), "utf8")
    ) as { additionalProperties: boolean; properties: Record<string, { $ref: string }> };

    expect(new Set(idSchema.enum)).toEqual(registeredIdSet);
    expect(idSchema.enum).toHaveLength(65);

    expect(mapSchema.additionalProperties).toBe(false);
    expect(new Set(Object.keys(mapSchema.properties))).toEqual(registeredIdSet);
    for (const id of registeredIds) {
      expect(mapSchema.properties[id]?.$ref).toBe(`./${id}.schema.json`);
    }
  });

  it("has 100% file parity across schemas/genres/*.schema.json and references/genres/*.md with zero orphans", () => {
    const schemaFiles = readdirSync(genresDir)
      .filter((f) => f.endsWith(".schema.json") && !f.startsWith("_") && f !== "registry.schema.json")
      .map((f) => f.replace(/\.schema\.json$/, ""));

    const guideFiles = readdirSync(guidesDir)
      .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
      .map((f) => f.replace(/\.md$/, ""));

    expect(new Set(schemaFiles)).toEqual(registeredIdSet);
    expect(new Set(guideFiles)).toEqual(registeredIdSet);

    for (const entry of registry.genres) {
      expect(entry.schemaPath).toBe(`schemas/genres/${entry.id}.schema.json`);
      expect(entry.guidePath).toBe(`skills/gamespec/references/genres/${entry.id}.md`);
      expect(existsSync(path.join(repoRoot, entry.schemaPath))).toBe(true);
      expect(existsSync(path.join(repoRoot, entry.guidePath))).toBe(true);
    }
  });

  it("lists every registered module in skills/gamespec/references/genres/_index.md", () => {
    const indexContent = readFileSync(path.join(guidesDir, "_index.md"), "utf8");
    for (const entry of registry.genres) {
      expect(indexContent).toContain(`\`${entry.id}\``);
      expect(indexContent).toContain(`(${`./${entry.id}.md`})`);
    }
  });

  it("verifies all pairsWellWith and suggestedMiniGames point to valid registered IDs", () => {
    for (const entry of registry.genres) {
      for (const pairId of entry.pairsWellWith) {
        expect(registeredIdSet.has(pairId), `${entry.id}.pairsWellWith contains unknown "${pairId}"`).toBe(true);
      }
      for (const mgId of entry.suggestedMiniGames) {
        expect(registeredIdSet.has(mgId), `${entry.id}.suggestedMiniGames contains unknown "${mgId}"`).toBe(true);
      }
    }
  });

  it("verifies every genre schema enforces Draft 2020-12, additionalProperties:false, 2-5 required fields, and uniqueTwist", () => {
    for (const entry of registry.genres) {
      const schema = JSON.parse(
        readFileSync(path.join(repoRoot, entry.schemaPath), "utf8")
      ) as {
        $schema?: string;
        $id?: string;
        additionalProperties?: boolean;
        required?: string[];
        properties?: Record<string, unknown>;
      };

      expect(schema.$schema, `${entry.id} $schema`).toBe("https://json-schema.org/draft/2020-12/schema");
      expect(schema.$id, `${entry.id} $id`).toBe(`https://gamespec.dev/schemas/genres/${entry.id}.schema.json`);
      expect(schema.additionalProperties, `${entry.id} additionalProperties`).toBe(false);
      expect(Array.isArray(schema.required), `${entry.id} required array`).toBe(true);
      const reqCount = schema.required?.length ?? 0;
      expect(reqCount >= 2 && reqCount <= 5, `${entry.id} required count ${reqCount} must be 2..5`).toBe(true);
      expect(schema.properties?.uniqueTwist, `${entry.id} must define uniqueTwist`).toBeDefined();

      const fn = validator.getGenreValidator(entry.id);
      expect(fn, `${entry.id} compiled validator`).toBeDefined();
    }
  });

  it("verifies every genre Markdown guide contains required interview sections", () => {
    for (const entry of registry.genres) {
      const md = readFileSync(path.join(repoRoot, entry.guidePath), "utf8");
      expect(md, `${entry.id}.md title`).toContain(entry.id);
      expect(md, `${entry.id}.md schema link`).toContain(entry.schemaPath);
      expect(md, `${entry.id}.md Stage 1`).toMatch(/##\s+Stage 1/i);
      expect(md, `${entry.id}.md Stage 2`).toMatch(/##\s+Stage 2/i);
      expect(md, `${entry.id}.md Quick Presets`).toMatch(/##\s+Quick Presets/i);
      expect(md, `${entry.id}.md One-Shot Guardrails`).toMatch(/##\s+One-Shot Guardrails/i);
      expect(md, `${entry.id}.md Pitfalls`).toMatch(/##\s+Common AI Prototyping Pitfalls/i);
    }
  });

  it("generates a schema-valid starter spec and rejects unknown keys for all 65 modules", () => {
    for (const entry of registry.genres) {
      const starter = createStarterSpec({ genre: entry.id, stage: "loop" });
      const validRes = validator.validate(starter);
      expect(validRes.errors, `Starter failed for ${entry.id}`).toEqual([]);
      expect(validRes.valid, `Starter invalid for ${entry.id}`).toBe(true);

      const broken = structuredClone(starter);
      broken.mechanics.genres[entry.id] = {
        ...broken.mechanics.genres[entry.id],
        __unexpectedTypoKey__: true,
      };
      const brokenRes = validator.validate(broken);
      expect(brokenRes.valid, `Unknown key should fail for ${entry.id}`).toBe(false);
      expect(
        brokenRes.errors.some((e) => e.path.includes("__unexpectedTypoKey__")),
        `Error should cite __unexpectedTypoKey__ for ${entry.id}`
      ).toBe(true);
    }
  });
});
