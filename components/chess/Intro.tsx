"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { PIECE_PATHS } from "@/lib/piecePaths";
import { getLenis, scrollState } from "@/lib/store";
import { SCENE_READY } from "@/lib/perf";

gsap.registerPlugin(MorphSVGPlugin);

/** Fires once the intro has handed the page over to the hero. */
export const INTRO_DONE = "intro:done";

/** Longest we'll hold the first frame waiting for the 3D hero to warm up. */
const MAX_WAIT_MS = 2200;

const finish = () => {
  scrollState.introDone = true;
  gsap.to(scrollState, { reveal: 1, duration: 2.2, ease: "power3.out" });
  window.dispatchEvent(new Event(INTRO_DONE));
};

const blockTouch = (e: TouchEvent) => e.preventDefault();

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
    // iOS ignores overflow:hidden on <html> for touch scrolling
    window.addEventListener("touchmove", blockTouch, { passive: false });
    const lenisTimer = setTimeout(() => getLenis()?.stop(), 0);
    let waitTimer: ReturnType<typeof setTimeout> | undefined;
    let onReady: (() => void) | undefined;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      // the browser may restore the old scroll position on refresh; the intro always starts at the top
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      window.scrollTo(0, 0);
      const notation = q("[data-notation]")[0] as HTMLElement;
      const caption = q("[data-caption]")[0] as HTMLElement;
      const rank = { v: 4 };
      const typed = { v: 0 };
      let lastNotation = "";
      let lastCaption = "";

      gsap.set(q("[data-sq]"), { scale: 0, opacity: 0, force3D: true });
      // origin sits in the queen's body so the dive lands on solid colour, not between the crown points
      gsap.set(q("[data-piece]"), { scale: 0, transformOrigin: "50% 72%", force3D: true });
      gsap.set(q("[data-meta]"), { opacity: 0, y: 10 });
      gsap.set(q("[data-fill]"), { opacity: 0 });

      // the name fades in straight away so a short wait for the 3D scene never looks like a blank screen
      gsap.to(q("[data-clock]"), { opacity: 1, duration: 0.5, ease: "power2.out" });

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
        window.removeEventListener("touchmove", blockTouch);
        getLenis()?.start();
        setGone(true);
      };
      endRef.current = () => {
        tl.current?.kill();
        end();
      };

      const t = gsap.timeline({ paused: true, defaults: { ease: "power3.out" }, onComplete: end });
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
              const s = r >= 8 ? "e8=Q" : `${r - 3}. e${r}`;
              if (s !== lastNotation) notation.textContent = lastNotation = s;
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
        .to(
          typed,
          {
            v: 1,
            duration: 0.7,
            ease: "none",
            onUpdate: () => {
              const from = "day one";
              const to = "one day";
              const k = typed.v;
              const s =
                k < 0.5
                  ? from.slice(0, Math.round(from.length * (1 - k * 2))) + "_"
                  : to.slice(0, Math.round(to.length * (k - 0.5) * 2)) + (k < 1 ? "_" : "");
              if (s !== lastCaption) caption.textContent = lastCaption = s;
            },
          },
          "<0.1",
        )
        // 5. the queen dives into the camera. Scaling an SVG to 60× forced the browser to
        // re-rasterise a ~15,000px layer every frame; instead she grows to 9× (cheap, GPU-scaled)
        // while a flat oxblood layer fades up underneath to finish the "fill the screen" moment.
        .to(q("[data-meta]"), { opacity: 0, y: -10, duration: 0.25, stagger: 0.05 }, "+=0.25")
        .to(q("[data-chrome]"), { opacity: 0, duration: 0.25 }, "<")
        .to(q("[data-piece]"), { scale: 9, duration: 0.9, ease: "expo.in" }, "<0.1")
        .to(q("[data-fill]"), { opacity: 1, duration: 0.35, ease: "power2.in" }, "-=0.35")
        // 6. hand over: the curtain lifts off the 3D hero (transform, not clip-path → stays on the compositor)
        .set(root.current, { backgroundColor: "#4a1010" })
        .set(q("[data-piece-wrap]"), { autoAlpha: 0 })
        .call(handOver)
        .to(root.current, { yPercent: -100, duration: 0.9, ease: "expo.inOut", force3D: true });

      // Start once the 3D hero has compiled its shaders (or after MAX_WAIT_MS, whichever is first),
      // so that work can't land mid-animation. Two rAFs let the browser paint the first frame first.
      let started = false;
      const start = () => {
        if (started) return;
        started = true;
        clearTimeout(waitTimer);
        if (onReady) window.removeEventListener(SCENE_READY, onReady);
        requestAnimationFrame(() => requestAnimationFrame(() => t.play()));
      };
      if (scrollState.sceneReady) start();
      else {
        onReady = start;
        window.addEventListener(SCENE_READY, onReady, { once: true });
        waitTimer = setTimeout(start, MAX_WAIT_MS);
      }
    }, root);

    return () => {
      clearTimeout(lenisTimer);
      clearTimeout(waitTimer);
      if (onReady) window.removeEventListener(SCENE_READY, onReady);
      window.removeEventListener("touchmove", blockTouch);
      html.style.overflow = "";
      ctx.revert();
    };
  }, []);

  const skip = () => endRef.current();

  if (gone) return null;

  return (
    <div
      ref={root}
      className="grain fixed inset-0 z-[100] flex touch-none select-none items-center justify-center overflow-hidden bg-oxblood text-bone"
      style={{ willChange: "transform", contain: "strict" }}
      aria-label="Intro animation"
      role="presentation"
    >
      {/* the board */}
      <div className="absolute grid grid-cols-8" style={{ width: "min(56vmin, 88vw)", height: "min(56vmin, 88vw)" }} aria-hidden>
        {Array.from({ length: 64 }).map((_, i) => {
          const dark = (Math.floor(i / 8) + (i % 8)) % 2 === 1;
          return <div key={i} data-sq className={dark ? "bg-blood" : "bg-bone"} />;
        })}
      </div>

      {/* the piece */}
      <div data-piece-wrap className="absolute flex flex-col items-center" style={{ willChange: "transform" }}>
        <svg
          data-piece
          viewBox="0 0 100 120"
          style={{ width: "24vmin", height: "29vmin", willChange: "transform" }}
          aria-hidden
        >
          <path d={PIECE_PATHS.pawn} fill="#f3e9dc" />
        </svg>
      </div>

      {/* flat colour that finishes the queen's dive */}
      <div data-fill className="pointer-events-none absolute inset-0 bg-oxblood opacity-0" aria-hidden />

      <div
        className="absolute flex flex-col items-center gap-2"
        style={{ bottom: "max(8vh, calc(env(safe-area-inset-bottom) + 5.5rem))" }}
        data-flip
      >
        <span data-meta data-notation className="font-mono text-sm tracking-[0.3em] sm:text-base">
          1. e4
        </span>
        <span data-meta data-caption className="min-h-[1.5em] font-serif text-2xl italic sm:text-3xl">
          day one
        </span>
      </div>

      <div
        data-flip
        data-chrome
        data-clock
        className="notation absolute left-5 opacity-0 sm:left-6"
        style={{ top: "max(1.5rem, env(safe-area-inset-top))" }}
      >
        Jay Pandya · Portfolio · 2026
      </div>
      <button
        onClick={skip}
        data-flip
        data-chrome
        className="notation absolute right-5 touch-manipulation border border-current px-4 py-2 transition-colors hover:bg-bone hover:text-oxblood sm:right-6"
        style={{ bottom: "max(1.5rem, calc(env(safe-area-inset-bottom) + 0.75rem))" }}
      >
        Skip intro
      </button>
    </div>
  );
}
