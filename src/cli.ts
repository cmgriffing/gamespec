#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { auditSpec } from "./auditor.js";
import { isRegisteredGenre, listFamilies, listGenres } from "./registry.js";
import { renderSpecFileToHtml } from "./render/index.js";
import { createStarterSpec } from "./starter.js";
import type { GenreRole, SpecStage } from "./types.js";
import { validateSpec } from "./validator.js";

const VALID_STAGES = new Set<SpecStage>(["loop", "slices", "proposal"]);
const VALID_ROLES = new Set<GenreRole>(["primary", "overlay", "mini-game"]);

const HELP_TEXT = `gamespec — Formal game prototype & proposal specification CLI

Usage:
  gamespec validate <spec-path> [--stage <loop|slices|proposal>] [--json]
  gamespec render <spec-path> [--out <html-path>] [--inline-images] [--json]
  gamespec list-genres [--family <family>] [--role <primary|overlay|mini-game>] [--json]
  gamespec audit <spec-path> [--json] [--strict]
  gamespec init [out-path] [--stage <loop|slices|proposal>] [--genre <id>] [--title <title>] [--force]

Exit codes:
  0  Success
  1  Validation or audit failure
  2  Invalid CLI usage or unreadable input file
`;

interface ParsedArgs {
  positionals: string[];
  flags: Map<string, string | boolean>;
}

const BOOLEAN_FLAGS = new Set(["json", "help", "h", "inline-images", "strict", "force"]);
const VALUE_FLAGS = new Set(["stage", "out", "family", "role", "genre", "title"]);

function parseArgs(argv: string[]): ParsedArgs {
  const positionals: string[] = [];
  const flags = new Map<string, string | boolean>();

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i]!;
    if (token === "--") {
      positionals.push(...argv.slice(i + 1));
      break;
    }
    if (token === "-h" || token === "--help") {
      flags.set("help", true);
      continue;
    }
    if (token.startsWith("--")) {
      const raw = token.slice(2);
      const eqIdx = raw.indexOf("=");
      if (eqIdx !== -1) {
        const name = raw.slice(0, eqIdx);
        const value = raw.slice(eqIdx + 1);
        if (!VALUE_FLAGS.has(name) && !BOOLEAN_FLAGS.has(name)) {
          throw new CliUsageError(`Unknown option "--${name}"`);
        }
        flags.set(name, value);
        continue;
      }
      if (BOOLEAN_FLAGS.has(raw)) {
        flags.set(raw, true);
        continue;
      }
      if (VALUE_FLAGS.has(raw)) {
        const next = argv[i + 1];
        if (!next || next.startsWith("--")) {
          throw new CliUsageError(`Option "--${raw}" requires a value`);
        }
        flags.set(raw, next);
        i++;
        continue;
      }
      throw new CliUsageError(`Unknown option "--${raw}"`);
    }
    positionals.push(token);
  }

  return { positionals, flags };
}

class CliUsageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CliUsageError";
  }
}

function readSpecJson(specPath: string): unknown {
  const absPath = path.resolve(specPath);
  if (!existsSync(absPath)) {
    throw new CliUsageError(`File not found: ${specPath}`);
  }
  let raw: string;
  try {
    raw = readFileSync(absPath, "utf8");
  } catch (err) {
    throw new CliUsageError(`Could not read file "${specPath}": ${(err as Error).message}`);
  }
  try {
    return JSON.parse(raw) as unknown;
  } catch (err) {
    throw new CliUsageError(`Invalid JSON in "${specPath}": ${(err as Error).message}`);
  }
}

function getStringFlag(flags: Map<string, string | boolean>, name: string): string | undefined {
  const val = flags.get(name);
  return typeof val === "string" ? val : undefined;
}

function parseStageFlag(flags: Map<string, string | boolean>): SpecStage | undefined {
  const stage = getStringFlag(flags, "stage");
  if (!stage) return undefined;
  if (!VALID_STAGES.has(stage as SpecStage)) {
    throw new CliUsageError(`Invalid --stage "${stage}". Must be one of: loop, slices, proposal`);
  }
  return stage as SpecStage;
}

