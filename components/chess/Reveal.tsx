"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Animates [data-rise] (masked line rises) and [data-fade] children of the
 * wrapped block when it scrolls into view.
 */
export default function Reveal({
  children,
  className,
  as: Tag = "div",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "section" | "footer";
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const rise = ref.current!.querySelectorAll("[data-rise]");
      const fade = ref.current!.querySelectorAll("[data-fade]");
      if (rise.length)
        gsap.from(rise, {
          yPercent: 110,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.07,
          scrollTrigger: { trigger: ref.current, start: "top 75%" },
        });
      if (fade.length)
        gsap.from(fade, {
          opacity: 0,
          y: 24,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.06,
          scrollTrigger: { trigger: ref.current, start: "top 70%" },
        });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <Tag ref={ref as React.RefObject<HTMLDivElement>} id={id} className={className}>
      {children}
    </Tag>
  );
}
