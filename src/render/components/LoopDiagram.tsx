import type { FC } from "hono/jsx";
import { getGenreById } from "../../registry.js";
import type { GameSpecDocument } from "../../types.js";

interface LoopDiagramProps {
  spec: GameSpecDocument;
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

export const LoopDiagram: FC<LoopDiagramProps> = ({ spec }) => {
  const { primaryGenre, genres, miniGames = [] } = spec.mechanics;
  const overlayGenres = Object.keys(genres).filter((id) => id !== primaryGenre);
  const primaryName = getGenreById(primaryGenre)?.name ?? primaryGenre;

  const primaryColor = spec.artDirection.palette.primary;
  const accentColor = spec.artDirection.palette.accent;
  const secondaryColor = spec.artDirection.palette.secondary ?? "#a78bfa";

  const width = 940;
  const topPadding = 30;
  const mainBoxX = 40;
  const mainBoxY = 66;
  const mainBoxW = 310;
  const mainBoxH = 128;

  const overlayRowY = mainBoxY + mainBoxH + 46;
  const overlaySectionH = overlayGenres.length > 0 ? 78 : 0;

  const miniGameCardH = 104;
  const miniGameGap = 18;
  const miniGamesTotalH =
    miniGames.length > 0
      ? miniGames.length * miniGameCardH + (miniGames.length - 1) * miniGameGap
      : 100;

  const rightStartY = 46;
  const height = Math.max(
    mainBoxY + mainBoxH + overlaySectionH + 54,
    rightStartY + miniGamesTotalH + 46,
    240
  );

  const rightBoxX = 570;
  const rightBoxW = 330;

  return (
    <div class="diagram-wrap">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        role="img"
        aria-label={`Core loop and mini-game architecture for ${spec.identity.title}`}
      >
        <defs>
          <marker
            id="arrow-trigger"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill={accentColor} />
          </marker>
          <marker
            id="arrow-return"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399" />
          </marker>
        </defs>

        {/* Subtle grid backdrop */}
        <rect x="0" y="0" width={width} height={height} rx="8" fill="#0f172a" />
        <text
          x={mainBoxX}
          y={topPadding}
          fill="#94a3b8"
          font-size="11"
          font-weight="700"
          letter-spacing="1.2"
          font-family="ui-sans-serif, system-ui, sans-serif"
        >
          PRIMARY CORE LOOP
        </text>
        <text
          x={rightBoxX}
          y={topPadding}
          fill="#94a3b8"
          font-size="11"
          font-weight="700"
          letter-spacing="1.2"
          font-family="ui-sans-serif, system-ui, sans-serif"
        >
          {miniGames.length > 0 ? "EMBEDDED MINI-GAMES & STAKES" : "SINGLE-LOOP ARCHITECTURE"}
        </text>

        {/* Primary Genre Node */}
        <rect
          x={mainBoxX}
          y={mainBoxY}
          width={mainBoxW}
          height={mainBoxH}
          rx="10"
          fill="#1e293b"
          stroke={primaryColor}
          stroke-width="2.5"
        />
        <rect
          x={mainBoxX + 14}
          y={mainBoxY + 14}
          width="94"
          height="20"
          rx="10"
          fill={primaryColor}
          fill-opacity="0.2"
          stroke={primaryColor}
          stroke-width="1"
        />
        <text
          x={mainBoxX + 61}
          y={mainBoxY + 28}
          text-anchor="middle"
          fill={primaryColor}
          font-size="10.5"
          font-weight="700"
          font-family="ui-sans-serif, system-ui, sans-serif"
        >
          PRIMARY
        </text>
        <text
          x={mainBoxX + 14}
          y={mainBoxY + 58}
          fill="#f8fafc"
          font-size="18"
          font-weight="700"
          font-family="ui-sans-serif, system-ui, sans-serif"
        >
          {truncate(primaryName, 26)}
        </text>
        <text
          x={mainBoxX + 14}
          y={mainBoxY + 78}
          fill="#94a3b8"
          font-size="12"
          font-family="ui-monospace, SFMono-Regular, monospace"
        >
          {primaryGenre}
        </text>
        <text
          x={mainBoxX + 14}
          y={mainBoxY + 104}
          fill="#cbd5e1"
          font-size="11.5"
          font-family="ui-sans-serif, system-ui, sans-serif"
        >
          {truncate(spec.identity.coreLoopSummary, 44)}
        </text>

        {/* Overlay Genres */}
        {overlayGenres.length > 0 && (
          <g>
            <line
              x1={mainBoxX + mainBoxW / 2}
              y1={mainBoxY + mainBoxH}
              x2={mainBoxX + mainBoxW / 2}
              y2={overlayRowY - 6}
              stroke={secondaryColor}
              stroke-width="1.8"
              stroke-dasharray="4 4"
            />
            <text
              x={mainBoxX + mainBoxW / 2 + 8}
              y={mainBoxY + mainBoxH + 22}
              fill={secondaryColor}
              font-size="10.5"
              font-weight="600"
              font-family="ui-sans-serif, system-ui, sans-serif"
            >
              blends with
            </text>
            {overlayGenres.map((genreId, idx) => {
              const name = getGenreById(genreId)?.name ?? genreId;
              const pillW = Math.min(156, Math.floor((mainBoxW - (overlayGenres.length - 1) * 10) / overlayGenres.length));
              const pillX = mainBoxX + idx * (pillW + 10);
              return (
                <g key={genreId}>
                  <rect
                    x={pillX}
                    y={overlayRowY}
                    width={pillW}
                    height="52"
                    rx="8"
                    fill="#1e293b"
                    stroke={secondaryColor}
                    stroke-width="1.5"
                  />
                  <text
                    x={pillX + 10}
                    y={overlayRowY + 21}
                    fill={secondaryColor}
                    font-size="9.5"
                    font-weight="700"
                    font-family="ui-sans-serif, system-ui, sans-serif"
                  >
                    OVERLAY
                  </text>
                  <text
                    x={pillX + 10}
                    y={overlayRowY + 39}
                    fill="#f1f5f9"
                    font-size="12"
                    font-weight="600"
                    font-family="ui-sans-serif, system-ui, sans-serif"
                  >
                    {truncate(name, 19)}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* Mini-Game Nodes & Directed Edges */}
        {miniGames.length === 0 ? (
          <g>
            <rect
              x={rightBoxX}
              y={mainBoxY + 14}
              width={rightBoxW}
              height="96"
              rx="10"
              fill="#172033"
              stroke="#334155"
              stroke-width="1.5"
              stroke-dasharray="5 5"
            />
            <text
              x={rightBoxX + rightBoxW / 2}
              y={mainBoxY + 56}
              text-anchor="middle"
              fill="#cbd5e1"
              font-size="13.5"
              font-weight="600"
              font-family="ui-sans-serif, system-ui, sans-serif"
            >
              No embedded mini-games declared
            </text>
            <text
              x={rightBoxX + rightBoxW / 2}
              y={mainBoxY + 78}
              text-anchor="middle"
              fill="#64748b"
              font-size="11.5"
              font-family="ui-sans-serif, system-ui, sans-serif"
            >
              Focused single-loop prototype (add via expand mode)
            </text>
          </g>
        ) : (
          miniGames.map((mg, idx) => {
            const boxY = rightStartY + idx * (miniGameCardH + miniGameGap);
            const targetInY = boxY + 34;
            const targetOutY = boxY + 72;
            const sourceY = mainBoxY + 48 + Math.min(idx * 22, 48);
            const midX = (mainBoxX + mainBoxW + rightBoxX) / 2;

            return (
              <g key={mg.id}>
                {/* Trigger arrow: Main Loop -> Mini-Game */}
                <path
                  d={`M ${mainBoxX + mainBoxW} ${sourceY} C ${midX} ${sourceY}, ${midX} ${targetInY}, ${rightBoxX - 4} ${targetInY}`}
                  fill="none"
                  stroke={accentColor}
                  stroke-width="2"
                  marker-end="url(#arrow-trigger)"
                />
                <text
                  x={midX}
                  y={Math.min(sourceY, targetInY) - 6}
                  text-anchor="middle"
                  fill={accentColor}
                  font-size="10.5"
                  font-weight="600"
                  font-family="ui-sans-serif, system-ui, sans-serif"
                >
                  {truncate(`Trigger: ${mg.trigger}`, 30)}
                </text>

                {/* Reward/stakes return arrow: Mini-Game -> Main Loop */}
                <path
                  d={`M ${rightBoxX} ${targetOutY} C ${midX} ${targetOutY + 12}, ${midX} ${sourceY + 26}, ${mainBoxX + mainBoxW + 4} ${sourceY + 26}`}
                  fill="none"
                  stroke="#34d399"
                  stroke-width="1.6"
                  stroke-dasharray="4 3"
                  marker-end="url(#arrow-return)"
                />
                <text
                  x={midX}
                  y={Math.max(sourceY + 26, targetOutY) + 15}
                  text-anchor="middle"
                  fill="#6ee7b7"
                  font-size="10"
                  font-family="ui-sans-serif, system-ui, sans-serif"
                >
                  {truncate(`Win: ${mg.stakes.success}`, 30)}
                </text>

                {/* Mini-Game Node */}
                <rect
                  x={rightBoxX}
                  y={boxY}
                  width={rightBoxW}
                  height={miniGameCardH}
                  rx="10"
                  fill="#1e293b"
                  stroke={accentColor}
                  stroke-width="2"
                />
                <text
                  x={rightBoxX + 14}
                  y={boxY + 23}
                  fill={accentColor}
                  font-size="10"
                  font-weight="700"
                  font-family="ui-sans-serif, system-ui, sans-serif"
                >
                  {`MINI-GAME · ${mg.genre} · ${mg.durationSeconds.min}-${mg.durationSeconds.max}s`}
                </text>
                <text
                  x={rightBoxX + 14}
                  y={boxY + 46}
                  fill="#f8fafc"
                  font-size="15"
                  font-weight="700"
                  font-family="ui-sans-serif, system-ui, sans-serif"
                >
                  {truncate(mg.name, 30)}
                </text>
                <text
                  x={rightBoxX + 14}
                  y={boxY + 67}
                  fill="#a7f3d0"
                  font-size="11"
                  font-family="ui-sans-serif, system-ui, sans-serif"
                >
                  {truncate(`+ ${mg.stakes.success}`, 44)}
                </text>
                <text
                  x={rightBoxX + 14}
                  y={boxY + 86}
                  fill="#fda4af"
                  font-size="11"
                  font-family="ui-sans-serif, system-ui, sans-serif"
                >
                  {truncate(`- ${mg.stakes.failure}`, 44)}
                </text>
              </g>
            );
          })
        )}
      </svg>
    </div>
  );
};
