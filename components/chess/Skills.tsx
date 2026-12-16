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
        {/* the rook lives in the middle third on desktop (between headline and list), right half on phones */}
        <div className="absolute inset-0 mx-auto max-w-[1400px] px-6 md:px-12">
          <div className="absolute bottom-[14%] right-0 top-[34%] w-[48%] md:bottom-[6%] md:left-[33%] md:right-[33%] md:top-[14%] md:w-auto">
            <RookScene active={active} />
          </div>
        </div>

        <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-[1400px] flex-col px-6 pb-8 pt-24 md:px-12 md:pb-10 md:pt-24">
          <div className="notation flex items-center gap-6 border-y border-bone/25 py-3 text-dust">
            <span>Issue n°04</span>
            <span className="hidden sm:inline">Anatomy of a rook</span>
            <span className="ml-auto">
              state: <span ref={status}>assembled</span>
            </span>
          </div>

          <div className="mt-6 flex min-h-0 flex-1 flex-col justify-between gap-6 md:mt-0 md:grid md:grid-cols-12 md:items-center md:gap-8">
            <h2 className="display text-[13vw] md:col-span-4 md:self-start md:pt-12 md:text-[clamp(3.5rem,6vw,7rem)]">
              <span className="block italic">Built,</span>
              <span className="block">
                not born<span className="text-check">.</span>
              </span>
            </h2>

            <ol className="w-[54%] space-y-2.5 md:col-span-4 md:col-start-9 md:w-full md:space-y-4">
              {ROOK_LAYERS.map((l, i) => (
                <li
                  key={l.label}
                  ref={(el) => {
                    layers.current[i] = el;
                  }}
                  className="border-t border-bone/25 pt-2.5 md:pt-3"
                  style={{ opacity: 0.12 }}
                >
                  <div className="notation flex flex-col justify-between gap-0.5 text-dust lg:flex-row">
                    <span>
                      {String(i + 1).padStart(2, "0")} · {l.label}
                    </span>
                    <span className="hidden text-bone md:inline">{l.title}</span>
                  </div>
                  <div className="mt-1 font-serif text-[15px] leading-snug text-bone md:text-xl xl:text-2xl">{l.items.join(" · ")}</div>
                </li>
              ))}
            </ol>
          </div>

          <div className="notation mt-6 hidden text-dust md:block">Scroll to take it apart. Each layer is part of the stack, crown to plinth.</div>
        </div>
      </div>
    </section>
  );
}
