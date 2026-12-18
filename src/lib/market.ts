import {
  formatLevel,
  nightSalesFor,
  signalsAt,
  type LiveMarketSnapshot,
} from "./seoul";

export type Shop = {
  id: string;
  name: string;
  area: string;
  kind: string;
  distance: number;
  info?: (typeof import("../../data/restaurants.json"))[number];
  max: number;
  from: number;
  until: number;
  code: string;
};
export type Signal = {
  area: string;
  kind: string;
  level: string;
  time: string;
};
export type Terms = { from: number; until: number; count: number };
export type Deal = Terms & {
  id: string;
  status: "invited" | "applied" | "accepted" | "declined";
  messages: { by: "ai" | "shop" | "host"; text: string }[];
  expected?: number;
  issue?: string;
  draft?: Partial<Terms>;
  confirmed?: number;
};
/** amount 가 없는 기록은 식권 한 장을 모두 쓴 것 */
export type Use = {
  ticket: number;
  shop: string;
  time: number;
  amount?: number;
};
export type EventData = {
  id: string;
  name: string;
  date: string;
  venue?: string;
  address?: string;
  area?: string;
  lat?: number;
  lng?: number;
  liveMarket?: LiveMarketSnapshot;
  payer: string;
  due: string;
  budget: number;
  price: number;
  start: number;
  end: number;
  now: number;
  preference?: {
    text: string;
    criterion: import("./planner").Criterion;
    mode: string;
  };
  auto: boolean;
  /** 시연용 사용 기록이 있는 식권. 참가자 화면을 열면 먼저 보여준다 */
  sample?: number;
  deals: Deal[];
  uses: Use[];
  logs: { time: number; text: string; at?: number }[];
};
export type Space = {
  id: string;
  version: number;
  shops: Shop[];
  signals: Signal[];
  events: EventData[];
};
export const areas = ["성수카페거리", "뚝섬역"];
export const kinds = [
  "한식",
  "일식/중식/양식",
  "제과/커피/패스트푸드",
  "기타요식",
];
export const amount = (n: number) => n.toLocaleString("ko-KR") + "원";
export const pad = (n: number) => String(n).padStart(2, "0");
export const clock = (n: number) => {
  const safe = ((Math.floor(n) % 1440) + 1440) % 1440;
  return pad(Math.floor(safe / 60)) + ":" + pad(safe % 60);
};
export function relativeTime(
  at?: number,
  fallbackMinutes?: number,
  nowMs = Date.now(),
) {
  if (!at) return clock(fallbackMinutes ?? 0);
  const diffSec = Math.max(0, Math.floor((nowMs - at) / 1000));
  if (diffSec < 60) return "방금";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return mins + "분 전";
  const hours = Math.floor(mins / 60);
  if (hours < 24) return hours + "시간 전";
  return Math.floor(hours / 24) + "일 전";
}
export const span = (a: number, b: number) =>
  clock(a) + " ~ " + (b >= 1440 && a < 1440 ? "다음 날 " : "") + clock(b);
export function check(ok: unknown, msg: string): asserts ok {
  if (!ok) throw new Error(msg);
}
export function minutes(s: string) {
  check(/^([01]\d|2[0-3]):[0-5]\d$/.test(s), "시간을 확인해 주세요.");
  return Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
}
export const align = (time: number, start: number) =>
  time < start ? time + 1440 : time;
const tickets = (uses: Use[]) => new Set(uses.map((u) => u.ticket)).size;
const usesAt = (e: EventData, id: string) =>
  e.uses.filter((u) => u.shop === id);
const total = (e: EventData, uses: Use[]) =>
  uses.reduce((n, u) => n + paid(e, u), 0);
export const paid = (e: EventData, u: Use) => u.amount ?? e.price;
/** 매장의 식권 사용 건수 (정산 대조 기준) */
export const countAt = (e: EventData, id: string) => usesAt(e, id).length;
/** 매장에 다녀간 사람 수 (인원 한도 기준). 같은 식권으로 다시 써도 한 명 */
export const visitors = (e: EventData, id: string) => tickets(usesAt(e, id));
export const paidAt = (e: EventData, id: string) => total(e, usesAt(e, id));
export const spent = (e: EventData) => total(e, e.uses);
export const usesOf = (e: EventData, ticket: number) =>
  e.uses.filter((u) => u.ticket === ticket);
/** 식권 한 장에 남은 금액 */
export const balance = (e: EventData, ticket: number) =>
  e.price - total(e, usesOf(e, ticket));
export const issued = (e: EventData) => Math.floor(e.budget / e.price);
/** 아직 한 번도 쓰지 않은 식권 수 */
export const remaining = (e: EventData) => issued(e) - tickets(e.uses);
export const accepted = (e: EventData) =>
  e.deals.filter((d) => d.status === "accepted");
export const dealFor = (e: EventData, id: string) =>
  e.deals.find((d) => d.id === id);
