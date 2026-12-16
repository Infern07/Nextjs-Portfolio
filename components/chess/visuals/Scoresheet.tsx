"use client";

import { useEffect, useState } from "react";
import type { Line, Visual } from "@/lib/content";

type V = Extract<Visual, { kind: "scoresheet" }>;

/** A tournament scoresheet on bone paper. Moves "write themselves in" when the game comes on screen. */
export default function Scoresheet({ v, line, active }: { v: V; line: Line; active: boolean }) {
  const total = v.moves.length * 2 + 1; // every half-move, then the result
  const [written, setWritten] = useState(0);

  useEffect(() => {
    if (!active) return;
    if (written >= total) return;
    const id = setTimeout(() => setWritten((w) => w + 1), written === 0 ? 300 : 380);
    return () => clearTimeout(id);
  }, [active, written, total]);

  const ink = (k: number) =>
    `transition-all duration-500 ${written > k ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"}`;

  return (
    <div className="relative bg-parchment p-5 text-oxblood md:px-7 md:py-5">
      <div className="notation flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-oxblood pb-3">
        <span>Official scoresheet</span>
        <span className="text-blood/70">Round 3 · {line.year || "—"}</span>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
        <div className="flex gap-2 border-b border-oxblood/25 pb-1">
          <dt className="notation pt-0.5 text-blood/70">White</dt>
          <dd className="font-serif text-lg italic">Jay Pandya</dd>
        </div>
        <div className="flex gap-2 border-b border-oxblood/25 pb-1">
          <dt className="notation pt-0.5 text-blood/70">Black</dt>
          <dd className="font-serif text-lg italic">{v.black}</dd>
        </div>
        <div className="col-span-2 flex gap-2 border-b border-oxblood/25 pb-1">
          <dt className="notation pt-0.5 text-blood/70">Event</dt>
          <dd className="font-serif text-lg italic">{v.event}</dd>
        </div>
      </dl>

      <table className="mt-4 w-full table-fixed border-collapse">
        <thead>
          <tr className="notation text-left text-blood/70">
            <th className="w-10 pb-2 font-normal">#</th>
            <th className="pb-2 font-normal">White</th>
            <th className="pb-2 font-normal">Black</th>
          </tr>
        </thead>
        <tbody className="font-serif text-xl italic xl:text-2xl">
          {v.moves.map(([w, b], i) => (
            <tr key={i} className="border-t border-oxblood/20">
              <td className="notation py-2 not-italic text-blood/70">{i + 1}.</td>
              <td className="py-2 pr-3">
                <span className={`inline-block ${ink(i * 2)}`}>{w}</span>
              </td>
              <td className="py-2">
                <span className={`inline-block ${ink(i * 2 + 1)}`}>{b}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-3 flex items-end justify-between border-t-2 border-oxblood pt-3">
        <span className="notation text-blood/70">Signed · J.P.</span>
        <span className={`font-serif text-4xl ${ink(total - 1)}`}>{line.result}</span>
      </div>
    </div>
  );
}
