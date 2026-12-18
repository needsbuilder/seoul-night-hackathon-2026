import { cn } from "@/lib/cn";
import type { StoreStatus } from "@/lib/types";

const META: Record<
  StoreStatus,
  { label: string; lightPill: string; nightPill: string; dot: string; strike?: boolean }
> = {
  accepted: {
    label: "추천 중",
    lightPill: "bg-[#e6f6ee] text-[#0e7c4f] border border-[#159960]/20",
    nightPill: "bg-[#159960]/20 text-[#5ae0a4] border border-[#159960]/35",
    dot: "bg-[#159960]",
  },
  negotiating: {
    label: "협상 중",
    lightPill: "bg-[#eef0ff] text-[#444ce6] border border-[#555dff]/20",
    nightPill: "bg-[#555dff]/22 text-[#aeb3ff] border border-[#555dff]/40",
    dot: "bg-[#555dff]",
  },
  standby: {
    label: "대기",
    lightPill: "bg-[#fcf1df] text-[#9b5b0a] border border-[#d98218]/20",
    nightPill: "bg-[#d98218]/20 text-[#f5bd6e] border border-[#d98218]/35",
    dot: "bg-[#d98218]",
  },
  full: {
    label: "만석",
    lightPill: "bg-[#fdecee] text-[#be273d] border border-[#d9384e]/20",
    nightPill: "bg-[#d9384e]/22 text-[#ff8799] border border-[#d9384e]/40",
    dot: "bg-[#d9384e]",
  },
  rejected: {
    label: "거절",
    lightPill: "bg-[#ecebea] text-[#71717a] border border-black/8",
    nightPill: "bg-night-3 text-night-ink-3 border border-night-line",
    dot: "bg-[#8c8d99]",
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
        "inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        night ? meta.nightPill : meta.lightPill,
        meta.strike && "line-through",
        className
      )}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", meta.dot)} aria-hidden="true" />
      {label ?? meta.label}
    </span>
  );
}

export function LiveDot({ tone = "light", label }: { tone?: "light" | "night"; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold",
        tone === "night"
          ? "border border-night-line bg-night-3 text-night-ink-2"
          : "border border-[#159960]/20 bg-ok-soft text-[#0e7c4f]"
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