function runValidate(positionals: string[], flags: Map<string, string | boolean>): number {
  const specPath = positionals[0];
  if (!specPath) {
    throw new CliUsageError("Missing <spec-path>. Usage: gamespec validate <spec-path> [--stage ...] [--json]");
  }
  const stage = parseStageFlag(flags);
  const asJson = Boolean(flags.get("json"));
  const spec = readSpecJson(specPath);
  const result = validateSpec(spec, stage ? { stage } : undefined);

  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
  } else if (result.valid) {
    console.log(
      `✓ Valid GameSpec (${specPath}) [stage: ${result.effectiveStage ?? "unknown"}]`
    );
  } else {
    console.error(
      `✗ Invalid GameSpec (${specPath}) [stage: ${result.effectiveStage ?? "unknown"}] — ${result.errors.length} error(s):`
    );
    for (const err of result.errors) {
      console.error(`  - ${err.path} [${err.keyword}]: ${err.message}`);
    }
  }

  return result.valid ? 0 : 1;
}

function runRender(positionals: string[], flags: Map<string, string | boolean>): number {
  const specPath = positionals[0];
  if (!specPath) {
    throw new CliUsageError("Missing <spec-path>. Usage: gamespec render <spec-path> [--out ...] [--inline-images]");
  }
  // Pre-verify file readability & JSON parsing to guarantee exit code 2 on unreadable files
  readSpecJson(specPath);

  const outPath = getStringFlag(flags, "out");
  const inlineImages = Boolean(flags.get("inline-images"));
  const asJson = Boolean(flags.get("json"));

  const rendered = renderSpecFileToHtml(specPath, {
    outPath,
    inlineImages,
  });

  if (!rendered.validation.valid) {
    if (asJson) {
      console.log(JSON.stringify({ rendered: false, validation: rendered.validation }, null, 2));
    } else {
      console.error(
        `✗ Refusing to render invalid GameSpec (${specPath}) — ${rendered.validation.errors.length} error(s):`
      );
      for (const err of rendered.validation.errors) {
        console.error(`  - ${err.path} [${err.keyword}]: ${err.message}`);
      }
    }
    return 1;
  }

  for (const warning of rendered.warnings) {
    console.error(`⚠ ${warning}`);
  }

  if (asJson) {
    console.log(
      JSON.stringify(
        {
          rendered: true,
          outPath: rendered.outPath,
          inlineImages,
          warnings: rendered.warnings,
        },
        null,
        2
      )
    );
  } else {
    console.log(`✓ Rendered standalone HTML to ${rendered.outPath}`);
  }

  return 0;
}

function runListGenres(flags: Map<string, string | boolean>): number {
  const family = getStringFlag(flags, "family");
  const role = getStringFlag(flags, "role");
  const asJson = Boolean(flags.get("json"));

  const families = listFamilies();
  if (family && !families.some((f) => f.id === family)) {
    throw new CliUsageError(
      `Unknown --family "${family}". Valid families: ${families.map((f) => f.id).join(", ")}`
    );
  }
  if (role && !VALID_ROLES.has(role as GenreRole)) {
    throw new CliUsageError(`Unknown --role "${role}". Valid roles: primary, overlay, mini-game`);
  }

  const genres = listGenres({
    family,
    role: role as GenreRole | undefined,
  });

  if (asJson) {
    console.log(JSON.stringify(genres, null, 2));
    return 0;
  }

  console.log(`GameSpec Genre Catalog (${genres.length} module${genres.length === 1 ? "" : "s"})\n`);
  const familyNameById = new Map<string, string>(families.map((f) => [f.id, f.name]));
  let currentFamily = "";
  for (const genre of genres) {
    if (genre.family !== currentFamily) {
      currentFamily = genre.family;
      console.log(`## ${familyNameById.get(currentFamily) ?? currentFamily} (${currentFamily})`);
    }
    const roleTag = genre.roles.map((r) => `[${r}]`).join("");
    console.log(`  ${genre.id.padEnd(26)} ${roleTag.padEnd(28)} ${genre.summary}`);
  }

  return 0;
}

