"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SHOWROOM_STOPS } from "@/lib/content";
import { scrollState } from "@/lib/store";
import { useInView } from "@/components/three/useInView";
import { INTRO_DONE } from "./Intro";

gsap.registerPlugin(ScrollTrigger);

const ShowroomScene = dynamic(() => import("@/components/three/ShowroomScene"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-ink" />,
});

export default function Showroom() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const stops = useRef<(HTMLDivElement | null)[]>([]);
  const moves = useRef<(HTMLLIElement | null)[]>([]);
  const bar = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, "0px");
  // The intro covers the hero for ~5s. The scene renders only until its shaders are warm,
  // then sleeps so the GPU and main thread are free for the intro, and wakes at hand-over.
  const [introDone, setIntroDone] = useState(false);
  const [warm, setWarm] = useState(false);
  useEffect(() => {
    if (scrollState.introDone) return setIntroDone(true);
    const on = () => setIntroDone(true);
    window.addEventListener(INTRO_DONE, on, { once: true });
    return () => window.removeEventListener(INTRO_DONE, on);
  }, []);
  const active = inView && (introDone || !warm);

  useEffect(() => {
    const n = SHOWROOM_STOPS.length;

    const paint = (p: number) => {
      scrollState.hero = p;
      stops.current.forEach((el, i) => {
        if (!el) return;
        const c = i / (n - 1);
        const d = Math.abs(p - c) * (n - 1); // 0 at the stop, 1 at the next one
        const o = Math.max(0, 1 - d * 2.6);
        el.style.opacity = String(o);
        el.style.transform = `translate3d(0, ${(p - c) * -260}px, 0)`;
        el.style.pointerEvents = o > 0.5 ? "auto" : "none";
      });
      const idx = Math.round(p * (n - 1));
      moves.current.forEach((el, i) => el?.classList.toggle("is-on", i === idx));
      if (bar.current) bar.current.style.transform = `scaleY(${p})`;
    };

    const st = ScrollTrigger.create({
      trigger: section.current,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => paint(self.progress),
    });
    paint(0);

    // entrance after the intro curtain lifts
    const first = stops.current[0];
    const enter = () => {
      if (!first) return;
      gsap.fromTo(
        first.querySelectorAll("[data-rise]"),
        { yPercent: 110 },
        { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.08, delay: 0.2 },
      );
      gsap.fromTo(
        first.querySelectorAll("[data-fade]"),
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, delay: 0.6 },
      );
    };
    if (scrollState.introDone) enter();
    else window.addEventListener(INTRO_DONE, enter, { once: true });
    return () => {
      st.kill();
      window.removeEventListener(INTRO_DONE, enter);
    };
  }, []);

  return (
    <section id="top" ref={section} className="relative" style={{ height: `${SHOWROOM_STOPS.length * 100 + 40}vh` }}>
      <div ref={stage} className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute inset-0">
          <ShowroomScene active={active} onReady={() => setWarm(true)} />
        </div>

        {/* vignette so type always reads */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 70% 55%, transparent 35%, rgba(14,11,10,.75) 100%), linear-gradient(90deg, rgba(14,11,10,.85) 0%, rgba(14,11,10,.2) 45%, transparent 60%)",
          }}
        />

        {/* copy for each stop */}
        {SHOWROOM_STOPS.map((s, i) => {
          const H = i === 0 ? "h1" : "h2";
          return (
            <div
              key={s.move}
              className="absolute inset-x-0 top-[13vh] px-6 md:left-[6vw] md:right-auto md:top-1/2 md:max-w-[46vw] md:-translate-y-1/2 md:px-0"
            >
            <div ref={(el) => {
                  stops.current[i] = el;
                }} style={{ opacity: i === 0 ? 1 : 0 }}>
              <div className="notation mb-5 flex items-center gap-3 text-dust">
                <span className="text-check">{s.move}</span>
                <span className="h-px w-10 bg-dust/50" />
                <span data-fade>{s.kicker}</span>
              </div>
              <H className="display text-[18vw] md:text-[9.5vw]">
                {s.title.map((line, l) => (
                  <span key={line} className="mask">
                    <span data-rise={i === 0 ? "" : undefined} className={`block ${l === 0 ? "italic" : ""}`}>
                      {line}
                    </span>
                  </span>
                ))}
              </H>
              <p data-fade={i === 0 ? "" : undefined} className="mt-6 max-w-md text-base leading-relaxed text-bone/75 md:text-lg">
                {s.body}
              </p>
            </div>
            </div>
          );
        })}

        {/* HUD: the game so far */}
        <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between md:bottom-8 md:left-[6vw] md:right-8">
          <div className="notation flex items-center gap-3 text-dust">
            <span className="relative block h-10 w-px overflow-hidden bg-dust/25">
              <span ref={bar} className="absolute inset-0 origin-top bg-bone" style={{ transform: "scaleY(0)" }} />
            </span>
            Scroll to walk the board
          </div>
          <ol className="notation hidden gap-5 md:flex">
            {SHOWROOM_STOPS.map((s, i) => (
              <li
                key={s.move}
                ref={(el) => {
                  moves.current[i] = el;
                }}
                className="text-dust/40 transition-colors duration-300 [&.is-on]:text-bone"
              >
                {s.move} <span className="opacity-60">{s.piece}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
