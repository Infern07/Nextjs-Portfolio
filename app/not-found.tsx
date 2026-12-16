import Link from "next/link";
import PieceIcon from "@/components/chess/PieceIcon";

export default function NotFound() {
  return (
    <main className="grain relative flex min-h-[100svh] flex-col items-center justify-center gap-8 bg-oxblood px-6 text-center text-bone">
      <PieceIcon piece="knight" className="h-40 w-32 -scale-x-100 opacity-90" />
      <div className="notation text-dust">404 · ??</div>
      <h1 className="display text-[18vw] md:text-[10vw]">
        Illegal <span className="italic">move.</span>
      </h1>
      <p className="max-w-sm text-bone/75">That square doesn&apos;t exist on this board.</p>
      <Link href="/" className="notation border border-bone px-5 py-3 transition-colors hover:bg-bone hover:text-oxblood">
        Take it back ↺
      </Link>
    </main>
  );
}
