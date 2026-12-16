import type { ArchNode } from "@/lib/content";

/** A left-to-right flow of how the project works, with a signal travelling along it. */
export default function ArchFlow({ nodes, active }: { nodes: ArchNode[]; active: boolean }) {
  return (
    <div>
      <div className="notation mb-3 flex items-center justify-between text-dust">
        <span>Line of play · architecture</span>
        <span>{nodes.length} nodes</span>
      </div>
      <ol className="flex flex-col sm:flex-row sm:items-stretch">
        {nodes.map((n, i) => (
          <li key={n.label} className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1 border border-bone/20 bg-[#140e0e] px-3 py-2.5">
              <div className="notation text-[9px] text-check">{String(i + 1).padStart(2, "0")}</div>
              <div className="mt-1 truncate font-serif text-lg leading-tight text-bone xl:text-xl">{n.label}</div>
              <div className="mt-0.5 truncate text-xs text-dust">{n.tech}</div>
            </div>
            {i < nodes.length - 1 && (
              <div className="relative ml-5 h-4 w-px shrink-0 bg-bone/25 sm:ml-0 sm:h-px sm:w-5 xl:w-8">
                <span
                  className="absolute -top-[3px] left-0 hidden h-[7px] w-[7px] rotate-45 bg-check sm:block"
                  style={{
                    animation: active ? `signal 1.8s ${i * 0.36}s cubic-bezier(.6,0,.4,1) infinite` : "none",
                    opacity: active ? 1 : 0,
                  }}
                />
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
