"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { PIECE_PATHS } from "@/lib/piecePaths";
import { PROFILE, PROMOTIONS } from "@/lib/content";
import PieceIcon from "./PieceIcon";
import Reveal from "./Reveal";
import Ticker from "./Ticker";

gsap.registerPlugin(MorphSVGPlugin);

export default function Contact() {
  const morph = useRef<SVGPathElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!morph.current) return;
    const target = hover === null ? PIECE_PATHS.pawn : PIECE_PATHS[PROMOTIONS[hover].piece];
    gsap.to(morph.current, { morphSVG: target, duration: 0.55, ease: "expo.out", overwrite: true });
  }, [hover]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <>
      <Reveal as="section" id="contact" className="grain relative overflow-hidden bg-bone pb-20 pt-28 text-oxblood md:pt-40">
        <div className="mx-auto max-w-[1400px] px-6 md:px-12">
          <div className="notation flex items-center gap-6 border-y border-oxblood/30 py-3">
            <span>Issue n°05</span>
            <span>Promotion</span>
            <span className="ml-auto">e7 → e8</span>
          </div>

          <div className="mt-14 grid items-end gap-10 md:grid-cols-12">
            <h2 className="display text-[15vw] md:col-span-8 md:text-[8.5vw]">
              <span className="mask">
                <span data-rise className="block italic">
                  Your move.
                </span>
              </span>
              <span className="mask">
                <span data-rise className="block">
                  Choose the promotion.
                </span>
              </span>
            </h2>
            <div className="flex justify-center md:col-span-4" aria-hidden>
              <svg viewBox="0 0 100 120" className="h-56 w-48 md:h-72 md:w-60">
                <path ref={morph} d={PIECE_PATHS.pawn} fill="#4a1010" />
              </svg>
            </div>
          </div>

          <ul className="mt-14 grid gap-px bg-oxblood/25 sm:grid-cols-2 lg:grid-cols-4">
            {PROMOTIONS.map((p, i) => (
              <li key={p.piece} data-fade>
                <a
                  href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(p.subject)}`}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  className="group flex h-full flex-col justify-between gap-12 bg-bone p-7 transition-colors duration-300 hover:bg-oxblood hover:text-bone"
                >
                  <div className="notation flex justify-between">
                    <span>e8={p.piece === "knight" ? "N" : p.piece[0].toUpperCase()}</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
                  </div>
                  <PieceIcon piece={p.piece} className="h-20 w-16 transition-transform duration-500 group-hover:-translate-y-2" />
                  <div>
                    <div className="font-serif text-4xl">{p.title}</div>
                    <div className="notation mt-2 opacity-70">{p.sub}</div>
                  </div>
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-16 flex flex-col gap-6 border-t border-oxblood/30 pt-8 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <a href={`mailto:${PROFILE.email}`} className="font-serif text-3xl underline decoration-1 underline-offset-8 hover:text-check md:text-5xl">
                {PROFILE.email}
              </a>
              <button onClick={copy} className="border border-oxblood/30 p-2 hover:bg-oxblood hover:text-bone" aria-label="Copy email address">
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
            <div className="notation flex flex-wrap gap-6">
              <a href={PROFILE.links.github} target="_blank" rel="noreferrer" className="hover:text-check">
                GitHub ↗
              </a>
              <a href={PROFILE.links.linkedin} target="_blank" rel="noreferrer" className="hover:text-check">
                LinkedIn ↗
              </a>
              <a href={PROFILE.resume} download className="hover:text-check">
                Resume (PGN) ↓
              </a>
            </div>
          </div>
        </div>
      </Reveal>

      <footer className="relative overflow-hidden bg-ink pt-10 text-bone">
        <Ticker className="border-y border-bone/15 text-dust" text="Thanks for playing · GG · Day one → one day · " />
        <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-6 pb-8 pt-16 md:flex-row md:items-end md:justify-between md:px-12">
          <div className="display text-[38vw] leading-[0.75] md:text-[22vw]">
            1<span className="text-check">–</span>0
          </div>
          <div className="notation space-y-2 text-dust md:text-right">
            <div>© {new Date().getFullYear()} Jay Pandya</div>
            <div>{PROFILE.location}</div>
            <div>Built with Next.js, three.js and GSAP</div>
          </div>
        </div>
      </footer>
    </>
  );
}
