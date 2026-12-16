import Image from "next/image";
import Reveal from "./Reveal";
import Ticker from "./Ticker";
import Typewriter from "./Typewriter";
import { NOW_TYPING } from "@/lib/content";

const STATS = [
  { k: "7 mo.", v: "shipping to production" },
  { k: "8.8", v: "CGPA, SVIT Vasad" },
  { k: "2", v: "hiring platforms built (GigWorks, FutureDrx)" },
  { k: "1", v: "promotion so far" },
];

export default function About() {
  return (
    <>
      <div className="relative z-10 -my-6 overflow-hidden">
        <Ticker className="bg-bone text-oxblood" tilt={-2} />
        <Ticker className="-mt-3 bg-check text-bone" tilt={1.5} reverse text="Every pawn is a potential queen · Day one · One day · " />
      </div>

      <Reveal as="section" id="about" className="grain relative overflow-hidden bg-bone pb-24 pt-32 text-oxblood md:pb-32 md:pt-36">
        <div className="relative mx-auto max-w-[1400px] px-6 md:px-12">
          <div className="notation flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-oxblood/30 py-3">
            <span>Issue n°01</span>
            <span>The opening</span>
            <span className="ml-auto">Vadodara, Gujarat</span>
          </div>

          <div className="mt-14 grid gap-12 md:grid-cols-12 md:gap-10">
            <div className="flex flex-col md:col-span-7">
              <h2 className="display text-[15vw] md:text-[6.6vw]">
                <span className="mask">
                  <span data-rise className="block italic">
                    The knight
                  </span>
                </span>
                <span className="mask">
                  <span data-rise className="block">
                    moves sideways
                  </span>
                </span>
                <span className="mask">
                  <span data-rise className="block">
                    to go <em className="text-check">forward.</em>
                  </span>
                </span>
              </h2>

              {/* live status line */}
              <div data-fade className="mt-10 border-l-2 border-check bg-oxblood px-5 py-4 font-mono text-sm text-bone md:text-base">
                <div className="notation mb-1 text-dust">currently</div>
                <span className="text-check">&gt;</span>{" "}
                <Typewriter lines={NOW_TYPING} />
              </div>

              <div className="mt-10 grid gap-8 md:grid-cols-2">
                <p data-fade className="text-lg leading-relaxed">
                  I&apos;m Jay, a Junior Software Engineer at Ninja Studio. I own the frontend of a client product end to end, from
                  the first component to the release on production, and I pick up backend APIs when a feature needs them.
                </p>
                <p data-fade className="text-lg leading-relaxed">
                  I got here one square at a time: a CS degree at SVIT, a full-stack internship at Reliance Industries, then six
                  months as an intern at Ninja Studio before going full-time. Right now I&apos;m going deeper on backend and
                  full-stack.
                </p>
              </div>
            </div>

            <figure data-fade className="md:col-span-5 md:pt-2">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-oxblood">
                <Image
                  src="/pic2.jpeg"
                  alt="Jay Pandya in a white sweater at night, by the water"
                  fill
                  sizes="(min-width: 768px) 38vw, 90vw"
                  className="object-cover object-[60%_30%] grayscale brightness-[1.35] contrast-125"
                />
                <div className="absolute inset-0 bg-oxblood mix-blend-multiply" />
                <div className="absolute inset-0 bg-check/30 mix-blend-screen" />
                <div className="notation absolute left-4 top-4 bg-bone px-2 py-1 text-oxblood">sq. e2</div>
              </div>
              <figcaption className="notation mt-3 flex justify-between">
                <span>Fig. 1 — the pawn, after hours</span>
                <span>2026</span>
              </figcaption>
            </figure>
          </div>

          <dl className="mt-20 grid grid-cols-2 border-t border-oxblood/30 md:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.k} data-fade className="border-b border-oxblood/30 py-6 pr-4 md:border-b-0 md:border-r md:px-6 md:first:pl-0 md:last:border-r-0">
                <dt className="display text-6xl">{s.k}</dt>
                <dd className="notation mt-3 normal-case tracking-[0.08em]">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Reveal>
    </>
  );
}
