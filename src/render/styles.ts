import type { GameSpecPalette } from "../types.js";

export function buildStylesheet(palette: GameSpecPalette): string {
  const accentPrimary = sanitizeHex(palette.primary, "#2563EB");
  const accentHighlight = sanitizeHex(palette.accent, "#D97706");

  return `
:root {
  --bg: #f6f7f9;
  --surface: #ffffff;
  --surface-subtle: #f0f2f6;
  --ink: #141821;
  --ink-muted: #525c70;
  --border: #dde2ec;
  --border-strong: #c5cedf;
  --spec-primary: ${accentPrimary};
  --spec-accent: ${accentHighlight};
  --ok-bg: #e7f8ef;
  --ok-ink: #0f6b3e;
  --warn-bg: #fff5e1;
  --warn-ink: #925400;
  --bad-bg: #fdebec;
  --bad-ink: #a61d2b;
  --info-bg: #eaf2ff;
  --info-ink: #1d4ed8;
  --radius: 10px;
  --radius-sm: 6px;
  --shadow: 0 1px 2px rgba(15, 23, 42, 0.05), 0 4px 14px rgba(15, 23, 42, 0.04);
  --font-sans: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

*, *::before, *::after {
  box-sizing: border-box;
}

html, body {
  margin: 0;
  padding: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 15px;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
}

.accent-strip {
  height: 5px;
  background: linear-gradient(90deg, var(--spec-primary), var(--spec-accent));
}

.shell {
  max-width: 1180px;
  margin: 0 auto;
  padding: 24px 24px 64px;
}

/* Header */
.doc-header {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 24px 28px;
  box-shadow: var(--shadow);
  margin-bottom: 20px;
}

.header-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.doc-title {
  margin: 0 0 6px;
  font-size: 28px;
  font-weight: 760;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.doc-logline {
  margin: 0;
  color: var(--ink-muted);
  font-size: 16px;
  max-width: 760px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 18px;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
  font-size: 13px;
  color: var(--ink-muted);
}

.meta-item strong {
  color: var(--ink);
  font-weight: 600;
}

.print-btn {
  appearance: none;
  border: 1px solid var(--border-strong);
  background: var(--surface);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: var(--radius-sm);
  cursor: pointer;
}

.print-btn:hover {
  background: var(--surface-subtle);
}

/* Pills & Badges */
.badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 650;
  letter-spacing: 0.01em;
  border: 1px solid transparent;
  font-variant-numeric: tabular-nums;
}

.badge-stage-loop { background: #e8f4ff; color: #0c4a6e; border-color: #bae6fd; }
.badge-stage-slices { background: #f3e8ff; color: #581c87; border-color: #e9d5ff; }
.badge-stage-proposal { background: var(--ok-bg); color: var(--ok-ink); border-color: #a7f3d0; }

.badge-neutral { background: var(--surface-subtle); color: var(--ink); border-color: var(--border); }
.badge-ok { background: var(--ok-bg); color: var(--ok-ink); border-color: #b7ebd1; }
.badge-warn { background: var(--warn-bg); color: var(--warn-ink); border-color: #fde1a4; }
.badge-bad { background: var(--bad-bg); color: var(--bad-ink); border-color: #f9c6cc; }
.badge-info { background: var(--info-bg); color: var(--info-ink); border-color: #bfdbfe; }

.mono {
  font-family: var(--font-mono);
  font-size: 0.9em;
}

/* Tabs */
.tab-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 22px;
  padding-bottom: 10px;
}

.tab-btn {
  appearance: none;
  border: 1px solid transparent;
  background: transparent;
  color: var(--ink-muted);
  font-family: var(--font-sans);
  font-size: 14px;
  font-weight: 600;
  padding: 8px 14px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background 120ms ease, color 120ms ease;
}

.tab-btn:hover {
  background: var(--surface);
  color: var(--ink);
}

.tab-btn[aria-selected="true"] {
  background: var(--ink);
  color: #ffffff;
}

.tab-btn:focus-visible {
  outline: 2px solid var(--spec-primary);
  outline-offset: 2px;
}

.tab-panel[hidden] {
  display: none;
}

.print-section-heading {
  display: none;
  font-size: 20px;
  font-weight: 700;
  margin: 24px 0 12px;
  padding-bottom: 6px;
  border-bottom: 2px solid var(--ink);
}

/* Cards & Grids */
.grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.stack {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px 22px;
  box-shadow: var(--shadow);
  break-inside: avoid;
}

.card-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.card h2, .card h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.card h4 {
  margin: 14px 0 6px;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--ink-muted);
}

.muted {
  color: var(--ink-muted);
}

.chip-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 6px 0 0;
  padding: 0;
  list-style: none;
}

.chip {
  background: var(--surface-subtle);
  border: 1px solid var(--border);
  color: var(--ink);
  padding: 2px 9px;
  border-radius: 6px;
  font-size: 12.5px;
  font-weight: 500;
}

/* Tables */
.kv-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
}

.kv-table th, .kv-table td {
  text-align: left;
  padding: 8px 10px;
  border-bottom: 1px solid var(--border);
  vertical-align: top;
}

.kv-table th {
  width: 34%;
  color: var(--ink-muted);
  font-weight: 600;
}

.kv-table tr:last-child th, .kv-table tr:last-child td {
  border-bottom: none;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
}

.data-table th {
  text-align: left;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--ink-muted);
  padding: 8px 10px;
  border-bottom: 1px solid var(--border-strong);
}

.data-table td {
  padding: 9px 10px;
  border-bottom: 1px solid var(--border);
  vertical-align: top;
}

.data-table tr:last-child td {
  border-bottom: none;
}

/* Callouts */
.callout {
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  border-left: 3px solid var(--spec-primary);
  background: var(--surface-subtle);
  margin: 10px 0;
  font-size: 14px;
}

.callout-twist {
  border-left-color: var(--spec-accent);
  background: #fffaf0;
}

/* Loop Diagram */
.diagram-wrap {
  width: 100%;
  overflow-x: auto;
  background: #0f172a;
  border-radius: var(--radius-sm);
  padding: 16px;
  border: 1px solid #1e293b;
}

.diagram-wrap svg {
  display: block;
  margin: 0 auto;
  max-width: 100%;
  height: auto;
}

/* Art Board Swatches */
.swatch-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
  gap: 14px;
}

.swatch-card {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: var(--surface);
  break-inside: avoid;
}

.swatch-color {
  height: 78px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 700;
}

.swatch-meta {
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12.5px;
}

.swatch-role {
  font-weight: 700;
  text-transform: capitalize;
  color: var(--ink);
}

/* Moodboard */
.moodboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 18px;
}

.mood-card {
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--surface);
  display: flex;
  flex-direction: column;
  break-inside: avoid;
}

.mood-media {
  background: #111827;
  aspect-ratio: 16 / 9;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-bottom: 1px solid var(--border);
}

.mood-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.mood-fallback {
  padding: 20px;
  text-align: center;
  color: #cbd5e1;
  font-size: 13px;
}

.mood-body {
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.critique-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.critique-box {
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  font-size: 13px;
}

.critique-box ul {
  margin: 6px 0 0;
  padding-left: 16px;
}

.critique-take {
  background: var(--ok-bg);
  color: #0b4c2c;
}

.critique-avoid {
  background: var(--bad-bg);
  color: #7d1521;
}

/* Slices & Iterations */
.hypothesis-list {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.hypothesis-item {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 10px 12px;
  background: #fbfcfe;
}

.iteration-item {
  border-left: 3px solid var(--border-strong);
  padding: 4px 0 4px 14px;
  margin: 10px 0;
}

.bullet-list {
  margin: 6px 0 0;
  padding-left: 18px;
}

.bullet-list li {
  margin-bottom: 4px;
}

.nested-config {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 8px 10px;
  background: #fafbfd;
}

.doc-footer {
  margin-top: 32px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
  font-size: 12.5px;
  color: var(--ink-muted);
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

@media (max-width: 820px) {
  .grid-2, .grid-3, .critique-cols {
    grid-template-columns: 1fr;
  }
  .shell {
    padding: 16px 14px 48px;
  }
}

@media print {
  @page {
    margin: 14mm;
  }
  html, body {
    background: #ffffff;
    font-size: 12.5px;
  }
  .shell {
    max-width: none;
    padding: 0;
  }
  .tab-bar, .print-btn {
    display: none !important;
  }
  .tab-panel, .tab-panel[hidden] {
    display: block !important;
    margin-bottom: 18px;
  }
  .print-section-heading {
    display: block !important;
  }
  .card, .doc-header, .mood-card, .swatch-card {
    box-shadow: none;
    break-inside: avoid;
  }
  .diagram-wrap {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .swatch-color, .badge, .critique-take, .critique-avoid, .accent-strip {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}
`;
}

function sanitizeHex(hex: string, fallback: string): string {
  return /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : fallback;
}
