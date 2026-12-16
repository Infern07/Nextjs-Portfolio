import type { Line } from "@/lib/content";
import Broadcast from "./Broadcast";
import EvalLine from "./EvalLine";
import Scoresheet from "./Scoresheet";
import BeforeAfter from "./BeforeAfter";
import Explorer from "./Explorer";

/** Picks the right-hand visual for a game from its `visual.kind`. */
export default function ProjectVisual({ line, active }: { line: Line; active: boolean }) {
  const v = line.visual;
  switch (v.kind) {
    case "broadcast":
      return <Broadcast v={v} line={line} active={active} />;
    case "eval":
      return <EvalLine v={v} active={active} />;
    case "scoresheet":
      return <Scoresheet v={v} line={line} active={active} />;
    case "beforeafter":
      return <BeforeAfter v={v} line={line} active={active} />;
    case "explorer":
      return <Explorer v={v} line={line} active={active} />;
  }
}
