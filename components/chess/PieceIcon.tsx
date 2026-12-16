import { PIECE_PATHS, type PieceName } from "@/lib/piecePaths";

export default function PieceIcon({
  piece,
  className,
  pathRef,
}: {
  piece: PieceName;
  className?: string;
  pathRef?: React.Ref<SVGPathElement>;
}) {
  return (
    <svg viewBox="0 0 100 120" className={className} aria-hidden>
      <path ref={pathRef} d={PIECE_PATHS[piece]} fill="currentColor" />
    </svg>
  );
}
