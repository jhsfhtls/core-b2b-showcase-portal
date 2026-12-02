import type { ExecutionMode } from "@/lib/providers/portalDataProvider";

interface TruthfulnessBadgeProps {
  mode: ExecutionMode;
  fallbackReason?: string;
}

export function TruthfulnessBadge({ mode, fallbackReason }: TruthfulnessBadgeProps) {
  const isLive = mode === "live_local";
  return (
    <div className="flex flex-wrap items-center gap-2" role="status" aria-live="polite">
      <span
        data-testid="truthfulness-badge"
        className={`inline-flex items-center rounded-full px-3 py-1 font-mono text-xs font-bold ${
          isLive
            ? "border border-accent-violet bg-cta-purple text-white"
            : "bg-accent-mint text-void"
        }`}
      >
        {isLive
          ? "[MODO LIVE ENGINE LOCAL — 127.0.0.1]"
          : "[MODO SNAPSHOT SINTÉTICO PÚBLICO]"}
      </span>
      {fallbackReason && (
        <span className="text-xs text-text-secondary">{fallbackReason}</span>
      )}
    </div>
  );
}
