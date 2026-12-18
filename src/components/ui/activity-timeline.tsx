/*
 * Adapted from "Activity Timeline" (olewandowski1/timeline-3, imported from 7ovr.com),
 * retrieved via 21st.dev. Structure kept (day separators, vertical rail, icon marker,
 * text + timestamp row); avatars dropped, colors and type replaced with project tokens.
 */

import type { ComponentType, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type TimelineItem = {
  id: string;
  icon: ComponentType<{ className?: string }>;
  title: ReactNode;
  meta?: ReactNode;
  body?: ReactNode;
  footnote?: ReactNode;
  time: string;
  emphasis?: boolean;
};

export type TimelineGroup = { label: string; items: TimelineItem[] };

export function ActivityTimeline({
  groups,
  tone = "light",
  emptyText = "아직 기록이 없습니다.",
}: {
  groups: TimelineGroup[];
  tone?: "light" | "night";
  emptyText?: string;
}) {
  const night = tone === "night";
  const visible = groups.filter((g) => g.items.length > 0);

  if (visible.length === 0) {
    return <p className={cn("py-6 text-sm", night ? "text-night-ink-3" : "text-ink-3")}>{emptyText}</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      {visible.map((group) => (
        <div key={group.label} className="flex flex-col gap-4">
          <div className="flex items-center gap-3" role="separator" aria-label={group.label}>
            <span className={cn("h-px flex-1", night ? "bg-night-line" : "bg-line")} />
            <span className={cn("text-xs", night ? "text-night-ink-3" : "text-ink-3")}>{group.label}</span>
            <span className={cn("h-px flex-1", night ? "bg-night-line" : "bg-line")} />
          </div>

          <ol className="relative flex flex-col gap-5">
            <span
              aria-hidden="true"
              className={cn("absolute top-4 bottom-4 left-4 w-px", night ? "bg-night-line" : "bg-line")}
            />
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.id} className="relative flex items-start gap-3">
                  <span
                    className={cn(
                      "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border",
                      night
                        ? item.emphasis
                          ? "border-accent-bright bg-night text-accent-bright"
                          : "border-night-line bg-night-2 text-night-ink-2"
                        : item.emphasis
                          ? "border-accent bg-surface text-accent"
                          : "border-line bg-surface text-ink-2"
                    )}
                  >
                    <Icon className="size-3.5" aria-hidden="true" />
                  </span>

                  <div className="min-w-0 flex-1 pt-1.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className={cn("text-sm", night ? "text-night-ink-2" : "text-ink-2")}>
                        <span className={cn("font-medium", night ? "text-night-ink" : "text-ink")}>{item.title}</span>
                        {item.meta && <> {item.meta}</>}
                      </p>
                      <span className={cn("shrink-0 text-xs tabular-nums", night ? "text-night-ink-3" : "text-ink-3")}>
                        {item.time}
                      </span>
                    </div>
                    {item.body && (
                      <p className={cn("mt-1 text-sm leading-relaxed", night ? "text-night-ink-2" : "text-ink-2")}>
                        {item.body}
                      </p>
                    )}
                    {item.footnote && (
                      <p className={cn("mt-1.5 text-xs", night ? "text-accent-bright" : "text-accent")}>{item.footnote}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </div>
  );
}
