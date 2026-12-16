import type { ArchNode } from "@/lib/content";
import { PIECE_PATHS, type PieceName } from "@/lib/piecePaths";

/** Each step of the flow is a stronger piece: the request gets promoted on its way through. */
const LADDER: PieceName[] = ["pawn", "knight", "bishop", "rook", "queen"];

const W = 1000;
const H = 460;
const CARD_W = 176;
const CARD_H = 96;

/**
 * The project's architecture drawn as an analysis board: each part of the system is a
 * square with a piece on it, and engine-style arrows show how a request travels through.
 * Same look for every project, no screenshots needed.
 */
export default function ArchBoard({ nodes, active, id }: { nodes: ArchNode[]; active: boolean; id: string }) {
  const n = nodes.length;
  const pts = nodes.map((_, i) => ({
    x: 100 + (i * (W - 200)) / (n - 1),
    y: i % 2 === 0 ? 118 : 322,
  }));
  const arrows = pts.slice(0, -1).map((a, i) => {
    const b = pts[i + 1];
    // leave from the bottom (or top) of one square and land on the top (or bottom) of the next
    const down = b.y > a.y;
    const sx = a.x + 34;
    const sy = a.y + (down ? CARD_H / 2 : -CARD_H / 2);
    const ex = b.x - 34;
    const ey = b.y + (down ? -CARD_H / 2 - 8 : CARD_H / 2 + 8);
    const my = (sy + ey) / 2;
    return `M${sx} ${sy} C ${sx} ${my}, ${ex} ${my}, ${ex} ${ey}`;
  });
  const cycle = 0.5 * (n - 1) + 2.2; // seconds for one full pass

  return (
    <div className="relative border border-bone/15 bg-[#120c0c]">
      <div className="notation flex items-center justify-between border-b border-bone/10 px-4 py-2.5 text-dust">
        <span>Analysis board · architecture</span>
        <span>
          {n} squares · {n - 1} moves
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`Architecture: ${nodes.map((x) => x.label).join(" → ")}`}>
        <defs>
          <pattern id={`sq-${id}`} width="125" height="105" patternUnits="userSpaceOnUse">
            <rect width="125" height="105" fill="#140d0d" />
            <rect width="62.5" height="52.5" fill="#1b1111" />
            <rect x="62.5" y="52.5" width="62.5" height="52.5" fill="#1b1111" />
          </pattern>
          <marker id={`ah-${id}`} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto">
            <path d="M0 0L10 5L0 10z" fill="#c0392b" />
          </marker>
        </defs>
        <rect width={W} height={H} fill={`url(#sq-${id})`} />
        {/* file letters, like the edge of a real board */}
        {"abcdefgh".split("").map((f, i) => (
          <text key={f} x={31 + i * 125} y={H - 10} fill="#c9a9a0" fillOpacity="0.35" fontSize="13" fontFamily="var(--font-mono)">
            {f}
          </text>
        ))}

        {arrows.map((d, i) => (
          <g key={i}>
            <path d={d} fill="none" stroke="#f3e9dc" strokeOpacity="0.08" strokeWidth="10" strokeLinecap="round" />
            <path
              d={d}
              pathLength={1}
              fill="none"
              stroke="#c0392b"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="1"
              markerEnd={`url(#ah-${id})`}
              style={{
                strokeDashoffset: active ? undefined : 0,
                animation: active ? `archdraw ${cycle}s ${i * 0.5}s cubic-bezier(.6,0,.3,1) infinite` : "none",
              }}
            />
          </g>
        ))}

        {pts.map((p, i) => {
          const node = nodes[i];
          const piece = LADDER[Math.min(i, LADDER.length - 1)];
          return (
            <g key={node.label} transform={`translate(${p.x - CARD_W / 2} ${p.y - CARD_H / 2})`}>
              <rect width={CARD_W} height={CARD_H} fill="#0e0b0a" stroke="#f3e9dc" strokeOpacity="0.22" />
              <rect width="4" height={CARD_H} fill="#c0392b" />
              <g transform="translate(14 22) scale(0.42)">
                <path d={PIECE_PATHS[piece]} fill="#f3e9dc" />
              </g>
              <text x="64" y="30" fill="#c0392b" fontSize="12" fontFamily="var(--font-mono)" letterSpacing="2">
                {String(i + 1).padStart(2, "0")}
              </text>
              <text x="64" y="58" fill="#f3e9dc" fontSize="21" fontFamily="var(--font-serif)">
                {node.label}
              </text>
              <text x="64" y="78" fill="#c9a9a0" fontSize="11.5" fontFamily="var(--font-sans)">
                {node.tech}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