export function status(e: EventData, d: Deal) {
  if (
    (d.status === "invited" || d.status === "applied") &&
    (e.now >= d.until || !remaining(e))
  )
    return "종료";
  if (d.status === "invited") return "답변 대기";
  if (d.status === "declined") return "참여 거절";
  if (d.status === "applied") return "승인 대기";
  if (visitors(e, d.id) >= d.count) return "인원 마감";
  if (e.now >= d.until || spent(e) >= issued(e) * e.price) return "종료";
  return e.now < d.from ? "시작 예정" : "사용 가능";
}
export const gap = (e: EventData) =>
  Math.max(
    0,
    remaining(e) -
      accepted(e).reduce(
        (n, d) => n + (d.until > e.now ? d.count - visitors(e, d.id) : 0),
        0,
      ),
  );
export const mismatch = (e: EventData, d: Deal) =>
  Boolean(d.issue) ||
  (d.expected !== undefined && d.expected !== countAt(e, d.id));
export function settlement(e: EventData, d: Deal) {
  if (mismatch(e, d)) return "확인 필요";
  if (!countAt(e, d.id)) return "사용 없음";
  return d.confirmed === countAt(e, d.id) ? "대조 완료" : "대조 대기";
}
export function shopsFor(space: Space, e: EventData) {
  const area = e.area || areas[0];
  const matched = space.shops.filter((s) => s.area === area);
  return matched.length ? matched : space.shops;
}
export function slots(e: EventData, s: Shop) {
  const ranges = [-1440, 0, 1440]
    .flatMap((n) => {
      let { from, until } = s;
      if (s.info) {
        const day = new Date(e.date).getUTCDay();
        const dow = (day + n / 1440 + 7) % 7;
        const hours =
          dow === 5
            ? s.info.fri
            : dow === 6
              ? s.info.sat
              : s.info.note.includes("카카오맵")
                ? s.info.fri
                : null;
        if (!hours) return [];
        if (hours === "24시간") {
          from = 0;
          until = 1440;
        } else {
          const [a, b] = hours.replace("익일 ", "").split("~");
          from = minutes(a);
          until = b === "24:00" ? 1440 : align(minutes(b), from);
        }
      }
      return [
        {
          from: Math.max(e.start, from + n, e.now),
          until: Math.min(e.end, until + n),
        },
      ];
    })
    .filter((x) => x.from < x.until);
  if (ranges[1] && ranges[0].until === ranges[1].from)
    ranges[0].until = ranges[1].until;
  return ranges[0];
}
export function rank(space: Space, e: EventData) {
  const liveSignals = signalsAt(e.now);
  const eventLive = e.liveMarket?.categories || [];
  return shopsFor(space, e)
    .flatMap((s) => {
      const window = slots(e, s);
      if (!window || dealFor(e, s.id) || !remaining(e)) return [];
      const signal =
        eventLive.find((x) => x.kind === s.kind) ||
        liveSignals.find((x) => x.area === s.area && x.kind === s.kind) ||
        space.signals.find((x) => x.area === s.area && x.kind === s.kind);
      const level = signal?.level;
      const sales = nightSalesFor(s.area, s.kind, s.info?.category);
      const quiet =
        level === "한산한"
          ? 18
          : level === "보통"
            ? 10
            : level === "바쁜"
              ? -8
              : 0;
      const nightGap = e.now >= 1200 && sales.latePct <= 12 ? 6 : 0;
      const count = Math.min(s.max, gap(e) || remaining(e));
      const score =
        quiet +
        nightGap +
        Math.min(count, 15) * 2 -
        s.distance / 25 -
        (window.until - window.from < 45 ? 25 : 0) -
        (window.from > e.now ? 10 : 0);
      const reason = [
        level ? "실시간 " + formatLevel(level) : s.area,
        "21~24시 매출 " + sales.latePct + "%",
      ].join(" · ");
      return [{ s, ...window, count, reason, score, sales, liveLevel: level }];
    })
    .sort((a, b) => b.score - a.score);
}
export function proposal(e: EventData, t: Terms, s?: Shop) {
  const sales = s ? nightSalesFor(s.area, s.kind, s.info?.category) : null;
  const pitch =
    sales && sales.latePct <= 16
      ? " " +
        sales.district +
        " " +
        sales.label +
        " 업종은 21~24시 매출 비중이 " +
        sales.latePct +
        "%로 줄어드는 구간이라 식권 유입에 맞춰 제안드려요."
      : "";
  return (
    e.name +
    " 자유식권 제휴를 제안드려요. " +
    span(t.from, t.until) +
    ", 최대 " +
    t.count +
    "명까지 가능하실까요? 한 장에 " +
    amount(e.price) +
    ", 전부 사용하면 최대 " +
    amount(t.count * e.price) +
    "입니다." +
    pitch +
    " " +
    payment(e)
  );
}
export function payment(e: EventData) {
  return (
    e.payer +
    "에서 " +
    e.due +
    "에 실제로 쓴 식권 금액에 맞춰 정산해 드려요."
  );
}
export function log(e: EventData, text: string) {
  e.logs.unshift({ time: e.now, at: Date.now(), text });
}
export function invite(e: EventData, c: ReturnType<typeof rank>[number]) {
  const { s, from, until, count } = c;
  e.deals.push({
    id: s.id,
    status: "invited",
    from,
    until,
    count,
    messages: [{ by: "ai", text: proposal(e, c, s) }],
  });
  log(e, s.name + "에 " + count + "명 제휴 제안");
}
