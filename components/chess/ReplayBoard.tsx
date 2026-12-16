"use client";

import { useEffect, useMemo, useState } from "react";
import type { BoardPiece, Square } from "@/lib/content";
import PieceIcon from "./PieceIcon";

const FILES = "abcdefgh";
const xy = (sq: Square) => ({ x: FILES.indexOf(sq[0]), y: 8 - Number(sq[1]) });

/**
 * A tiny 8×8 board that replays a few moves on a loop.
 * Captures are handled by removing whatever stood on the destination square.
 */
export default function ReplayBoard({
  pieces,
  moves,
  threats = [],
  playing,
  className,
}: {
  pieces: BoardPiece[];
  moves: [Square, Square][];
  threats?: Square[];
  playing: boolean;
  className?: string;
}) {
  // step 0 = start position, step n = after n moves; one extra beat of rest at the end
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setStep((s) => (s >= moves.length + 1 ? 0 : s + 1)), 1100);
    return () => clearInterval(id);
  }, [playing, moves.length]);

  const shown = Math.min(step, moves.length);

  const state = useMemo(() => {
    let list = pieces.map((p) => ({ ...p, alive: true }));
    for (let i = 0; i < shown; i++) {
      const [from, to] = moves[i];
      list = list.map((p) => (p.alive && p.sq === to ? { ...p, alive: false } : p));
      list = list.map((p) => (p.alive && p.sq === from ? { ...p, sq: to } : p));
    }
    return list;
  }, [pieces, moves, shown]);

  const last = shown > 0 ? moves[shown - 1] : null;
  const done = shown === moves.length;

  return (
    <div className={`relative aspect-square ${className ?? ""}`} aria-hidden>
      <div className="grid h-full w-full grid-cols-8 grid-rows-8 border border-bone/20">
        {Array.from({ length: 64 }).map((_, i) => {
          const x = i % 8;
          const y = Math.floor(i / 8);
          const sq = `${FILES[x]}${8 - y}` as Square;
          const dark = (x + y) % 2 === 1;
          const isLast = last && (last[0] === sq || last[1] === sq);
          const isThreat = done && threats.includes(sq);
          return (
            <div
              key={sq}
              className={`relative transition-colors duration-300 ${dark ? "bg-[#2a1212]" : "bg-[#3d2a26]"}`}
              style={isLast ? { background: dark ? "#5a2a1a" : "#6e4a30" } : undefined}
            >
              {isThreat && <span className="absolute inset-[12%] rounded-full border-2 border-check" />}
            </div>
          );
        })}
      </div>
      {state.map((p) => {
        const { x, y } = xy(p.sq);
        return (
          <div
            key={p.id}
            className="absolute flex items-center justify-center transition-all duration-500 [transition-timing-function:cubic-bezier(.7,0,.2,1)]"
            style={{
              left: `${x * 12.5}%`,
              top: `${y * 12.5}%`,
              width: "12.5%",
              height: "12.5%",
              opacity: p.alive ? 1 : 0,
              transform: p.alive ? "scale(1)" : "scale(0.4)",
            }}
          >
            <PieceIcon
              piece={p.piece}
              className={`h-[86%] ${p.color === "w" ? "text-bone" : "text-check"} drop-shadow-[0_2px_3px_rgba(0,0,0,.6)]`}
            />
          </div>
        );
      })}
    </div>
  );
}
