import type { FC } from "hono/jsx";
import type { GameSpecDocument, GameSpecHypothesis, GameSpecIteration, GameSpecSlice } from "../../types.js";

interface SlicesTabProps {
  spec: GameSpecDocument;
}

function statusBadgeClass(status: GameSpecSlice["status"] | GameSpecHypothesis["status"] | GameSpecIteration["verdict"]): string {
  if (status === "validated") return "badge badge-ok";
  if (status === "invalidated" || status === "cut") return "badge badge-bad";
  if (status === "playtesting" || status === "prototyping" || status === "revised" || status === "pivot" || status === "pivoted") {
    return "badge badge-warn";
  }
  return "badge badge-neutral";
}

export const SlicesTab: FC<SlicesTabProps> = ({ spec }) => {
  return (
    <div class="stack">
      {spec.slices.map((slice, index) => (
        <section class="card" key={slice.id}>
          <div class="card-header">
            <div>
              <h2>
                {index + 1}. {slice.name}{" "}
                <span class="mono muted" style="font-size: 13px; font-weight: 500;">
                  ({slice.id})
                </span>
              </h2>
            </div>
            <div style="display: flex; gap: 6px; flex-wrap: wrap;">
              <span class={`badge badge-stage-${slice.stageTarget}`}>target: {slice.stageTarget}</span>
              <span class={statusBadgeClass(slice.status)}>{slice.status}</span>
            </div>
          </div>

          <p>{slice.purpose}</p>

          <div class="grid-2">
            <div>
              <h4>Included Scope</h4>
              <ul class="chip-list">
                {slice.includedGenres.map((genreId) => (
                  <li class="chip mono" key={`g-${genreId}`}>
                    genre: {genreId}
                  </li>
                ))}
                {(slice.includedMiniGames ?? []).map((mgId) => (
                  <li class="chip mono" key={`m-${mgId}`}>
                    mini-game: {mgId}
                  </li>
                ))}
              </ul>

              {slice.runtimeOverride && (
                <div class="callout" style="margin-top: 12px;">
                  <strong>Runtime Override:</strong>{" "}
                  {[
                    slice.runtimeOverride.dimension,
                    slice.runtimeOverride.framework,
                    slice.runtimeOverride.assetStrategy,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  {slice.runtimeOverride.notes ? ` — ${slice.runtimeOverride.notes}` : ""}
                </div>
              )}
            </div>

            <div>
              <h4>Out of Scope Guardrails</h4>
              {slice.outOfScope && slice.outOfScope.length > 0 ? (
                <ul class="bullet-list">
                  {slice.outOfScope.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p class="muted">None declared yet (recommended before one-shot generation).</p>
              )}
            </div>
          </div>

          <div>
            <h4>Falsifiable Hypotheses</h4>
            {slice.hypotheses && slice.hypotheses.length > 0 ? (
              <ul class="hypothesis-list">
                {slice.hypotheses.map((hyp, hIdx) => (
                  <li class="hypothesis-item" key={hyp.id ?? `${slice.id}-h-${hIdx}`}>
                    <div class="card-header" style="margin-bottom: 6px;">
                      <strong>
                        {hyp.id ? `[${hyp.id}] ` : ""}
                        {hyp.question}
                      </strong>
                      <span class={statusBadgeClass(hyp.status)}>{hyp.status}</span>
                    </div>
                    <div class="muted" style="font-size: 13.5px;">
                      <strong>Pass Criteria:</strong> {hyp.passCriteria}
                    </div>
                    {hyp.notes && (
                      <div class="muted" style="font-size: 13px; margin-top: 4px;">
                        Note: {hyp.notes}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p class="muted">No hypotheses logged yet.</p>
            )}
          </div>

          {slice.iterations && slice.iterations.length > 0 && (
            <div>
              <h4>Playtest Iteration Log</h4>
              {slice.iterations.map((iter) => (
                <div class="iteration-item" key={`${slice.id}-rev-${iter.rev}`}>
                  <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                    <strong class="mono">Rev {iter.rev}</strong>
                    <span class="muted mono" style="font-size: 12.5px;">
                      {iter.date}
                    </span>
                    <span class={statusBadgeClass(iter.verdict)}>{iter.verdict}</span>
                  </div>
                  <p style="margin: 6px 0;">{iter.feedback}</p>
                  <ul class="bullet-list">
                    {iter.specChanges.map((change) => (
                      <li key={change}>{change}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {slice.notes && <p class="muted">{slice.notes}</p>}
        </section>
      ))}
    </div>
  );
};
