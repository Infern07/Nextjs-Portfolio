"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import { ROOK_LAYERS } from "@/lib/content";
import { scrollState } from "@/lib/store";
import { explodeAmount } from "@/lib/explode";
import { useInView } from "@/components/three/useInView";

gsap.registerPlugin(ScrollTrigger);

const RookScene = dynamic(() => import("@/components/three/RookScene"), { ssr: false });

export default function Skills() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLLIElement | null)[]>([]);
  const status = useRef<HTMLSpanElement>(null);
  const active = useInView(stage, "0px");

  useEffect(() => {
    const paint = (p: number) => {
      scrollState.rook = p;
      const e = explodeAmount(p);
      layers.current.forEach((el, i) => {
        if (!el) return;
        const t = Math.max(0, Math.min(1, e * 1.6 - i * 0.14));
        el.style.opacity = String(0.12 + t * 0.88);
        el.style.transform = `translate3d(${(1 - t) * 30}px,0,0)`;
      });
      if (status.current)
        status.current.textContent = e === 0 ? (p > 0.5 ? "reassembled" : "assembled") : e === 1 ? "fully exploded" : "separating…";
    };
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (s) => paint(s.progress),
    });
    paint(0);
    return () => st.kill();
  }, []);

  return (
    <section id="skills" ref={section} className="relative bg-oxblood" style={{ height: "320vh" }}>
      <div ref={stage} className="grain sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute right-0 top-[28%] h-[60%] w-[44%] md:inset-y-0 md:left-[8%] md:right-[30%] md:top-0 md:h-auto md:w-auto">
          <RookScene active={active} />
        </div>

        <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-[1400px] flex-col justify-between px-6 py-24 md:px-12 md:py-28">
          <div>
            <div className="notation flex items-center gap-6 border-y border-bone/25 py-3 text-dust">
              <span>Issue n°04</span>
              <span>Anatomy of a rook</span>
              <span className="ml-auto">
                state: <span ref={status}>assembled</span>
              </span>
            </div>
            <h2 className="display mt-10 text-[13vw] md:text-[6vw]">
              <span className="block italic">Built,</span>
              <span className="block">
                not born<span className="text-check">.</span>
              </span>
            </h2>
          </div>

          <ol className="mr-auto w-[56%] space-y-3 md:-mt-10 md:ml-auto md:mr-0 md:w-full md:max-w-sm md:space-y-5">
            {ROOK_LAYERS.map((l, i) => (
              <li
                key={l.label}
                ref={(el) => {
                  layers.current[i] = el;
                }}
                className="border-t border-bone/25 pt-3"
                style={{ opacity: 0.12 }}
              >
                <div className="notation flex flex-col justify-between text-dust md:flex-row">
                  <span>
                    {String(i + 1).padStart(2, "0")} · {l.label}
                  </span>
                  <span className="text-bone">{l.title}</span>
                </div>
                <div className="mt-1 font-serif text-lg leading-snug text-bone md:mt-1.5 md:text-2xl">{l.items.join(" · ")}</div>
              </li>
            ))}
          </ol>

          <div className="notation text-dust">Scroll to take it apart. Each layer is part of the stack, crown to plinth.</div>
        </div>
      </div>
    </section>
  );
}
