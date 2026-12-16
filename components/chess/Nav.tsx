"use client";

import { useEffect, useState } from "react";
import PieceIcon from "./PieceIcon";
import { PROFILE } from "@/lib/content";
import { scrollToId } from "@/lib/store";

const LINKS = [
  { id: "about", san: "1.", label: "Opening" },
  { id: "experience", san: "2.", label: "Middlegame" },
  { id: "projects", san: "3.", label: "Analysis" },
  { id: "skills", san: "4.", label: "Anatomy" },
  { id: "contact", san: "5.", label: "Promotion" },
];

const pad = (n: number) => String(n).padStart(2, "0");

/** A two-sided chess clock: the visitor's time on the page vs. Jay's local time. */
function ChessClock() {
  const [you, setYou] = useState(0);
  const [jay, setJay] = useState("--:--");

  useEffect(() => {
    const start = Date.now();
    const tick = () => {
      setYou(Math.floor((Date.now() - start) / 1000));
      setJay(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date()),
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="notation hidden items-stretch border border-bone/40 sm:flex" title="Your time on the page · Jay's local time">
      <span className="px-3 py-1.5">
        You <span className="tabular-nums">{pad(Math.floor(you / 60))}:{pad(you % 60)}</span>
      </span>
      <span className="bg-bone px-3 py-1.5 text-ink">
        Jay <span className="tabular-nums">{jay}</span> IST
      </span>
    </div>
  );
}

export default function Nav() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 mix-blend-difference">
      <div className="pointer-events-auto flex items-center justify-between gap-6 px-5 py-4 text-bone md:px-8">
        <button onClick={() => scrollToId("top")} className="flex items-center gap-2" aria-label="Back to top">
          <PieceIcon piece="pawn" className="h-7 w-6" />
          <span className="font-serif text-xl italic">Jay Pandya</span>
        </button>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Sections">
          {LINKS.map((l) => (
            <button key={l.id} onClick={() => scrollToId(l.id)} className="group notation flex gap-1.5">
              <span className="opacity-50">{l.san}</span>
              <span className="relative">
                {l.label}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-current transition-all duration-300 group-hover:w-full" />
              </span>
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ChessClock />
          <a
            href={PROFILE.resume}
            download
            className="notation border border-bone/40 px-3 py-1.5 transition-colors hover:bg-bone hover:text-ink"
            title="Download resume"
          >
            PGN ↓
          </a>
        </div>
      </div>
    </header>
  );
}
