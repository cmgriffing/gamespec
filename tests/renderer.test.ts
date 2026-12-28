import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getRepoRoot } from "../src/registry.js";
import { contrastRatio, formatContrastBadge } from "../src/render/contrast.js";
import { renderSpecToHtml } from "../src/render/index.js";
import { createStarterSpec } from "../src/starter.js";
import type { GameSpecDocument } from "../src/types.js";

const EXAMPLES_DIR = path.join(getRepoRoot(), "examples");

describe("Hono JSX Static HTML Renderer", () => {
  const proposalSpec = JSON.parse(
    readFileSync(path.join(EXAMPLES_DIR, "proposal-neon-tether.gamespec.json"), "utf8")
  ) as GameSpecDocument;

  it("renders a standalone offline HTML5 document with ARIA tabs, print CSS, swatches, and SVG diagram", () => {
    const res = renderSpecToHtml(proposalSpec, {
      specDir: EXAMPLES_DIR,
      inlineImages: false,
    });

    expect(res.validation.valid).toBe(true);
    expect(res.warnings).toEqual([]);
    expect(res.html.startsWith("<!DOCTYPE html>")).toBe(true);

    // Zero external script or CDN link dependencies
    expect(res.html).not.toMatch(/<script[^>]+src=/i);
    expect(res.html).not.toMatch(/<link[^>]+href=/i);

    // Accessible ARIA tabs + panels + print stylesheet
    expect(res.html).toContain('role="tablist"');
    expect(res.html).toContain('role="tab"');
    expect(res.html).toContain('role="tabpanel"');
    expect(res.html).toContain("@media print");
    expect(res.html).toContain("display: block !important");

    // Live palette hex swatches + computed WCAG contrast ratio badges
    expect(res.html).toContain("background-color: #0B0F1A");
    expect(res.html).toContain("background-color: #22D3EE");
    const textContrast = formatContrastBadge(contrastRatio("#F8FAFC", "#0B0F1A"));
    expect(res.html).toContain(textContrast);

    // Inline SVG loop diagram with primary, overlay, and mini-game labels
    expect(res.html).toContain("<svg");
    expect(res.html).toContain("PRIMARY CORE LOOP");
    expect(res.html).toContain("2D Platformer");
    expect(res.html).toContain("Vault Signal Breach");
    expect(res.html).toContain("lockpicking-hacking");

    // Relative local moodboard image path preserved when inlineImages is false
    expect(res.html).toContain('src="assets/mood-neon-arcade.svg"');
  });

  it("inlines local moodboard images as base64 data URIs when --inline-images is enabled and preserves remote URLs", () => {
    const specWithRemote = structuredClone(proposalSpec);
    specWithRemote.artDirection.moodboard?.push({
      title: "Remote Inspiration",
      source: "External Gallery",
      imageUrl: "https://example.com/art/ref.png",
      take: ["Crisp lighting"],
      avoid: ["Muddy fog"],
    });

    const res = renderSpecToHtml(specWithRemote, {
      specDir: EXAMPLES_DIR,
      inlineImages: true,
    });

    expect(res.validation.valid).toBe(true);
    expect(res.warnings).toEqual([]);
    expect(res.html).toContain('src="data:image/svg+xml;base64,');
    expect(res.html).toContain('src="https://example.com/art/ref.png"');
  });

  it("emits non-fatal warning and graceful fallback card when local moodboard image is missing", () => {
    const specMissing = structuredClone(proposalSpec);
    specMissing.artDirection.moodboard = [
      {
        title: "Missing Concept Sketch",
        source: "Local Disk",
        imagePath: "assets/does-not-exist.png",
        take: ["Bold silhouette"],
        avoid: ["Clutter"],
      },
    ];

    const res = renderSpecToHtml(specMissing, {
      specDir: EXAMPLES_DIR,
      inlineImages: true,
    });

    expect(res.validation.valid).toBe(true);
    expect(res.warnings).toHaveLength(1);
    expect(res.warnings[0]).toContain("assets/does-not-exist.png");
    expect(res.html).toContain("Image Not Found");
    expect(res.html).toContain("assets/does-not-exist.png");
  });

  it("warns when an inlined local image exceeds maxInlineImageBytes threshold", () => {
    const res = renderSpecToHtml(proposalSpec, {
      specDir: EXAMPLES_DIR,
      inlineImages: true,
      maxInlineImageBytes: 100, // Force warning on small local SVGs
    });

    expect(res.validation.valid).toBe(true);
    expect(res.warnings.length).toBeGreaterThanOrEqual(1);
    expect(res.warnings[0]).toMatch(/exceeds/i);
    expect(res.html).toContain("data:image/svg+xml;base64,");
  });

  it("safely escapes HTML metacharacters inside custom genre and uniqueTwist fields", () => {
    const spec = createStarterSpec({ genre: "custom", stage: "loop" });
    spec.mechanics.genres.custom = {
      archetypeName: "XSS Test <img src=x onerror=alert(1)>",
      coreVerb: "Escape <script>alert('xss')</script> safely",
      loopSummary: "Write -> escape -> render",
      rules: ["Never execute <b>raw tags</b>"],
      uniqueTwist: "<script>alert('pwned')</script>",
    };

    const res = renderSpecToHtml(spec, { specDir: EXAMPLES_DIR });
    expect(res.validation.valid).toBe(true);
    expect(res.html).not.toContain("<script>alert('pwned')</script>");
    expect(res.html).toContain("&lt;script&gt;alert(&#39;pwned&#39;)&lt;/script&gt;");
  });

  it("refuses to render invalid specs", () => {
    const res = renderSpecToHtml({ meta: { stage: "loop" } });
    expect(res.validation.valid).toBe(false);
    expect(res.html).toBe("");
  });
});
