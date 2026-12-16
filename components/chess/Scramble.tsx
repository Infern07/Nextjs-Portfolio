"use client";

import { useEffect, useState } from "react";

const POOL = "KQRBNabcdefgh12345678x+#=";

/** Re-types `text` through random chess notation whenever it changes. */
export default function Scramble({ text, ms = 520 }: { text: string; ms?: number }) {
  const [out, setOut] = useState(text);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOut(text);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / ms);
      const settled = Math.floor(p * text.length);
      setOut(
        text
          .split("")
          .map((c, i) => (i < settled || c === " " ? c : POOL[Math.floor(Math.random() * POOL.length)]))
          .join(""),
      );
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, ms]);

  return <>{out}</>;
}
