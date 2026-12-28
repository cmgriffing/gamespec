import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { GameSpecDocument, ValidationResult } from "../types.js";
import { validateSpec } from "../validator.js";
import { Document } from "./components/Document.js";
import { resolveMoodboardImages } from "./images.js";

export interface RenderSpecOptions {
  specDir?: string;
  inlineImages?: boolean;
  maxInlineImageBytes?: number;
  skipValidation?: boolean;
}

export interface RenderSpecResult {
  html: string;
  warnings: string[];
  validation: ValidationResult;
}

export function renderSpecToHtml(
  input: unknown,
  options: RenderSpecOptions = {}
): RenderSpecResult {
  const validation = options.skipValidation
    ? { valid: true, effectiveStage: null, errors: [] }
    : validateSpec(input);

  if (!validation.valid) {
    return {
      html: "",
      warnings: [],
      validation,
    };
  }

  const spec = input as GameSpecDocument;
  const specDir = options.specDir ?? process.cwd();
  const { entries, warnings } = resolveMoodboardImages(spec.artDirection.moodboard, {
    specDir,
    inlineImages: options.inlineImages,
    maxInlineImageBytes: options.maxInlineImageBytes,
  });

  const body = String(<Document spec={spec} moodboard={entries} />);
  const html = `<!DOCTYPE html>\n${body}`;

  return {
    html,
    warnings,
    validation,
  };
}

export interface RenderFileOptions {
  outPath?: string;
  inlineImages?: boolean;
  maxInlineImageBytes?: number;
}

export function renderSpecFileToHtml(
  specFilePath: string,
  options: RenderFileOptions = {}
): RenderSpecResult & { outPath: string } {
  const absSpecPath = path.resolve(specFilePath);
  const specDir = path.dirname(absSpecPath);
  const parsed = JSON.parse(readFileSync(absSpecPath, "utf8")) as unknown;

  const outPath = options.outPath
    ? path.resolve(options.outPath)
    : defaultHtmlOutputPath(absSpecPath);

  const rendered = renderSpecToHtml(parsed, {
    specDir,
    inlineImages: options.inlineImages,
    maxInlineImageBytes: options.maxInlineImageBytes,
  });

  if (rendered.validation.valid) {
    mkdirSync(path.dirname(outPath), { recursive: true });
    writeFileSync(outPath, rendered.html, "utf8");
  }

  return {
    ...rendered,
    outPath,
  };
}

export function defaultHtmlOutputPath(specPath: string): string {
  const dir = path.dirname(specPath);
  const base = path.basename(specPath);
  const stem = base.replace(/\.gamespec\.json$/i, "").replace(/\.json$/i, "");
  return path.join(dir, `${stem}.html`);
}
