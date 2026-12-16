"use client";

import { useEffect, useState } from "react";
import type { Visual } from "@/lib/content";

type V = Extract<Visual, { kind: "eval" }>;

/** eval → share of the bar that's white, like Lichess: 0 = even, ±5 ≈ decisive */
const share = (e: number) => Math.min(95, Math.max(5, 50 + e * 9));
const fmt = (e: number) => (e > 0 ? `+${e.toFixed(1)}` : e.toFixed(1));

/** Engine eval bar that swings through the key moments of the build. Click a moment to jump to it. */
export default function EvalLine({ v, active }: { v: V; active: boolean }) {
  const [idx, setIdx] = useState(0);
  const [held, setHeld] = useState(false);
  const cur = v.moments[idx];

  useEffect(() => {
    if (!active || held) return;
    const id = setInterval(() => setIdx((i) => (i + 1) % v.moments.length), 2600);
    return () => clearInterval(id);
  }, [active, held, v.moments.length]);

  return (
    <div className="border border-bone/15 bg-[#120c0c]">
      <div className="notation flex items-center justify-between border-b border-bone/10 px-4 py-2.5 text-dust">
        <span>Engine · critical moments</span>
        <span>
          eval <span className="text-bone">{fmt(cur.eval)}</span>
        </span>
      </div>

      <div className="grid grid-cols-[22px_minmax(0,1fr)] gap-5 p-4 md:gap-8 md:p-6">
        <div className="relative w-[22px] self-stretch overflow-hidden border border-bone/20 bg-[#1b1111]">
          <div
            className="absolute inset-x-0 bottom-0 bg-bone transition-[height] duration-700 [transition-timing-function:cubic-bezier(.7,0,.2,1)]"
            style={{ height: `${share(cur.eval)}%` }}
          />
          <div className="absolute inset-x-0 top-1/2 h-px bg-check/70" />
        </div>

        <ol className="space-y-1">
          {v.moments.map((m, i) => {
            const on = i === idx;
            return (
              <li key={m.title}>
                <button
                  onClick={() => {
                    setIdx(i);
                    setHeld(true);
                  }}
                  className={`w-full border-l-2 py-2.5 pl-4 text-left transition-all duration-300 ${
                    on ? "border-check opacity-100" : "border-bone/15 opacity-45 hover:opacity-75"
                  }`}
                >
                  <div className="notation flex gap-3 text-dust">
                    <span className={on ? "text-check" : ""}>
                      {m.move}
                      {m.glyph}
                    </span>
                    <span className="tabular-nums">{fmt(m.eval)}</span>
                  </div>
                  <div className="mt-1 font-serif text-2xl leading-tight text-bone md:text-3xl">{m.title}</div>
                  <div
                    className={`grid transition-[grid-template-rows] duration-500 ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                  >
                    <p className="overflow-hidden text-sm leading-relaxed text-bone/70">{m.note}</p>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
