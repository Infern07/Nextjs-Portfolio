"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { LINES, type Line } from "@/lib/content";
import { scrollToId } from "@/lib/store";
import ReplayBoard from "./ReplayBoard";
import ProjectVisual from "./visuals/ProjectVisual";

gsap.registerPlugin(ScrollTrigger);

const pad = (n: number) => String(n).padStart(2, "0");

function GameCard({ line, i, active }: { line: Line; i: number; active: boolean }) {
  return (
    <article className="flex h-full w-full flex-col">
      <header className="notation flex flex-wrap items-center gap-x-6 gap-y-1 border-y border-bone/15 py-3 text-dust">
        <span className="text-bone">
          Game {pad(i + 1)} / {pad(LINES.length)}
        </span>
        <span>{line.tactic}</span>
        {line.year && <span>{line.year}</span>}
        <span className="ml-auto flex items-center gap-3">
          eval <span className="text-bone">{line.eval}</span>
          <span className="font-serif text-2xl normal-case tracking-normal text-check">{line.result}</span>
        </span>
      </header>

      {/* desktop: both columns hang from the same top line, so every game lines up the same way */}
      <div className="mt-6 grid gap-8 lg:mt-[clamp(1rem,3vh,1.75rem)] lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start lg:gap-12">
        <div className="flex flex-col">
          <ReplayBoard {...line.board} playing={active} className="w-full max-w-[240px] lg:max-w-[min(220px,24vh)]" />
          <div className="mt-3 min-h-[1.25rem] font-mono text-sm text-check lg:truncate" title={line.pgn}>
            {line.pgn}
          </div>
          <h3 className="mt-3 font-serif text-5xl leading-[0.95] lg:text-[clamp(2.25rem,5.5vh,3rem)]">{line.name}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-bone/75 lg:text-[clamp(13px,1.8vh,15px)]">{line.summary}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {line.stack.map((s) => (
              <span key={s} className="notation border border-bone/20 px-2.5 py-1 text-dust">
                {s}
              </span>
            ))}
          </div>
          {line.href && (
            <a
              href={line.href}
              target="_blank"
              rel="noreferrer"
              className="notation mt-5 inline-flex w-fit items-center gap-2 bg-bone px-4 py-3 text-ink transition-colors hover:bg-check hover:text-bone"
            >
              {line.linkLabel} <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
        </div>

        {/* each game gets its own kind of visual (broadcast, eval bar, scoresheet, before/after, explorer) */}
        <div className="min-w-0">
          <ProjectVisual line={line} active={active} />
        </div>
      </div>
    </article>
  );
}

export default function Projects() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const mm = gsap.matchMedia();

    // desktop: pin the section and move the track sideways
    mm.add("(min-width: 1024px)", () => {
      const el = track.current!;
      const distance = () => el.scrollWidth - window.innerWidth;
      const tween = gsap.to(el, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          pin: true,
          scrub: 0.6,
          end: () => `+=${distance()}`,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
            // the first card is in view once the intro panel has slid past
            const cards = el.querySelectorAll<HTMLElement>("[data-card]");
            const mid = window.innerWidth / 2;
            let idx = 0;
            cards.forEach((c, k) => {
              const r = c.getBoundingClientRect();
              if (r.left < mid) idx = k;
            });
            setActive((prev) => (prev === idx ? prev : idx));
          },
        },
      });
      return () => tween.scrollTrigger?.kill();
    });

    // mobile: plain vertical list, each card plays when it's on screen
    mm.add("(max-width: 1023px)", () => {
      const triggers = Array.from(track.current!.querySelectorAll<HTMLElement>("[data-card]")).map((c, k) =>
        ScrollTrigger.create({ trigger: c, start: "top 60%", end: "bottom 40%", onToggle: (s) => s.isActive && setActive(k) }),
      );
      return () => triggers.forEach((t) => t.kill());
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="projects" ref={section} className="relative bg-[#0a0808] lg:h-[100svh] lg:overflow-hidden">
      {/* progress across the games */}
      <div className="absolute inset-x-0 top-[72px] z-10 hidden px-12 lg:block">
        <div className="notation flex items-center gap-6 text-dust">
          <span>Issue n°03 · Games played</span>
          <ol className="ml-auto flex gap-5">
            {LINES.map((l, k) => (
              <li key={l.name}>
                <button onClick={() => scrollToId("projects")} className={k === active ? "text-bone" : "text-dust/50"} tabIndex={-1}>
                  {pad(k + 1)} {l.name}
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-3 h-px bg-bone/15">
          <div ref={bar} className="h-px origin-left bg-check" style={{ transform: "scaleX(0)" }} />
        </div>
      </div>

      <div
        ref={track}
        className="flex flex-col gap-24 px-6 py-24 lg:h-full lg:w-max lg:flex-row lg:items-stretch lg:gap-0 lg:px-0 lg:py-0"
      >
        {/* intro panel */}
        <div className="flex shrink-0 flex-col justify-center lg:h-full lg:w-[44vw] lg:pl-12 lg:pr-16">
          <div className="notation text-dust lg:hidden">Issue n°03 · Games played</div>
          <h2 className="display mt-6 text-[15vw] lg:mt-0 lg:text-[7vw]">
            <span className="block italic">Five games,</span>
            <span className="block">
              annotated<span className="text-check">.</span>
            </span>
          </h2>
          <p className="mt-8 max-w-md text-lg leading-relaxed text-bone/70">
            Every project is a game I played: the key move, the board, the live result, and the line of play underneath it.
          </p>
          <div className="notation mt-10 hidden items-center gap-3 text-dust lg:flex">
            Keep scrolling <span className="inline-block h-px w-16 bg-dust/50" /> the page moves sideways
          </div>
        </div>

        {LINES.map((line, i) => (
          <div
            key={line.name}
            data-card
            className="shrink-0 lg:h-full lg:w-[min(1240px,88vw)] lg:overflow-hidden lg:border-l lg:border-bone/10 lg:px-12 lg:pb-8 lg:pt-[124px]"
          >
            <GameCard line={line} i={i} active={active === i} />
          </div>
        ))}

        {/* outro panel */}
        <div className="flex shrink-0 flex-col justify-center lg:h-full lg:w-[46vw] lg:border-l lg:border-bone/10 lg:px-16">
          <div className="notation text-dust">Next game</div>
          <div className="display mt-4 text-[13vw] lg:text-[6vw]">
            <span className="block italic">Yours,</span>
            <span className="block">maybe?</span>
          </div>
          <button
            onClick={() => scrollToId("contact")}
            className="notation mt-10 w-fit border border-bone/40 px-5 py-3 transition-colors hover:bg-bone hover:text-ink"
          >
            Make the first move →
          </button>
        </div>
      </div>
    </section>
  );
}
