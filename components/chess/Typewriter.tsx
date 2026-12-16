"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Types each line, holds, deletes it, moves to the next. Starts when scrolled into view.
 */
export default function Typewriter({
  lines,
  className,
  typeMs = 45,
  deleteMs = 22,
  holdMs = 1800,
}: {
  lines: readonly string[];
  className?: string;
  typeMs?: number;
  deleteMs?: number;
  holdMs?: number;
}) {
  const [text, setText] = useState("");
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setStarted(true), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setText(lines[0]);
      return;
    }
    let line = 0;
    let i = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      const full = lines[line];
      if (!deleting) {
        i++;
        setText(full.slice(0, i));
        if (i === full.length) {
          deleting = true;
          timer = setTimeout(step, holdMs);
          return;
        }
        timer = setTimeout(step, typeMs + Math.random() * 40);
      } else {
        i--;
        setText(full.slice(0, i));
        if (i === 0) {
          deleting = false;
          line = (line + 1) % lines.length;
        }
        timer = setTimeout(step, deleteMs);
      }
    };
    timer = setTimeout(step, 300);
    return () => clearTimeout(timer);
  }, [started, lines, typeMs, deleteMs, holdMs]);

  return (
    <span ref={ref} className={className} aria-label={lines[0]}>
      <span aria-hidden>{text}</span>
      <span aria-hidden className="ml-0.5 inline-block w-[0.55em] animate-[blink_1s_steps(1)_infinite] border-b-2 border-current">
        &nbsp;
      </span>
    </span>
  );
}
