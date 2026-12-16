import { TICKER } from "@/lib/content";
import { cn } from "@/lib/utils";

export default function Ticker({
  text = TICKER,
  className,
  reverse = false,
  tilt = 0,
}: {
  text?: string;
  className?: string;
  reverse?: boolean;
  tilt?: number;
}) {
  const row = Array.from({ length: 4 }).map(() => text).join("");
  return (
    <div className={cn("relative overflow-hidden py-3", className)} style={{ transform: `rotate(${tilt}deg)` }} aria-hidden>
      <div
        className="flex w-max animate-marquee whitespace-nowrap font-mono text-sm uppercase tracking-[0.2em]"
        style={{ animationDirection: reverse ? "reverse" : "normal" }}
      >
        <span>{row}</span>
        <span>{row}</span>
      </div>
    </div>
  );
}
