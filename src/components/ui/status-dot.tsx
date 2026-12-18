import { cn } from "@/lib/cn";
import type { StoreStatus } from "@/lib/types";

/** Dot + label status, modeled on 21st.dev "Status Dot" (edwinvakayil/status-dot). */
const META: Record<StoreStatus, { label: string; light: string; night: string; strike?: boolean }> = {
  accepted: { label: "추천 중", light: "bg-accent", night: "bg-accent-bright" },
  negotiating: {
    label: "협상 중",
    light: "border border-accent bg-transparent",
    night: "border border-accent-bright bg-transparent",
  },
  standby: { label: "대기", light: "bg-line-strong", night: "bg-night-ink-3" },
  full: { label: "만석", light: "bg-bad", night: "bg-bad-bright" },
  rejected: { label: "거절", light: "bg-ink-3", night: "bg-night-ink-3", strike: true },
};

export function statusLabel(status: StoreStatus): string {
  return META[status].label;
}

export function StatusDot({
  status,
  tone = "light",
  label,
  className,
}: {
  status: StoreStatus;
  tone?: "light" | "night";
  label?: string;
  className?: string;
}) {
  const meta = META[status];
  const night = tone === "night";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs whitespace-nowrap",
        night ? "text-night-ink-2" : "text-ink-2",
        meta.strike && "line-through",
        className
      )}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", night ? meta.night : meta.light)} aria-hidden="true" />
      {label ?? meta.label}
    </span>
  );
}

export function LiveDot({ tone = "light", label }: { tone?: "light" | "night"; label: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs", tone === "night" ? "text-night-ink-2" : "text-ink-2")}>
      <span className="relative flex size-1.5">
        <span
          className={cn(
            "absolute inset-0 animate-ping rounded-full opacity-60 motion-reduce:hidden",
            tone === "night" ? "bg-accent-bright" : "bg-accent"
          )}
        />
        <span className={cn("relative size-1.5 rounded-full", tone === "night" ? "bg-accent-bright" : "bg-accent")} />
      </span>
      {label}
    </span>
  );
}
