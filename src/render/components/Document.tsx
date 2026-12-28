import type { FC } from "hono/jsx";
import { raw } from "hono/html";
import { getGenreById } from "../../registry.js";
import type { GameSpecDocument } from "../../types.js";
import { CLIENT_SCRIPT } from "../clientScript.js";
import type { ResolvedMoodboardEntry } from "../images.js";
import { buildStylesheet } from "../styles.js";
import { ArtBoardTab } from "./ArtBoardTab.js";
import { MechanicsTab } from "./MechanicsTab.js";
import { OverviewTab } from "./OverviewTab.js";
import { ProposalTab } from "./ProposalTab.js";
import { SlicesTab } from "./SlicesTab.js";

export interface DocumentProps {
  spec: GameSpecDocument;
  moodboard: ResolvedMoodboardEntry[];
}

export const Document: FC<DocumentProps> = ({ spec, moodboard }) => {
  const css = buildStylesheet(spec.artDirection.palette);
  const primaryGenreMeta = getGenreById(spec.mechanics.primaryGenre);
  const genreCount = Object.keys(spec.mechanics.genres).length;
  const miniGameCount = spec.mechanics.miniGames?.length ?? 0;

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "slices", label: `Slices & Playtests (${spec.slices.length})` },
    { id: "mechanics", label: `Mechanics & Mini-Games (${genreCount + miniGameCount})` },
    { id: "artboard", label: "Art Board" },
    { id: "proposal", label: spec.proposal ? "Proposal" : "Proposal (Stage 3)" },
  ] as const;

  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{`${spec.identity.title} — GameSpec (${spec.meta.stage})`}</title>
        <style>{raw(css)}</style>
      </head>
      <body>
        <div class="accent-strip" aria-hidden="true" />
        <div class="shell">
          <header class="doc-header">
            <div class="header-top">
              <div>
                <h1 class="doc-title">{spec.identity.title}</h1>
                <p class="doc-logline">{spec.identity.logline}</p>
              </div>
              <div class="header-actions">
                <span class={`badge badge-stage-${spec.meta.stage}`}>
                  Stage: {spec.meta.stage}
                </span>
                <span class="badge badge-neutral mono">rev {spec.meta.revision}</span>
                <button type="button" id="gamespec-print-btn" class="print-btn">
                  Print / Save PDF
                </button>
              </div>
            </div>

            <div class="meta-row">
              <span class="meta-item">
                <strong>Primary Genre:</strong>{" "}
                {primaryGenreMeta ? primaryGenreMeta.name : spec.mechanics.primaryGenre}{" "}
                <span class="mono">({spec.mechanics.primaryGenre})</span>
              </span>
              <span class="meta-item">
                <strong>Stack:</strong> {spec.technical.dimension.toUpperCase()} ·{" "}
                <span class="mono">{spec.technical.framework}</span>
              </span>
              <span class="meta-item">
                <strong>Assets:</strong> {spec.technical.assetStrategy}
              </span>
              {spec.meta.updatedAt && (
                <span class="meta-item">
                  <strong>Updated:</strong> <span class="mono">{spec.meta.updatedAt}</span>
                </span>
              )}
              {spec.meta.authors && spec.meta.authors.length > 0 && (
                <span class="meta-item">
                  <strong>Authors:</strong> {spec.meta.authors.join(", ")}
                </span>
              )}
            </div>
          </header>

          <nav class="tab-bar" role="tablist" aria-label="GameSpec Sections">
            {tabs.map((tab, idx) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-btn-${tab.id}`}
                aria-controls={`tab-panel-${tab.id}`}
                aria-selected={idx === 0 ? "true" : "false"}
                tabindex={idx === 0 ? 0 : -1}
                class="tab-btn"
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <main>
            <section
              id="tab-panel-overview"
              role="tabpanel"
              aria-labelledby="tab-btn-overview"
              class="tab-panel"
            >
              <h2 class="print-section-heading">1. Overview & Core Systems</h2>
              <OverviewTab spec={spec} />
            </section>

            <section
              id="tab-panel-slices"
              role="tabpanel"
              aria-labelledby="tab-btn-slices"
              class="tab-panel"
              hidden
            >
              <h2 class="print-section-heading">2. Playable Slices & Playtest Log</h2>
              <SlicesTab spec={spec} />
            </section>

            <section
              id="tab-panel-mechanics"
              role="tabpanel"
              aria-labelledby="tab-btn-mechanics"
              class="tab-panel"
              hidden
            >
              <h2 class="print-section-heading">3. Mechanics & Embedded Mini-Games</h2>
              <MechanicsTab spec={spec} />
            </section>

            <section
              id="tab-panel-artboard"
              role="tabpanel"
              aria-labelledby="tab-btn-artboard"
              class="tab-panel"
              hidden
            >
              <h2 class="print-section-heading">4. Art Direction & Visual Critique Board</h2>
              <ArtBoardTab spec={spec} moodboard={moodboard} />
            </section>

            <section
              id="tab-panel-proposal"
              role="tabpanel"
              aria-labelledby="tab-btn-proposal"
              class="tab-panel"
              hidden
            >
              <h2 class="print-section-heading">5. Proposal</h2>
              <ProposalTab spec={spec} />
            </section>
          </main>

          <footer class="doc-footer">
            <span>
              Generated by <strong>gamespec</strong> · schema v{spec.meta.schemaVersion}
            </span>
            <span>Standalone offline HTML · Print-ready proposal mode included</span>
          </footer>
        </div>
        <script>{raw(CLIENT_SCRIPT)}</script>
      </body>
    </html>
  );
};
