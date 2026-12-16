import type Lenis from "lenis";

/**
 * Mutable, render-free state shared between GSAP ScrollTriggers and the
 * three.js scenes. useFrame reads it every frame, so nothing re-renders.
 */
export const scrollState = {
  /** 0 → 1 across the pinned showroom hero */
  hero: 0,
  /** 0 → 1 across the pinned skills (exploded rook) section */
  rook: 0,
  /** normalised pointer, -1 → 1 */
  pointer: { x: 0, y: 0 },
  /** 0 → 1, tweened by the intro when it hands over to the hero */
  reveal: 0,
  introDone: false,
  /** true once the hero's WebGL scene has compiled and drawn its first frame */
  sceneReady: false,
};

let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => {
  lenis = l;
};
export const getLenis = () => lenis;

export const scrollToId = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView({ behavior: "smooth" });
};
