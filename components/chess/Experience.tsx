"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MOVES } from "@/lib/content";
import PieceIcon from "./PieceIcon";
import Reveal from "./Reveal";
import Scramble from "./Scramble";

gsap.registerPlugin(ScrollTrigger);

const GLYPH_NOTE: Record<string, string> = {
  "!": "good move",
  "!?": "interesting move",
  "!!": "brilliant move",
};

/** Rank the pawn stands on for each move: it climbs one square per step of the career. */
const rankFor = (i: number) => 3 + i;

export default function Experience() {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const list = useRef<HTMLOListElement>(null);
  const rail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const triggers = items.current.map((el, i) =>
      ScrollTrigger.create({
        trigger: el,
        start: "top 55%",
        end: "bottom 55%",
        onToggle: (self) => self.isActive && setActive(i),
      }),
    );
    triggers.push(
      ScrollTrigger.create({
        trigger: list.current,
        start: "top 55%",
        end: "bottom 55%",
        scrub: true,
        onUpdate: (s) => {
          if (rail.current) rail.current.style.transform = `scaleY(${s.progress})`;
        },
      }),
    );
    return () => triggers.forEach((t) => t.kill());
  }, []);

  const m = MOVES[active];
  const rank = rankFor(active);

  return (
    <Reveal as="section" id="experience" className="relative overflow-x-clip bg-ink py-28 md:py-40">
      <div className="mx-auto max-w-[1400px] px-6 md:px-12">
        <div className="notation flex items-center gap-6 border-y border-bone/15 py-3 text-dust">
          <span>Issue n°02</span>
          <span>The middlegame</span>
          <span className="ml-auto hidden sm:inline">Annotated by the player</span>
        </div>

        <div className="mt-16 grid gap-12 md:grid-cols-12">
          {/* sticky: the pawn climbing the e-file + the current move */}
          <div className="md:col-span-5">
            <div className="md:sticky md:top-28">
              <h2 className="display text-[14vw] md:text-[5.6vw]">
                <span className="mask">
                  <span data-rise className="block italic">
                    Moves
                  </span>
                </span>
                <span className="mask">
                  <span data-rise className="block">
                    played so far
                  </span>
                </span>
              </h2>

              <div className="mt-12 hidden items-stretch gap-8 md:flex" aria-hidden>
                {/* the e-file */}
                <div className="relative flex flex-col-reverse border border-bone/20">
                  {Array.from({ length: 8 }).map((_, r) => {
                    const n = r + 1;
                    const dark = n % 2 === 1;
                    const future = n > rank;
                    return (
                      <div
                        key={n}
                        className={`relative flex h-[3.2vw] max-h-12 w-[3.2vw] max-w-12 items-center justify-center ${
                          dark ? "bg-[#2a1212]" : "bg-[#3d2a26]"
                        } ${future ? "opacity-40" : ""}`}
                      >
                        <span className="notation absolute -left-6 text-[10px] text-dust/60">{n}</span>
                        {n === 8 && <span className="notation text-[9px] text-check">=Q?</span>}
                      </div>
                    );
                  })}
                  <div
                    className="absolute inset-x-0 flex items-center justify-center transition-[bottom] duration-700 [transition-timing-function:cubic-bezier(.7,0,.2,1)]"
                    style={{ bottom: `${(rank - 1) * 12.5}%`, height: "12.5%" }}
                  >
                    <PieceIcon piece="pawn" className="h-[80%] text-bone drop-shadow-[0_4px_10px_rgba(192,57,43,.6)]" />
                  </div>
                </div>

                <div className="flex min-w-0 flex-col justify-end">
                  <div className="notation text-dust">
                    {m.date} · e{rank}
                  </div>
                  <div className="display mt-3 whitespace-nowrap text-[clamp(3.5rem,6.4vw,7.5rem)] leading-none text-bone">
                    <span className="text-dust/40">{m.no}</span>
                    <Scramble text={m.san} />
                    <span className="text-check">{m.glyph}</span>
                  </div>
                  <div className="notation mt-4 text-check">{m.glyph ? `${m.glyph} = ${GLYPH_NOTE[m.glyph]}` : "book move"}</div>
                  <div className="notation mt-6 max-w-[16rem] leading-relaxed text-dust/70">
                    Rank {rank} of 8. {8 - rank} squares to promotion.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* the move list */}
          <ol ref={list} className="relative md:col-span-7 md:pl-10">
            <div className="absolute bottom-0 left-0 top-0 hidden w-px bg-bone/15 md:block" aria-hidden>
              <div ref={rail} className="absolute inset-0 origin-top bg-check" style={{ transform: "scaleY(0)" }} />
            </div>
            {MOVES.map((mv, i) => (
              <li
                key={mv.san}
                ref={(el) => {
                  items.current[i] = el;
                }}
                className={`group relative border-t border-bone/15 py-10 transition-opacity duration-500 md:py-14 ${
                  i === active ? "opacity-100" : "md:opacity-35"
                }`}
              >
                {/* rail node */}
                <span
                  className={`absolute -left-10 top-14 hidden h-3 w-3 -translate-x-1/2 rotate-45 border md:block ${
                    i <= active ? "border-check bg-check" : "border-bone/30 bg-ink"
                  } transition-colors duration-500`}
                  aria-hidden
                />
                {/* watermark move number */}
                <span
                  className="display pointer-events-none absolute -top-2 right-0 select-none text-[9rem] text-bone/[0.04] md:text-[12rem]"
                  aria-hidden
                >
                  {i + 1}
                </span>

                <div className="notation relative flex flex-wrap items-center gap-x-4 gap-y-1 text-dust">
                  <span className="text-bone">
                    {mv.no} {mv.san}
                    <span className="text-check">{mv.glyph}</span>
                  </span>
                  <span>{mv.date}</span>
                  <span className="ml-auto">{mv.place}</span>
                </div>
                <h3 className="relative mt-4 font-serif text-4xl leading-tight md:text-5xl">
                  {mv.title}
                  <span className="block italic text-dust">{mv.org}</span>
                </h3>
                <p className="relative mt-5 max-w-xl font-serif text-xl italic text-bone/80">“{mv.note}”</p>
                <ul className="relative mt-6 space-y-2 text-bone/75">
                  {mv.points.map((p) => (
                    <li key={p} className="flex gap-3">
                      <span className="mt-[0.7em] h-px w-4 shrink-0 bg-check" />
                      {p}
                    </li>
                  ))}
                </ul>
                <div className="relative mt-6 flex flex-wrap gap-2">
                  {mv.stack.map((s) => (
                    <span key={s} className="notation border border-bone/20 px-2.5 py-1 text-dust">
                      {s}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Reveal>
  );
}
