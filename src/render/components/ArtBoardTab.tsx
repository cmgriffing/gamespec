import type { FC } from "hono/jsx";
import type { GameSpecDocument, GameSpecPalette } from "../../types.js";
import { contrastRatio, formatContrastBadge, isLightColor, wcagGrade } from "../contrast.js";
import type { ResolvedMoodboardEntry } from "../images.js";

interface ArtBoardTabProps {
  spec: GameSpecDocument;
  moodboard: ResolvedMoodboardEntry[];
}

const PALETTE_ORDER: Array<{ key: keyof GameSpecPalette; label: string }> = [
  { key: "background", label: "Background" },
  { key: "surface", label: "Surface" },
  { key: "primary", label: "Primary" },
  { key: "secondary", label: "Secondary" },
  { key: "accent", label: "Accent" },
  { key: "hazard", label: "Hazard" },
  { key: "text", label: "Text" },
];

function contrastBadgeClass(ratio: number): string {
  const grade = wcagGrade(ratio);
  if (grade === "AAA" || grade === "AA") return "badge badge-ok";
  if (grade === "AA Large") return "badge badge-warn";
  return "badge badge-bad";
}

export const ArtBoardTab: FC<ArtBoardTabProps> = ({ spec, moodboard }) => {
  const { artDirection } = spec;
  const { palette, styleKeywords, prototypeVisuals, targetVisuals, typography, lightingAndMood } =
    artDirection;
  const bgHex = palette.background;

  return (
    <div class="stack">
      <section class="card">
        <div class="card-header">
          <h2>Color Palette & WCAG Contrast</h2>
          <span class="muted" style="font-size: 13px;">
            Contrast computed against background <span class="mono">{bgHex}</span>
          </span>
        </div>

        <div class="swatch-grid">
          {PALETTE_ORDER.map(({ key, label }) => {
            const hex = palette[key];
            if (!hex) return null;
            const fgOnSwatch = isLightColor(hex) ? "#111827" : "#F8FAFC";
            const isBg = key === "background";
            const ratio = isBg ? contrastRatio(palette.text, bgHex) : contrastRatio(hex, bgHex);
            const badgeText = isBg
              ? `Text ${formatContrastBadge(ratio)}`
              : formatContrastBadge(ratio);

            return (
              <div class="swatch-card" key={key}>
                <div
                  class="swatch-color"
                  style={`background-color: ${hex}; color: ${fgOnSwatch};`}
                >
                  <span>{label}</span>
                  <span>{hex.toUpperCase()}</span>
                </div>
                <div class="swatch-meta">
                  <span class="swatch-role">{isBg ? "Base Canvas" : `${label} vs BG`}</span>
                  <div>
                    <span class={contrastBadgeClass(ratio)}>{badgeText}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div style="margin-top: 16px;">
          <h4>Style Keywords</h4>
          <ul class="chip-list">
            {styleKeywords.map((kw) => (
              <li class="chip" key={kw}>
                {kw}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div class="grid-2">
        <section class="card">
          <div class="card-header">
            <h2>Prototype Visuals (Slice 1)</h2>
            <span class="badge badge-stage-loop">One-Shot Target</span>
          </div>
          <p>
            <strong>Rendering Style:</strong> {prototypeVisuals.renderingStyle}
          </p>
          {prototypeVisuals.placeholderShapes && (
            <p>
              <strong>Placeholder Shapes:</strong> {prototypeVisuals.placeholderShapes}
            </p>
          )}
          <h4>Readability Rules</h4>
          <ul class="bullet-list">
            {prototypeVisuals.readabilityRules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </section>

        <section class="card">
          <div class="card-header">
            <h2>Target Visuals (Production Direction)</h2>
            <span class="badge badge-stage-proposal">Aspirational</span>
          </div>
          {targetVisuals ? (
            <div>
              <p>
                <strong>Rendering Style:</strong> {targetVisuals.renderingStyle}
              </p>
              <p>
                <strong>Asset Pipeline:</strong> {targetVisuals.assetPipeline}
              </p>
              {targetVisuals.uiStyle && (
                <p>
                  <strong>UI Style:</strong> {targetVisuals.uiStyle}
                </p>
              )}
              {targetVisuals.animationGoals && targetVisuals.animationGoals.length > 0 && (
                <div>
                  <h4>Animation Goals</h4>
                  <ul class="bullet-list">
                    {targetVisuals.animationGoals.map((goal) => (
                      <li key={goal}>{goal}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p class="muted">
              Deferred during Stage 1 (<span class="mono">loop</span>). Promote to{" "}
              <span class="mono">slices</span> or <span class="mono">proposal</span> to lock target
              production art direction.
            </p>
          )}
        </section>
      </div>

      {(typography || lightingAndMood) && (
        <div class="grid-2">
          {typography && (
            <section class="card">
              <div class="card-header">
                <h2>Typography</h2>
              </div>
              <table class="kv-table">
                <tbody>
                  {typography.displayFont && (
                    <tr>
                      <th>Display Font</th>
                      <td>{typography.displayFont}</td>
                    </tr>
                  )}
                  {typography.bodyFont && (
                    <tr>
                      <th>Body Font</th>
                      <td>{typography.bodyFont}</td>
                    </tr>
                  )}
                  {typography.monoFont && (
                    <tr>
                      <th>Mono / HUD Font</th>
                      <td class="mono">{typography.monoFont}</td>
                    </tr>
                  )}
                </tbody>
              </table>
              {typography.notes && <p class="muted">{typography.notes}</p>}
            </section>
          )}

          {lightingAndMood && (
            <section class="card">
              <div class="card-header">
                <h2>Lighting & Mood</h2>
                {lightingAndMood.lightingModel && (
                  <span class="badge badge-neutral">{lightingAndMood.lightingModel}</span>
                )}
              </div>
              <p>{lightingAndMood.atmosphere}</p>
              {lightingAndMood.moodShifts && (
                <p class="muted">
                  <strong>Mood Shifts:</strong> {lightingAndMood.moodShifts}
                </p>
              )}
            </section>
          )}
        </div>
      )}

      <section class="card">
        <div class="card-header">
          <h2>Moodboard & Visual Critique</h2>
          <span class="badge badge-neutral">{moodboard.length} reference(s)</span>
        </div>

        {moodboard.length === 0 ? (
          <p class="muted">
            No moodboard references attached yet. Add entries under{" "}
            <span class="mono">artDirection.moodboard</span> with <span class="mono">take</span>{" "}
            and <span class="mono">avoid</span> notes for visual critique.
          </p>
        ) : (
          <div class="moodboard-grid">
            {moodboard.map(({ item, image }, idx) => (
              <article class="mood-card" key={`${item.title}-${idx}`}>
                {image.kind !== "none" && (
                  <div class="mood-media">
                    {image.kind === "missing" ? (
                      <div class="mood-fallback">
                        <strong>Image Not Found</strong>
                        <div class="mono" style="margin-top: 4px; font-size: 12px;">
                          {image.originalRef}
                        </div>
                        <div style="margin-top: 6px; font-size: 12px;">
                          Reference preserved for art critique
                        </div>
                      </div>
                    ) : (
                      <img src={image.src} alt={`${item.title} — ${item.source}`} loading="lazy" />
                    )}
                  </div>
                )}

                <div class="mood-body">
                  <div class="card-header" style="margin-bottom: 0;">
                    <div>
                      <h3>{item.title}</h3>
                      <span class="muted" style="font-size: 12.5px;">
                        Source: {item.source}
                      </span>
                    </div>
                    {image.kind === "inlined" && (
                      <span class="badge badge-ok">inlined</span>
                    )}
                    {image.kind === "relative" && (
                      <span class="badge badge-neutral">local</span>
                    )}
                    {image.kind === "remote" && (
                      <span class="badge badge-info">remote</span>
                    )}
                    {image.kind === "missing" && (
                      <span class="badge badge-warn">missing file</span>
                    )}
                  </div>

                  <div class="critique-cols">
                    <div class="critique-box critique-take">
                      <strong>Take</strong>
                      <ul>
                        {item.take.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    </div>
                    <div class="critique-box critique-avoid">
                      <strong>Avoid</strong>
                      {item.avoid.length > 0 ? (
                        <ul>
                          {item.avoid.map((a) => (
                            <li key={a}>{a}</li>
                          ))}
                        </ul>
                      ) : (
                        <div class="muted" style="margin-top: 6px;">
                          None noted
                        </div>
                      )}
                    </div>
                  </div>

                  {item.notes && <p class="muted" style="margin: 0; font-size: 13px;">{item.notes}</p>}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
