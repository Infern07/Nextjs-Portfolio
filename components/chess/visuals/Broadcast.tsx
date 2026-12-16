"use client";

import { useEffect, useState } from "react";
import type { Line, Visual } from "@/lib/content";
import LiveScreen from "./LiveScreen";

type V = Extract<Visual, { kind: "broadcast" }>;
const pad = (n: number) => String(n).padStart(2, "0");

/** The real site, framed like a tournament stream: live tag, clock, and the "moves" (chapters) alongside. */
export default function Broadcast({ v, line, active }: { v: V; line: Line; active: boolean }) {
  const [secs, setSecs] = useState(0);
  const chapter = Math.floor(secs / 3) % v.chapters.length;

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [active]);

  return (
    <div className="border border-bone/15 bg-[#120c0c]">
      <div className="notation flex items-center gap-4 border-b border-bone/10 px-4 py-2.5 text-dust">
        <span className="flex items-center gap-2 bg-check px-2 py-0.5 text-bone">
          <span className={`h-1.5 w-1.5 rounded-full bg-bone ${active ? "animate-pulse" : ""}`} /> Live
        </span>
        <span className="text-bone">Jay</span>
        <span>vs.</span>
        <span>the brief</span>
        <span className="ml-auto hidden sm:inline">Broadcast · round 1</span>
      </div>

      <div className="grid sm:grid-cols-[minmax(0,1fr)_150px]">
        <div className="relative aspect-video w-full lg:aspect-auto lg:h-[min(420px,calc(100svh-330px))]">
          <LiveScreen url={line.href} name={line.name} active={active} video={v.video} poster={v.poster} />
        </div>

        <div className="flex flex-row gap-4 border-t border-bone/10 p-4 sm:flex-col sm:border-l sm:border-t-0">
          <div>
            <div className="notation text-dust">Clock</div>
            <div className="mt-1 font-mono text-2xl tabular-nums text-bone">
              {pad(Math.floor(secs / 60) % 60)}:{pad(secs % 60)}
            </div>
          </div>
          <ol className="notation flex-1 space-y-2 text-dust">
            {v.chapters.map((c, i) => (
              <li key={c} className={`transition-colors duration-300 ${i === chapter && active ? "text-bone" : ""}`}>
                <span className="text-check">{i + 1}.</span> {c}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
