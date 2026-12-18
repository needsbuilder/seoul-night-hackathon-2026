import { ClipboardList, FileText, Footprints, MessageSquare, QrCode, Route } from "lucide-react";
import type { TimelineGroup, TimelineItem } from "@/components/ui/activity-timeline";
import type { DecisionLog, GuestTrip } from "./types";

export const PHASE_ICON = {
  plan: ClipboardList,
  negotiate: MessageSquare,
  execute: QrCode,
  adjust: Route,
  settle: FileText,
} as const;

export const AUTHORITY_TEXT = {
  auto: "AI 단독",
  chair_approval: "회장 승인",
  auto_stop: "자동 정지",
} as const;

function bucketOf(simTime: string): string {
  if (simTime.startsWith("익일")) return "다음 날";
  const hour = parseInt(simTime.slice(0, 2), 10);
  if (!Number.isNaN(hour) && hour >= 21) return "21시 이후";
  return "오늘 저녁";
}

const ORDER = ["다음 날", "21시 이후", "오늘 저녁"];

/** Decisions (newest first) grouped into evening / after 21:00 / next day for the timeline. */
export function decisionGroups(
  decisions: DecisionLog[],
  options: { withBody?: boolean; limit?: number; emphasizeFirst?: boolean } = {}
): TimelineGroup[] {
  const list = options.limit ? decisions.slice(0, options.limit) : decisions;
  const buckets = new Map<string, TimelineItem[]>();
  list.forEach((d, index) => {
    const label = bucketOf(d.simTime);
    const item: TimelineItem = {
      id: d.id,
      icon: PHASE_ICON[d.phase],
      title: d.title,
      meta: `· ${AUTHORITY_TEXT[d.authority]}`,
      body: options.withBody ? d.reasoning : undefined,
      footnote: options.withBody ? d.actionTaken : undefined,
      time: d.simTime,
      emphasis: options.emphasizeFirst ? index === 0 : false,
    };
    buckets.set(label, [...(buckets.get(label) || []), item]);
  });
  return ORDER.filter((l) => buckets.has(l)).map((label) => ({ label, items: buckets.get(label)! }));
}

/** Completed guest trips as one timeline group. */
export function tripGroups(trips: GuestTrip[], limit = 12): TimelineGroup[] {
  const done = trips.filter((t) => t.stage === "redeemed_2nd" || t.stage === "redeemed_3rd").slice(0, limit);
  return [
    {
      label: "손님 이동",
      items: done.map((t, index) => ({
        id: t.id,
        icon: Footprints,
        title:
          t.stage === "redeemed_3rd"
            ? `${t.fromStoreName} → ${t.toStoreName} → ${t.thirdStoreName}`
            : `${t.fromStoreName} → ${t.toStoreName}`,
        meta: `· ${t.guestCode}${t.stage === "redeemed_3rd" ? " · 3차 잔류" : ""}`,
        time: (t.stage === "redeemed_3rd" ? t.thirdRedeemedAt : t.redeemedAt) || t.checkedInAt,
        emphasis: index === 0,
      })),
    },
  ];
}
