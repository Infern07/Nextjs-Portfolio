"use client";

import { useEffect, useRef, useState } from "react";

const DESKTOP_W = 1440;
const DESKTOP_H = 900;

/**
 * Shows a project's real site, scaled down like a screenshot.
 * - A video in /public is used if given (lightest option).
 * - Otherwise the live site loads in a scaled iframe, only on wide screens and only once
 *   the card has been active, so it never costs anything on phones or before it's seen.
 * - Phones get a quiet placeholder with the site name instead.
 */
export default function LiveScreen({
  url,
  name,
  active,
  video,
  poster,
  img,
}: {
  url?: string;
  name: string;
  active: boolean;
  video?: string;
  poster?: string;
  img?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [scale, setScale] = useState(0.5);
  const [mounted, setMounted] = useState(false);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const set = () => setWide(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  useEffect(() => {
    if (active) setMounted(true);
  }, [active]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / DESKTOP_W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    if (active) v.play().catch(() => {});
    else v.pause();
  }, [active]);

  return (
    <div ref={box} className="absolute inset-0 overflow-hidden bg-[#0a0808]">
      {video ? (
        <video
          ref={vid}
          src={video}
          poster={poster}
          muted
          loop
          playsInline
          preload="none"
          className="h-full w-full object-cover object-top"
        />
      ) : img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img} alt={`${name} screenshot`} className="h-full w-full object-cover object-top" loading="lazy" />
      ) : url && wide && mounted ? (
        <iframe
          src={url}
          title={`${name}, live`}
          loading="lazy"
          tabIndex={-1}
          aria-hidden
          sandbox="allow-scripts allow-same-origin"
          className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
          style={{ width: DESKTOP_W, height: DESKTOP_H, transform: `scale(${scale})` }}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-center">
          <div className="font-serif text-3xl italic text-bone/80">{name}</div>
          {url && (
            <a href={url} target="_blank" rel="noreferrer" className="notation border-b border-dust/50 text-dust">
              Open the live site ↗
            </a>
          )}
        </div>
      )}
    </div>
  );
}