function runAudit(positionals: string[], flags: Map<string, string | boolean>): number {
  const specPath = positionals[0];
  if (!specPath) {
    throw new CliUsageError("Missing <spec-path>. Usage: gamespec audit <spec-path> [--json] [--strict]");
  }
  const asJson = Boolean(flags.get("json"));
  const strict = Boolean(flags.get("strict"));
  const spec = readSpecJson(specPath);
  const result = auditSpec(spec);

  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`One-Shot Readiness Audit: ${specPath}`);
    for (const check of result.checks) {
      const icon = check.status === "pass" ? "✓" : check.status === "warn" ? "⚠" : "✗";
      const loc = check.path ? ` (${check.path})` : "";
      console.log(`  ${icon} [${check.status.toUpperCase()}] ${check.id}${loc}: ${check.message}`);
      if (check.recommendation) {
        console.log(`      → ${check.recommendation}`);
      }
    }
    if (!result.valid) {
      for (const err of result.validation.errors) {
        console.error(`  - ${err.path} [${err.keyword}]: ${err.message}`);
      }
    }
  }

  if (!result.valid || !result.passed) return 1;
  if (strict && result.hasWarnings) return 1;
  return 0;
}

function runInit(positionals: string[], flags: Map<string, string | boolean>): number {
  const outPath = path.resolve(positionals[0] ?? "gamespec.json");
  const stage = parseStageFlag(flags) ?? "loop";
  const genre = getStringFlag(flags, "genre") ?? "platformer-2d";
  const title = getStringFlag(flags, "title");
  const force = Boolean(flags.get("force"));
  const asJson = Boolean(flags.get("json"));

  if (!isRegisteredGenre(genre)) {
    throw new CliUsageError(
      `Unknown --genre "${genre}". Run \`gamespec list-genres\` to view valid IDs.`
    );
  }

  if (existsSync(outPath) && !force) {
    throw new CliUsageError(`Output file already exists: ${outPath} (pass --force to overwrite)`);
  }

  const starter = createStarterSpec({ genre, stage, title });
  mkdirSync(path.dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${JSON.stringify(starter, null, 2)}\n`, "utf8");

  if (asJson) {
    console.log(JSON.stringify({ created: true, outPath, genre, stage }, null, 2));
  } else {
    console.log(`✓ Created starter GameSpec (${genre}, stage: ${stage}) at ${outPath}`);
  }
  return 0;
}

export function main(argv: string[] = process.argv.slice(2)): number {
  try {
    if (argv.length === 0 || argv[0] === "-h" || argv[0] === "--help") {
      console.log(HELP_TEXT);
      return 0;
    }

    const command = argv[0]!;
    const { positionals, flags } = parseArgs(argv.slice(1));

    if (flags.get("help")) {
      console.log(HELP_TEXT);
      return 0;
    }

    switch (command) {
      case "validate":
        return runValidate(positionals, flags);
      case "render":
        return runRender(positionals, flags);
      case "list-genres":
        return runListGenres(flags);
      case "audit":
        return runAudit(positionals, flags);
      case "init":
        return runInit(positionals, flags);
      default:
        throw new CliUsageError(`Unknown subcommand "${command}". Run \`gamespec --help\` for usage.`);
    }
  } catch (err) {
    if (err instanceof CliUsageError) {
      console.error(`Error: ${err.message}`);
      return 2;
    }
    console.error(`Unexpected error: ${(err as Error).message}`);
    return 2;
  }
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]).replace(/\.(ts|js)$/, "") ===
    path.resolve(new URL(import.meta.url).pathname).replace(/\.(ts|js)$/, "");

if (isDirectRun) {
  process.exitCode = main();
}
