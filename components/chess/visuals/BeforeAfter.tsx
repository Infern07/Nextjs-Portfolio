"use client";

import { useEffect, useRef, useState } from "react";
import type { Line, Visual } from "@/lib/content";
import LiveScreen from "./LiveScreen";

type V = Extract<Visual, { kind: "beforeafter" }>;

/** Low-fi wireframe standing in for "the brief" when there's no before screenshot. */
function Wireframe() {
  const box = "border border-dashed border-dust/40";
  return (
    <div className="flex h-full w-full flex-col gap-[4%] bg-[#140e0e] p-[5%]">
      <div className="flex items-center gap-3">
        <div className={`${box} h-5 w-20`} />
        <div className={`${box} ml-auto h-5 w-40`} />
        <div className={`${box} h-5 w-8`} />
      </div>
      <div className={`${box} flex h-[24%] items-center justify-center`}>
        <span className="notation text-dust/60">hero?</span>
      </div>
      <div className="grid flex-1 grid-cols-4 gap-[3%]">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={`${box} flex flex-col justify-end gap-1.5 p-2`}>
            <div className="h-1.5 w-3/4 bg-dust/25" />
            <div className="h-1.5 w-1/2 bg-dust/25" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Drag between the starting position and the finished site. Sweeps by itself until touched. */
export default function BeforeAfter({ v, line, active }: { v: V; line: Line; active: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50);
  const [touched, setTouched] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!active || touched) return;
    let flip = false;
    setPos(32);
    const id = setInterval(() => {
      flip = !flip;
      setPos(flip ? 68 : 32);
    }, 2400);
    return () => clearInterval(id);
  }, [active, touched]);

  const move = (clientX: number) => {
    const r = stage.current!.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <div className="border border-bone/15 bg-[#120c0c]">
      <div className="notation flex items-center justify-between border-b border-bone/10 px-4 py-2.5 text-dust">
        <span>{v.before.label}</span>
        <span className="hidden sm:inline">← drag →</span>
        <span className="text-bone">{v.after.label}</span>
      </div>

      <div
        ref={stage}
        className="relative aspect-video w-full cursor-ew-resize touch-pan-y select-none lg:aspect-auto lg:h-[min(400px,calc(100svh-380px))]"
        onPointerDown={(e) => {
          setTouched(true);
          setDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e.clientX);
        }}
        onPointerMove={(e) => dragging && move(e.clientX)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        role="slider"
        aria-label="Before and after"
        aria-valuenow={Math.round(pos)}
        aria-valuemin={0}
        aria-valuemax={100}
        tabIndex={0}
        onKeyDown={(e) => {
          const step = e.key === "ArrowLeft" ? -5 : e.key === "ArrowRight" ? 5 : 0;
          if (!step) return;
          setTouched(true);
          setPos((p) => Math.min(100, Math.max(0, p + step)));
        }}
      >
        {/* after: the real thing */}
        <LiveScreen url={line.href} name={line.name} active={active} img={v.after.img} />

        {/* before: clipped to the left of the handle */}
        <div
          className={`absolute inset-0 ${dragging || touched ? "" : "transition-[clip-path] duration-[1400ms] [transition-timing-function:cubic-bezier(.7,0,.2,1)]"}`}
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        >
          {v.before.img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={v.before.img} alt="" className="h-full w-full object-cover object-top" />
          ) : (
            <Wireframe />
          )}
        </div>

        {/* handle */}
        <div
          className={`pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-check ${dragging || touched ? "" : "transition-[left] duration-[1400ms] [transition-timing-function:cubic-bezier(.7,0,.2,1)]"}`}
          style={{ left: `${pos}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-check font-mono text-xs text-bone">
            ⇆
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 border-t border-bone/10">
        {[v.before, v.after].map((s, k) => (
          <ul key={s.label} className={`space-y-1 p-4 text-sm ${k ? "border-l border-bone/10 text-bone" : "text-dust"}`}>
            {s.notes.map((n) => (
              <li key={n} className="flex gap-2">
                <span className={k ? "text-check" : "text-dust/60"}>{k ? "✓" : "·"}</span>
                {n}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
