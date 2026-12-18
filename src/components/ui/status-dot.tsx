import { cn } from "@/lib/cn";
import type { StoreStatus } from "@/lib/types";

const META: Record<
  StoreStatus,
  { label: string; lightPill: string; nightPill: string; dot: string; strike?: boolean }
> = {
  accepted: {
    label: "추천 중",
    lightPill: "bg-[#00ca72] text-white",
    nightPill: "bg-[#00ca72]/20 text-[#3ae89a] border border-[#00ca72]/40",
    dot: "bg-[#00ca72]",
  },
  negotiating: {
    label: "협상 중",
    lightPill: "bg-[#6161ff] text-white",
    nightPill: "bg-[#6161ff]/25 text-[#b3b3ff] border border-[#6161ff]/45",
    dot: "bg-[#6161ff]",
  },
  standby: {
    label: "대기",
    lightPill: "bg-[#fdab3d] text-white",
    nightPill: "bg-[#fdab3d]/20 text-[#ffc978] border border-[#fdab3d]/40",
    dot: "bg-[#fdab3d]",
  },
  full: {
    label: "만석",
    lightPill: "bg-[#e2445c] text-white",
    nightPill: "bg-[#e2445c]/25 text-[#ff8799] border border-[#e2445c]/45",
    dot: "bg-[#e2445c]",
  },
  rejected: {
    label: "거절",
    lightPill: "bg-[#e6e8f0] text-[#676879]",
    nightPill: "bg-night-3 text-night-ink-3 border border-night-line",
    dot: "bg-[#8c90a0]",
    strike: true,
  },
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
        "inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap",
        night ? meta.nightPill : meta.lightPill,
        meta.strike && "line-through",
        className
      )}
    >
      {label ?? meta.label}
    </span>
  );
}

export function LiveDot({ tone = "light", label }: { tone?: "light" | "night"; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium",
        tone === "night"
          ? "bg-night-3 text-night-ink-2"
          : "bg-ok-soft text-[#00854d]"
      )}
    >
      <span className="relative flex size-2">
        <span className="absolute inset-0 animate-ping rounded-full bg-ok opacity-65 motion-reduce:hidden" />
        <span className="relative size-2 rounded-full bg-ok" />
      </span>
      {label}
    </span>
  );
}
