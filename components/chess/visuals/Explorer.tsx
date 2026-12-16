import type { Line, Visual } from "@/lib/content";

type V = Extract<Visual, { kind: "explorer" }>;

/** Each tech decision as an opening-explorer row: the candidates, how well each fit, and the line Jay played. */
export default function Explorer({ v, line, active }: { v: V; line: Line; active: boolean }) {
  return (
    <div className="border border-bone/15 bg-[#120c0c]">
      <div className="notation flex items-center justify-between border-b border-bone/10 px-4 py-2.5 text-dust">
        <span>Opening explorer · {line.name}</span>
        <span className="hidden sm:inline">bar = fit for this project</span>
      </div>

      <div className="space-y-4 p-4 md:px-6 md:py-5 lg:space-y-[clamp(0.75rem,2vh,1.5rem)]">
        {v.decisions.map((d, di) => (
          <div key={d.question}>
            <div className="flex items-baseline justify-between gap-4">
              <h4 className="font-serif text-xl leading-none text-bone xl:text-2xl">{d.question}</h4>
              <span className="notation text-check">{di + 1}. move</span>
            </div>
            <ul className="mt-2.5 space-y-1">
              {d.options.map((o, oi) => (
                <li key={o.label} className="relative flex h-7 items-center overflow-hidden border border-bone/10">
                  <span
                    className={`absolute inset-y-0 left-0 transition-[width] duration-[900ms] [transition-timing-function:cubic-bezier(.7,0,.2,1)] ${
                      o.picked ? "bg-bone" : "bg-[#3a2a26]"
                    }`}
                    style={{ width: active ? `${o.fit * 78}%` : "0%", transitionDelay: `${di * 160 + oi * 80}ms` }}
                  />
                  <span className={`notation relative z-10 px-3 transition-colors duration-500 ${o.picked ? (active ? "text-oxblood" : "text-bone") : "text-dust"}`}>
                    {o.label}
                  </span>
                  {o.picked && <span className="notation relative z-10 ml-auto px-3 text-check">played ✓</span>}
                </li>
              ))}
            </ul>
            <p className="mt-1.5 font-serif text-sm italic text-dust xl:text-base">“{d.why}”</p>
          </div>
        ))}
      </div>
    </div>
  );
}
