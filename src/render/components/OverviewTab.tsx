import type { FC } from "hono/jsx";
import type { GameSpecDocument } from "../../types.js";

interface OverviewTabProps {
  spec: GameSpecDocument;
}

export const OverviewTab: FC<OverviewTabProps> = ({ spec }) => {
  const { identity, technical, coreSystems } = spec;

  return (
    <div class="stack">
      <div class="grid-2">
        <section class="card">
          <div class="card-header">
            <h2>Concept & Core Loop</h2>
            {identity.sessionLengthMinutes && (
              <span class="badge badge-neutral">
                {identity.sessionLengthMinutes.min}–{identity.sessionLengthMinutes.max} min session
              </span>
            )}
          </div>
          {identity.elevatorPitch && <p>{identity.elevatorPitch}</p>}
          <div class="callout">
            <strong>Core Loop:</strong> {identity.coreLoopSummary}
          </div>
          {identity.playerFantasy && (
            <p>
              <strong>Player Fantasy:</strong> {identity.playerFantasy}
            </p>
          )}
          {identity.inspirations && identity.inspirations.length > 0 && (
            <div>
              <h4>Inspirations</h4>
              <ul class="chip-list">
                {identity.inspirations.map((insp) => (
                  <li class="chip" key={insp}>
                    {insp}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section class="card">
          <div class="card-header">
            <h2>Technical & Prototype Runtime</h2>
            <span class="badge badge-info">{technical.dimension.toUpperCase()}</span>
          </div>
          <table class="kv-table">
            <tbody>
              <tr>
                <th>Framework</th>
                <td class="mono">{technical.framework}</td>
              </tr>
              {technical.language && (
                <tr>
                  <th>Language</th>
                  <td class="mono">{technical.language}</td>
                </tr>
              )}
              <tr>
                <th>Asset Strategy</th>
                <td>
                  <span class="badge badge-neutral">{technical.assetStrategy}</span>
                </td>
              </tr>
              <tr>
                <th>Target Platforms</th>
                <td>{technical.targetPlatforms.join(", ")}</td>
              </tr>
              {technical.targetFps && (
                <tr>
                  <th>Target FPS</th>
                  <td>{technical.targetFps} fps</td>
                </tr>
              )}
              {technical.resolution && (
                <tr>
                  <th>Resolution</th>
                  <td class="mono">
                    {technical.resolution.width}×{technical.resolution.height}
                    {technical.resolution.scaling ? ` (${technical.resolution.scaling})` : ""}
                  </td>
                </tr>
              )}
              {technical.persistence && (
                <tr>
                  <th>Persistence</th>
                  <td>{technical.persistence}</td>
                </tr>
              )}
            </tbody>
          </table>
          {technical.constraints && technical.constraints.length > 0 && (
            <div>
              <h4>Hard One-Shot Constraints</h4>
              <ul class="bullet-list">
                {technical.constraints.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      <section class="card">
        <div class="card-header">
          <h2>Cross-Cutting Core Systems</h2>
          <span class="badge badge-neutral">{coreSystems.controls.primaryInput}</span>
        </div>

        <div class="grid-3">
          <div>
            <h4>Camera</h4>
            <table class="kv-table">
              <tbody>
                <tr>
                  <th>Perspective</th>
                  <td>{coreSystems.camera.perspective}</td>
                </tr>
                {coreSystems.camera.behavior && (
                  <tr>
                    <th>Behavior</th>
                    <td>{coreSystems.camera.behavior}</td>
                  </tr>
                )}
              </tbody>
            </table>
            {coreSystems.camera.notes && <p class="muted">{coreSystems.camera.notes}</p>}
          </div>

          <div>
            <h4>Time & Pacing</h4>
            <table class="kv-table">
              <tbody>
                <tr>
                  <th>Time Model</th>
                  <td>{coreSystems.timeModel.mode}</td>
                </tr>
                {coreSystems.timeModel.pacing && (
                  <tr>
                    <th>Pacing</th>
                    <td>{coreSystems.timeModel.pacing}</td>
                  </tr>
                )}
              </tbody>
            </table>
            {coreSystems.timeModel.timeScaleMechanics &&
              coreSystems.timeModel.timeScaleMechanics.length > 0 && (
                <ul class="chip-list">
                  {coreSystems.timeModel.timeScaleMechanics.map((item) => (
                    <li class="chip" key={item}>
                      {item}
                    </li>
                  ))}
                </ul>
              )}
          </div>

          <div>
            <h4>Audio & Multiplayer</h4>
            <table class="kv-table">
              <tbody>
                <tr>
                  <th>Audio</th>
                  <td>{coreSystems.audio?.prototypeApproach ?? "Not specified (Stage 1 optional)"}</td>
                </tr>
                {coreSystems.audio?.musicMood && (
                  <tr>
                    <th>Music Mood</th>
                    <td>{coreSystems.audio.musicMood}</td>
                  </tr>
                )}
                <tr>
                  <th>Multiplayer</th>
                  <td>{coreSystems.multiplayer?.mode ?? "single-player"}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {coreSystems.gameFeel && (
          <div>
            <h4>Game Feel & Juice</h4>
            <p>{coreSystems.gameFeel.responsiveness}</p>
            <ul class="chip-list">
              {coreSystems.gameFeel.feedbackChannels.map((ch) => (
                <li class="chip" key={ch}>
                  {ch}
                </li>
              ))}
              {coreSystems.gameFeel.hitstopMs !== undefined && (
                <li class="chip mono">hitstop: {coreSystems.gameFeel.hitstopMs}ms</li>
              )}
              {coreSystems.gameFeel.inputBufferMs !== undefined && (
                <li class="chip mono">buffer: {coreSystems.gameFeel.inputBufferMs}ms</li>
              )}
              {coreSystems.gameFeel.screenShakeIntensity && (
                <li class="chip">shake: {coreSystems.gameFeel.screenShakeIntensity}</li>
              )}
            </ul>
          </div>
        )}

        <div>
          <h4>Control Action Map</h4>
          <table class="data-table">
            <thead>
              <tr>
                <th>Action</th>
                <th>Binding</th>
                <th>Feel Note</th>
              </tr>
            </thead>
            <tbody>
              {coreSystems.controls.actionMap.map((row) => (
                <tr key={`${row.action}-${row.binding}`}>
                  <td>
                    <strong>{row.action}</strong>
                  </td>
                  <td class="mono">{row.binding}</td>
                  <td class="muted">{row.feelNote ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
