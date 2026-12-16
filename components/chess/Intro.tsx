"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { PIECE_PATHS } from "@/lib/piecePaths";
import { getLenis, scrollState } from "@/lib/store";

gsap.registerPlugin(MorphSVGPlugin);

/** Fires once the intro has handed the page over to the hero. */
export const INTRO_DONE = "intro:done";

const finish = () => {
  scrollState.introDone = true;
  gsap.to(scrollState, { reveal: 1, duration: 2.2, ease: "power3.out" });
  window.dispatchEvent(new Event(INTRO_DONE));
};

export default function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const endRef = useRef<() => void>(() => {});
  const [gone, setGone] = useState(false);

  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce) {
      setGone(true);
      // give the hero a beat to mount before the camera drops in
      requestAnimationFrame(finish);
      return;
    }

    const html = document.documentElement;
    html.style.overflow = "hidden";
    const lenisTimer = setTimeout(() => getLenis()?.stop(), 0);

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      // the browser may restore the old scroll position on refresh; the intro always starts at the top
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      window.scrollTo(0, 0);
      const notation = q("[data-notation]")[0] as HTMLElement;
      const caption = q("[data-caption]")[0] as HTMLElement;
      const rank = { v: 4 };
      const typed = { v: 0 };

      gsap.set(q("[data-sq]"), { scale: 0, opacity: 0 });
      // origin sits in the queen's body so the dive lands on solid colour, not between the crown points
      gsap.set(q("[data-piece]"), { scale: 0, transformOrigin: "50% 72%" });
      gsap.set(q("[data-meta]"), { opacity: 0, y: 10 });

      let handedOver = false;
      const handOver = () => {
        if (handedOver) return;
        handedOver = true;
        finish();
      };
      let ended = false;
      const end = () => {
        if (ended) return;
        ended = true;
        handOver();
        html.style.overflow = "";
        getLenis()?.start();
        setGone(true);
      };
      endRef.current = () => {
        tl.current?.kill();
        end();
      };

      const t = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: end });
      t.timeScale(1.2); // whole intro ≈ 5s; tweak this one number to speed it up or slow it down
      tl.current = t;

      t
        // 1. the board draws itself, diagonal wave
        .to(q("[data-sq]"), {
          scale: 1,
          opacity: 1,
          duration: 0.45,
          stagger: { grid: [8, 8], from: "start", amount: 0.7 },
        })
        .to(q("[data-clock]"), { opacity: 1, duration: 0.3 }, 0.2)
        // 2. the board collapses into a single pawn
        .to(q("[data-sq]"), {
          scale: 0,
          opacity: 0,
          duration: 0.35,
          ease: "power2.in",
          stagger: { grid: [8, 8], from: "center", amount: 0.35 },
        })
        .to(q("[data-piece]"), { scale: 1, duration: 0.6, ease: "back.out(1.8)" }, "-=0.25")
        .to(q("[data-meta]"), { opacity: 1, y: 0, duration: 0.4, stagger: 0.08 }, "<0.1")
        // 3. the pawn marches up the e-file
        .fromTo(
          q("[data-piece-wrap]"),
          { y: "14vmin" },
          {
            y: "-12vmin",
            duration: 1.05,
            ease: "expo.inOut",
          },
          "+=0.15",
        )
        .to(
          rank,
          {
            v: 8,
            duration: 1.05,
            ease: "expo.inOut",
            onUpdate: () => {
              const r = Math.round(rank.v);
              notation.textContent = r >= 8 ? "e8=Q" : `${r - 3}. e${r}`;
            },
          },
          "<",
        )
        // 4. promotion: flash, invert, pawn becomes queen
        .to(root.current, { backgroundColor: "#f3e9dc", duration: 0.06, ease: "none" })
        .to(q("[data-piece] path"), { fill: "#4a1010", duration: 0.06, ease: "none" }, "<")
        .to(q("[data-flip]"), { color: "#4a1010", duration: 0.06, ease: "none" }, "<")
        .to(q("[data-piece] path"), { morphSVG: PIECE_PATHS.queen, duration: 0.55, ease: "power4.out" }, "<")
        .to(q("[data-piece]"), { scale: 1.3, duration: 0.55, ease: "power4.out" }, "<")
        // "day one" types itself out into "one day"
        .to(typed, {
          v: 1,
          duration: 0.7,
          ease: "none",
          onUpdate: () => {
            const from = "day one";
            const to = "one day";
            const k = typed.v;
            caption.textContent =
              k < 0.5
                ? from.slice(0, Math.round(from.length * (1 - k * 2))) + "_"
                : to.slice(0, Math.round(to.length * (k - 0.5) * 2)) + (k < 1 ? "_" : "");
          },
        }, "<0.1")
        // 5. the queen dives into the camera until she fills the screen
        .to(q("[data-meta]"), { opacity: 0, y: -10, duration: 0.25, stagger: 0.05 }, "+=0.25")
        .to(q("[data-chrome]"), { opacity: 0, duration: 0.25 }, "<")
        .to(q("[data-piece]"), { scale: 60, duration: 0.9, ease: "expo.in" }, "<0.1")
        // 6. hand over: the curtain lifts off the 3D hero
        .set(root.current, { backgroundColor: "#4a1010" })
        .call(handOver)
        .to(root.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.9, ease: "expo.inOut" });
    }, root);

    return () => {
      clearTimeout(lenisTimer);
      html.style.overflow = "";
      ctx.revert();
    };
  }, []);

  const skip = () => endRef.current();

  if (gone) return null;

  return (
    <div
      ref={root}
      className="grain fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-oxblood text-bone"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
      aria-label="Intro animation"
      role="presentation"
    >
      {/* the board */}
      <div className="absolute grid grid-cols-8" style={{ width: "56vmin", height: "56vmin" }} aria-hidden>
        {Array.from({ length: 64 }).map((_, i) => {
          const dark = (Math.floor(i / 8) + (i % 8)) % 2 === 1;
          return <div key={i} data-sq className={dark ? "bg-blood" : "bg-bone"} />;
        })}
      </div>

      {/* the piece */}
      <div data-piece-wrap className="absolute flex flex-col items-center">
        <svg data-piece viewBox="0 0 100 120" style={{ width: "24vmin", height: "29vmin" }} aria-hidden>
          <path d={PIECE_PATHS.pawn} fill="#f3e9dc" />
        </svg>
      </div>

      <div className="absolute bottom-[8vh] flex flex-col items-center gap-2" data-flip>
        <span data-meta data-notation className="font-mono text-base tracking-[0.3em]">
          1. e4
        </span>
        <span data-meta data-caption className="min-h-[1.5em] font-serif text-3xl italic">
          day one
        </span>
      </div>

      <div data-flip data-chrome className="notation absolute left-6 top-6 opacity-0" data-clock>
        Jay Pandya · Portfolio · 2026
      </div>
      <button
        onClick={skip}
        data-flip
        data-chrome
        className="notation absolute bottom-6 right-6 border border-current px-4 py-2 transition-colors hover:bg-bone hover:text-oxblood"
      >
        Skip intro
      </button>
    </div>
  );
}
