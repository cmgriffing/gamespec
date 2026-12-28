## ADDED Requirements

### Requirement: Hono JSX static rendering to standalone offline HTML
The renderer MUST use Hono JSX (`hono/jsx`) to compile a validated `gamespec.json` into a single standalone HTML5 document (`<!DOCTYPE html>`) with embedded CSS and zero external runtime script/stylesheet dependencies, so the file opens cleanly offline via `file://` or static hosting.

#### Scenario: Rendering a valid spec produces a self-contained HTML file
- **WHEN** `gamespec render examples/proposal-neon-tether.gamespec.json --out /tmp/spec.html` is executed
- **THEN** the CLI validates the spec, writes a complete standalone HTML5 file at `/tmp/spec.html` containing inline styles and no external `<script>` or CDN `<link>` dependencies, and exits with code `0`

#### Scenario: Rendering refuses an invalid spec
- **WHEN** `gamespec render broken.gamespec.json` is executed on a spec that fails validation
- **THEN** rendering aborts with validation diagnostics and exits with code `1` without emitting a broken HTML document

---

### Requirement: Tabbed interactive navigation and print-to-PDF proposal layout
The generated HTML MUST provide lightweight tabbed navigation (`Overview`, `Slices & Playtests`, `Mechanics & Mini-Games`, `Art Board`, and `Proposal`) using inline vanilla JavaScript with accessible ARIA tab attributes, AND MUST include `@media print` CSS that expands all populated sections into a clean, print-ready proposal layout.

#### Scenario: Document includes accessible tabs and print stylesheet
- **WHEN** a Stage 3 (`proposal`) spec is rendered to HTML
- **THEN** the HTML contains tab buttons and tab panels for all five sections plus `@media print` rules that reveal all panels and hide interactive-only controls

---

### Requirement: Art direction critique board with live swatches and contrast metrics
The `Art Board` tab MUST visually present:
- Live color swatches for every defined role in `artDirection.palette`, displaying hex code, role label, and computed WCAG contrast ratio against the palette background
- Side-by-side comparison cards for `prototypeVisuals` vs. `targetVisuals`
- Style keywords, typography notes, and lighting/mood metadata
- Moodboard reference cards showing each reference image (when supplied) alongside structured `Take` and `Avoid` critique callouts

#### Scenario: Palette swatches and contrast ratios render from artDirection
- **WHEN** a spec defines hex colors in `artDirection.palette`
- **THEN** the rendered HTML displays styled color swatch elements using those exact hex values along with computed contrast ratios (e.g., `12.4:1 AAA`)

---

### Requirement: Optional base64 image inlining via --inline-images
By default, local moodboard `imagePath` values MUST be emitted as relative image paths (and `imageUrl` values emitted as-is). When `--inline-images` is passed to `gamespec render`, the renderer MUST resolve local `imagePath` files relative to the spec directory, encode supported image formats (`png`, `jpg`/`jpeg`, `webp`, `gif`, `svg`) as base64 `data:` URIs embedded directly in the HTML, preserve remote `http(s)://` URLs unchanged, warn on stderr if a local image exceeds a configurable size warning threshold (default 2 MB), and emit a non-fatal warning plus fallback card if a local file is missing.

#### Scenario: Inline-images flag embeds local PNG/SVG as data URI
- **WHEN** a spec references a local moodboard image `assets/mood-neon.svg` and `gamespec render <spec> --inline-images` is executed
- **THEN** the generated HTML embeds `src="data:image/svg+xml;base64,..."` directly in the `<img>` element

#### Scenario: Missing local image emits warning and graceful fallback
- **WHEN** a spec references a nonexistent local path `assets/missing.png` with `--inline-images`
- **THEN** the renderer logs a warning to stderr, renders a clean fallback placeholder card in the moodboard, and still succeeds with exit code `0`

---

### Requirement: Inline SVG core-loop and mini-game architecture diagram
The renderer MUST generate an inline `<svg>` diagram directly from `mechanics` data showing the primary genre node, blended overlay genre badges, and directed edges to each embedded mini-game labeled with trigger and reward/stakes summaries.

#### Scenario: Multi-genre spec with mini-games renders connected SVG nodes
- **WHEN** a spec blends `platformer-2d` + `roguelike-roguelite` and declares a `lockpicking-hacking` mini-game
- **THEN** the rendered HTML contains an inline `<svg>` with nodes for the primary/overlay loop and the embedded mini-game connected by labeled arrows

---

### Requirement: Playable slices tracker and schema-agnostic genre rendering
The `Slices & Playtests` tab MUST display every slice with status badges, included genre/mini-game chips, `outOfScope` guardrails, hypothesis checklists, and chronological playtest iteration logs. The `Mechanics & Mini-Games` tab MUST render any of the 65 genre module configs (including `custom`) cleanly using generic structured formatting (key/value tables, boolean pills, tag lists, nested groups) with safe HTML escaping.

#### Scenario: Arbitrary genre config and special characters render safely
- **WHEN** a spec includes any registered genre module (including `custom`) containing HTML metacharacters like `<script>` in `uniqueTwist`
- **THEN** all fields render cleanly in structured cards and HTML metacharacters are escaped rather than executed
