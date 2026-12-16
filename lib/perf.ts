/**
 * Rough device tier, decided once on the client.
 * "low" = phones, tablets and weak laptops: lower DPR, no real-time shadows,
 * cheaper materials, no mirror floor.
 */
export type Tier = "high" | "low";

let cached: Tier | null = null;

export function getTier(): Tier {
  if (cached) return cached;
  if (typeof window === "undefined") return "high";
  const nav = navigator as Navigator & { deviceMemory?: number };
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = Math.min(window.innerWidth, window.innerHeight) < 768;
  const fewCores = (nav.hardwareConcurrency ?? 8) <= 4;
  const lowMem = (nav.deviceMemory ?? 8) <= 4;
  cached = coarse || small || fewCores || lowMem ? "low" : "high";
  return cached;
}

/** Fired by the hero scene once its shaders are compiled and the first frame is on the GPU. */
export const SCENE_READY = "scene:ready";
