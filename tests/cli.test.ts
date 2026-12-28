import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { getRepoRoot } from "../src/registry.js";

const REPO_ROOT = getRepoRoot();
const TSX_BIN = path.join(REPO_ROOT, "node_modules", ".bin", "tsx");
const CLI_ENTRY = path.join(REPO_ROOT, "src", "cli.ts");
const EXAMPLES_DIR = path.join(REPO_ROOT, "examples");

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = mkdtempSync(path.join(os.tmpdir(), "gamespec-cli-test-"));
  tempDirs.push(dir);
  return dir;
}

function runCli(args: string[]): { status: number; stdout: string; stderr: string } {
  try {
    const stdout = execFileSync(TSX_BIN, [CLI_ENTRY, ...args], {
      cwd: REPO_ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    return { status: 0, stdout, stderr: "" };
  } catch (err) {
    const error = err as { status?: number; stdout?: string; stderr?: string };
    return {
      status: error.status ?? 1,
      stdout: String(error.stdout ?? ""),
      stderr: String(error.stderr ?? ""),
    };
  }
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    rmSync(dir, { recursive: true, force: true });
  }
});

describe("gamespec CLI end-to-end", () => {
  it("prints usage for all five subcommands on --help with exit code 0", () => {
    const res = runCli(["--help"]);
    expect(res.status).toBe(0);
    expect(res.stdout).toContain("validate");
    expect(res.stdout).toContain("render");
    expect(res.stdout).toContain("list-genres");
    expect(res.stdout).toContain("audit");
    expect(res.stdout).toContain("init");
  });

  it("validates example specs and reports Stage 3 gaps via --stage proposal --json", () => {
    const ok = runCli(["validate", path.join(EXAMPLES_DIR, "loop-neon-tether.gamespec.json")]);
    expect(ok.status).toBe(0);
    expect(ok.stdout).toContain("Valid GameSpec");

    const preview = runCli([
      "validate",
      path.join(EXAMPLES_DIR, "loop-neon-tether.gamespec.json"),
      "--stage",
      "proposal",
      "--json",
    ]);
    expect(preview.status).toBe(1);
    const parsed = JSON.parse(preview.stdout) as {
      valid: boolean;
      errors: Array<{ path: string; keyword: string; message: string }>;
    };
    expect(parsed.valid).toBe(false);
    expect(parsed.errors.some((e) => e.path === "/proposal")).toBe(true);
  });

  it("filters registered modules with list-genres --role mini-game --json", () => {
    const res = runCli(["list-genres", "--role", "mini-game", "--json"]);
    expect(res.status).toBe(0);
    const items = JSON.parse(res.stdout) as Array<{ id: string; roles: string[] }>;
    expect(items.length).toBeGreaterThanOrEqual(8);
    expect(items.every((item) => item.roles.includes("mini-game"))).toBe(true);
    expect(items.some((item) => item.id === "lockpicking-hacking")).toBe(true);
    expect(items.some((item) => item.id === "fishing-foraging")).toBe(true);
  });

  it("scaffolds a valid starter spec via init and passes validate and audit", () => {
    const dir = makeTempDir();
    const outFile = path.join(dir, "starter.gamespec.json");

    const initRes = runCli(["init", outFile, "--genre", "deckbuilder", "--stage", "loop"]);
    expect(initRes.status).toBe(0);
    expect(existsSync(outFile)).toBe(true);

    const valRes = runCli(["validate", outFile]);
    expect(valRes.status).toBe(0);

    const auditRes = runCli(["audit", outFile, "--json"]);
    expect(auditRes.status).toBe(0);
    const auditPayload = JSON.parse(auditRes.stdout) as { valid: boolean; passed: boolean };
    expect(auditPayload.valid).toBe(true);
    expect(auditPayload.passed).toBe(true);
  });

  it("renders standalone HTML with --inline-images and refuses invalid specs", () => {
    const dir = makeTempDir();
    const htmlOut = path.join(dir, "proposal.html");

    const renderOk = runCli([
      "render",
      path.join(EXAMPLES_DIR, "proposal-neon-tether.gamespec.json"),
      "--out",
      htmlOut,
      "--inline-images",
    ]);
    expect(renderOk.status).toBe(0);
    expect(existsSync(htmlOut)).toBe(true);
    const html = readFileSync(htmlOut, "utf8");
    expect(html.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(html).toContain("data:image/svg+xml;base64,");

    // Invalid spec refuses to emit HTML and exits 1
    const brokenSpecPath = path.join(dir, "broken.gamespec.json");
    const brokenHtmlPath = path.join(dir, "broken.html");
    execFileSync("node", ["-e", `require("fs").writeFileSync(${JSON.stringify(brokenSpecPath)}, '{"meta":{"stage":"loop"}}')`]);

    const renderFail = runCli(["render", brokenSpecPath, "--out", brokenHtmlPath]);
    expect(renderFail.status).toBe(1);
    expect(existsSync(brokenHtmlPath)).toBe(false);
  });

  it("returns exit code 2 for unknown subcommands, invalid flags, and missing files", () => {
    expect(runCli(["unknown-cmd"]).status).toBe(2);
    expect(runCli(["validate", "/nonexistent/path/spec.json"]).status).toBe(2);
    expect(runCli(["validate", path.join(EXAMPLES_DIR, "loop-neon-tether.gamespec.json"), "--stage", "invalid"]).status).toBe(2);
    expect(runCli(["list-genres", "--role", "invalid-role"]).status).toBe(2);
  });
});
