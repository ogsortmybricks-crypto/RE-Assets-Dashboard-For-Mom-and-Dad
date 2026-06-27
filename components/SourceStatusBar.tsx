import type { SourceStatus } from "@/lib/types";

// Shows whether each data source is live, on seed data, or errored — so it's
// always clear what's real vs. placeholder.

const TONE: Record<SourceStatus["mode"], string> = {
  live: "bg-emerald-100 text-emerald-800 border-emerald-200",
  seed: "bg-amber-100 text-amber-800 border-amber-200",
  error: "bg-rose-100 text-rose-800 border-rose-200",
};

const LABEL: Record<SourceStatus["mode"], string> = {
  live: "LIVE",
  seed: "SEED",
  error: "ERROR",
};

export function SourceStatusBar({ sources }: { sources: SourceStatus[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {sources.map((s) => (
        <span
          key={s.source}
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${TONE[s.mode]}`}
          title={s.message ?? ""}
        >
          {s.label}
          <span className="rounded-full bg-white/60 px-1.5 py-0.5 text-[10px] font-bold tracking-wide">
            {LABEL[s.mode]}
          </span>
        </span>
      ))}
    </div>
  );
}
