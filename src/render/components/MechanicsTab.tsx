import type { FC } from "hono/jsx";
import { getGenreById } from "../../registry.js";
import type { GameSpecDocument } from "../../types.js";
import { LoopDiagram } from "./LoopDiagram.js";

interface MechanicsTabProps {
  spec: GameSpecDocument;
}

function humanizeKey(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[-_]+/g, " ")
    .replace(/^./, (c) => c.toUpperCase());
}

const ConfigValue: FC<{ value: unknown }> = ({ value }) => {
  if (typeof value === "boolean") {
    return (
      <span class={value ? "badge badge-ok" : "badge badge-neutral"}>
        {value ? "Yes" : "No"}
      </span>
    );
  }
  if (typeof value === "number") {
    return <span class="mono">{String(value)}</span>;
  }
  if (typeof value === "string") {
    return <span>{value}</span>;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) {
      return <span class="muted">None</span>;
    }
    const allPrimitives = value.every(
      (item) => typeof item === "string" || typeof item === "number" || typeof item === "boolean"
    );
    if (allPrimitives) {
      return (
        <ul class="chip-list" style="margin: 0;">
          {value.map((item, idx) => (
            <li class="chip" key={`${idx}-${String(item)}`}>
              {String(item)}
            </li>
          ))}
        </ul>
      );
    }
    return (
      <div class="stack" style="gap: 8px;">
        {value.map((item, idx) => (
          <div class="nested-config" key={idx}>
            <ConfigValue value={item} />
          </div>
        ))}
      </div>
    );
  }
  if (typeof value === "object" && value !== null) {
    const entries = Object.entries(value as Record<string, unknown>);
    return (
      <table class="kv-table">
        <tbody>
          {entries.map(([k, v]) => (
            <tr key={k}>
              <th>{humanizeKey(k)}</th>
              <td>
                <ConfigValue value={v} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  return <span class="muted">—</span>;
};

const StructuredConfigCard: FC<{
  config: Record<string, unknown>;
}> = ({ config }) => {
  const uniqueTwist = typeof config.uniqueTwist === "string" ? config.uniqueTwist : null;
  const notes = typeof config.notes === "string" ? config.notes : null;
  const rows = Object.entries(config).filter(([k]) => k !== "uniqueTwist" && k !== "notes");

  return (
    <div>
      {uniqueTwist && (
        <div class="callout callout-twist">
          <strong>Unique Twist:</strong> {uniqueTwist}
        </div>
      )}
      <table class="kv-table">
        <tbody>
          {rows.map(([key, val]) => (
            <tr key={key}>
              <th>{humanizeKey(key)}</th>
              <td>
                <ConfigValue value={val} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {notes && <p class="muted" style="margin-top: 10px;">Note: {notes}</p>}
    </div>
  );
};

export const MechanicsTab: FC<MechanicsTabProps> = ({ spec }) => {
  const { primaryGenre, genres, blendingNotes, miniGames = [] } = spec.mechanics;
  const orderedGenreIds = [
    primaryGenre,
    ...Object.keys(genres).filter((id) => id !== primaryGenre),
  ];

  return (
    <div class="stack">
      <section class="card">
        <div class="card-header">
          <h2>Loop & Mini-Game Architecture</h2>
          <span class="badge badge-neutral">
            {orderedGenreIds.length} genre(s) · {miniGames.length} mini-game(s)
          </span>
        </div>
        <LoopDiagram spec={spec} />
        {blendingNotes && (
          <div class="callout" style="margin-top: 14px;">
            <strong>Genre Blending Notes:</strong> {blendingNotes}
          </div>
        )}
      </section>

      <div class="grid-2">
        {orderedGenreIds.map((genreId) => {
          const config = genres[genreId];
          if (!config) return null;
          const meta = getGenreById(genreId);
          const isPrimary = genreId === primaryGenre;

          return (
            <section class="card" key={genreId}>
              <div class="card-header">
                <div>
                  <h3>{meta?.name ?? genreId}</h3>
                  <span class="mono muted" style="font-size: 12px;">
                    {genreId}
                    {meta ? ` · ${meta.family}` : ""}
                  </span>
                </div>
                <span class={isPrimary ? "badge badge-info" : "badge badge-neutral"}>
                  {isPrimary ? "Primary Genre" : "Overlay Genre"}
                </span>
              </div>
              <StructuredConfigCard config={config} />
            </section>
          );
        })}
      </div>

      {miniGames.length > 0 && (
        <section class="stack">
          <h2 style="margin: 6px 0 0; font-size: 18px;">Embedded Mini-Games</h2>
          <div class="grid-2">
            {miniGames.map((mg) => {
              const meta = getGenreById(mg.genre);
              return (
                <article class="card" key={mg.id}>
                  <div class="card-header">
                    <div>
                      <h3>
                        {mg.name}{" "}
                        <span class="mono muted" style="font-size: 12.5px; font-weight: 500;">
                          ({mg.id})
                        </span>
                      </h3>
                      <span class="mono muted" style="font-size: 12px;">
                        genre: {meta ? `${meta.name} (${mg.genre})` : mg.genre}
                      </span>
                    </div>
                    <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                      <span class="badge badge-neutral">
                        {mg.durationSeconds.min}–{mg.durationSeconds.max}s
                      </span>
                      <span class="badge badge-info">{mg.frequency}</span>
                      <span class={mg.optionalInMainLoop ? "badge badge-neutral" : "badge badge-warn"}>
                        {mg.optionalInMainLoop ? "Optional" : "Required"}
                      </span>
                    </div>
                  </div>

                  <table class="kv-table" style="margin-bottom: 12px;">
                    <tbody>
                      <tr>
                        <th>Trigger</th>
                        <td>{mg.trigger}</td>
                      </tr>
                      <tr>
                        <th>On Success</th>
                        <td>{mg.stakes.success}</td>
                      </tr>
                      <tr>
                        <th>On Failure</th>
                        <td>{mg.stakes.failure}</td>
                      </tr>
                    </tbody>
                  </table>

                  <h4>Mini-Game Config</h4>
                  <StructuredConfigCard config={mg.config} />
                  {mg.notes && <p class="muted">{mg.notes}</p>}
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
