import type { FC } from "hono/jsx";
import type { GameSpecDocument } from "../../types.js";

interface ProposalTabProps {
  spec: GameSpecDocument;
}

function severityBadgeClass(severity: "low" | "medium" | "high"): string {
  if (severity === "high") return "badge badge-bad";
  if (severity === "medium") return "badge badge-warn";
  return "badge badge-ok";
}

export const ProposalTab: FC<ProposalTabProps> = ({ spec }) => {
  const { proposal } = spec;

  if (!proposal) {
    return (
      <section class="card">
        <div class="card-header">
          <h2>Proposal Section (Stage 3)</h2>
          <span class={`badge badge-stage-${spec.meta.stage}`}>
            current stage: {spec.meta.stage}
          </span>
        </div>
        <p>
          This specification is currently in <strong>{spec.meta.stage}</strong> stage. Once your
          core playable slices are playtested and validated, promote this same JSON file to Stage 3 (
          <span class="mono">proposal</span>) to capture design pillars, target audience,
          narrative/world (or abstract opt-out), progression arc, milestones, and risks.
        </p>
        <div class="callout mono">
          gamespec validate &lt;spec.gamespec.json&gt; --stage proposal
        </div>
      </section>
    );
  }

  return (
    <div class="stack">
      <section class="card">
        <div class="card-header">
          <h2>Design Pillars</h2>
          <span class="badge badge-stage-proposal">{proposal.pillars.length} pillars</span>
        </div>
        <div class="grid-3">
          {proposal.pillars.map((pillar, idx) => (
            <div class="nested-config" key={pillar.name}>
              <div class="mono muted" style="font-size: 11.5px; margin-bottom: 4px;">
                PILLAR 0{idx + 1}
              </div>
              <strong style="display: block; margin-bottom: 6px;">{pillar.name}</strong>
              <p style="margin: 0; font-size: 13.5px;" class="muted">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div class="grid-2">
        <section class="card">
          <div class="card-header">
            <h2>Target Audience</h2>
          </div>
          <p>{proposal.targetAudience.primarySegment}</p>
          <h4>Player Motivations</h4>
          <ul class="chip-list">
            {proposal.targetAudience.playerMotivations.map((m) => (
              <li class="chip" key={m}>
                {m}
              </li>
            ))}
          </ul>
          {proposal.targetAudience.comparableTitles &&
            proposal.targetAudience.comparableTitles.length > 0 && (
              <div>
                <h4>Comparable Titles</h4>
                <ul class="chip-list">
                  {proposal.targetAudience.comparableTitles.map((title) => (
                    <li class="chip" key={title}>
                      {title}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          {proposal.targetAudience.accessibilityNotes && (
            <p class="muted" style="margin-top: 12px;">
              <strong>Accessibility:</strong> {proposal.targetAudience.accessibilityNotes}
            </p>
          )}
        </section>

        <section class="card">
          <div class="card-header">
            <h2>Narrative & World</h2>
            {proposal.narrativeAndWorld.notApplicable === true ? (
              <span class="badge badge-neutral">Abstract / Opt-Out</span>
            ) : (
              proposal.narrativeAndWorld.storyDelivery && (
                <span class="badge badge-info">{proposal.narrativeAndWorld.storyDelivery}</span>
              )
            )}
          </div>
          {proposal.narrativeAndWorld.notApplicable === true ? (
            <div class="callout">
              <strong>Mechanics-First / Non-Narrative:</strong> {proposal.narrativeAndWorld.reason}
            </div>
          ) : (
            <div>
              <p>
                <strong>Premise:</strong> {proposal.narrativeAndWorld.premise}
              </p>
              <table class="kv-table">
                <tbody>
                  <tr>
                    <th>Setting</th>
                    <td>{proposal.narrativeAndWorld.setting}</td>
                  </tr>
                  <tr>
                    <th>Tone</th>
                    <td>{proposal.narrativeAndWorld.tone}</td>
                  </tr>
                </tbody>
              </table>
              {proposal.narrativeAndWorld.keyFactionsOrCharacters &&
                proposal.narrativeAndWorld.keyFactionsOrCharacters.length > 0 && (
                  <div>
                    <h4>Key Factions & Characters</h4>
                    <ul class="chip-list">
                      {proposal.narrativeAndWorld.keyFactionsOrCharacters.map((item) => (
                        <li class="chip" key={item}>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              {proposal.narrativeAndWorld.worldRules &&
                proposal.narrativeAndWorld.worldRules.length > 0 && (
                  <div>
                    <h4>World Rules</h4>
                    <ul class="bullet-list">
                      {proposal.narrativeAndWorld.worldRules.map((rule) => (
                        <li key={rule}>{rule}</li>
                      ))}
                    </ul>
                  </div>
                )}
            </div>
          )}
        </section>
      </div>

      <section class="card">
        <div class="card-header">
          <h2>Progression Arc</h2>
          {proposal.progressionArc.estimatedPlaytime && (
            <span class="badge badge-neutral">{proposal.progressionArc.estimatedPlaytime}</span>
          )}
        </div>
        <div class="grid-3">
          <div class="nested-config">
            <h4 style="margin-top: 0;">Onboarding</h4>
            <p style="margin: 0; font-size: 13.5px;">{proposal.progressionArc.onboarding}</p>
          </div>
          <div class="nested-config">
            <h4 style="margin-top: 0;">Mid-Game Mastery</h4>
            <p style="margin: 0; font-size: 13.5px;">{proposal.progressionArc.midGame}</p>
          </div>
          <div class="nested-config">
            <h4 style="margin-top: 0;">End-Game & Replayability</h4>
            <p style="margin: 0; font-size: 13.5px;">
              {proposal.progressionArc.endGameOrReplayability}
            </p>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <h2>Scope & Milestones</h2>
        </div>
        <p>
          <strong>Team Assumptions:</strong> {proposal.scopeAndMilestones.teamAssumptions}
        </p>
        <table class="data-table">
          <thead>
            <tr>
              <th>Milestone</th>
              <th>Goal</th>
              <th>Exit Criteria</th>
              <th>Duration</th>
            </tr>
          </thead>
          <tbody>
            {proposal.scopeAndMilestones.milestones.map((m) => (
              <tr key={m.name}>
                <td>
                  <strong>{m.name}</strong>
                </td>
                <td>{m.goal}</td>
                <td>
                  <ul class="bullet-list" style="margin: 0;">
                    {m.exitCriteria.map((ec) => (
                      <li key={ec}>{ec}</li>
                    ))}
                  </ul>
                </td>
                <td class="mono muted">{m.targetDuration ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {proposal.scopeAndMilestones.nonGoals &&
          proposal.scopeAndMilestones.nonGoals.length > 0 && (
            <div>
              <h4>Explicit Non-Goals</h4>
              <ul class="bullet-list">
                {proposal.scopeAndMilestones.nonGoals.map((ng) => (
                  <li key={ng}>{ng}</li>
                ))}
              </ul>
            </div>
          )}
      </section>

      <section class="card">
        <div class="card-header">
          <h2>Risks & Mitigations</h2>
          <span class="badge badge-neutral">{proposal.risks.length} risk(s)</span>
        </div>
        <table class="data-table">
          <thead>
            <tr>
              <th>Severity</th>
              <th>Risk</th>
              <th>Mitigation</th>
            </tr>
          </thead>
          <tbody>
            {proposal.risks.map((item) => (
              <tr key={item.risk}>
                <td>
                  <span class={severityBadgeClass(item.severity)}>{item.severity}</span>
                </td>
                <td>
                  <strong>{item.risk}</strong>
                </td>
                <td>{item.mitigation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};
