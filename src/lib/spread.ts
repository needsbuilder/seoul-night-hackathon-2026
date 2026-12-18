import fridayData from "../../data/friday-snapshots.json";
import { nightSalesFor } from "./seoul";
import {
  areas,
  dealFor,
  kinds,
  shopsFor,
  slots,
  type EventData,
  type Shop,
  type Space,
} from "./market";

// 실시간 상권(OA-21285)의 4단계 표기를 같은 간격으로 읽는다.
const steps = ["한산한", "보통", "바쁜", "분주한"];
const watched = [kinds[0], kinds[1], kinds[3]];
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const minuteOf = (t: string) => Number(t.slice(11, 13)) * 60 + Number(t.slice(14, 16));

export const cityKind = (s: Shop) =>
  s.info?.category === "이자카야" ? kinds[3] : s.kind;

// 저장해 둔 측정값은 성수카페거리와 뚝섬역에만 있다. 다른 동네에 대신 쓰지 않는다.
// 건수가 적은 업종은 원자료에서 빠지므로 세 업종이 모두 있는 시각만 비교한다.
function measured(e: EventData) {
  const area = e.area || areas[0];
  if (!areas.includes(area)) return [];
  const key = area === "뚝섬역" ? "ttukseom" : "seongsu";
  return fridayData.snapshots
    .filter((s) => {
      const at = minuteOf(s.capturedAt);
      return at >= e.start && at < e.end;
    })
    .map((s) => s[key].commercial.categories)
    .filter((cats) => watched.every((k) => cats.some((c) => c.mid === k)));
}

/** 붐빔을 무엇으로 쟀는지. 화면 문구가 실제 근거와 어긋나지 않게 한다. */
export function basis(e: EventData): "live" | "friday" | "none" {
  if (e.liveMarket?.categories.length) return "live";
  return measured(e).length ? "friday" : "none";
}

/** 행사 시간대에 업종이 얼마나 붐볐는지. 0은 내내 한산, 1은 내내 분주. */
export function crowding(e: EventData, kind: string) {
  const levels = e.liveMarket?.categories.length
    ? e.liveMarket.categories.filter((c) => c.kind === kind).map((c) => c.level)
    : measured(e).flatMap((cats) =>
        cats.filter((c) => c.mid === kind).map((c) => c.level),
      );
  const found = levels.map((l) => steps.indexOf(l)).filter((n) => n >= 0);
  return found.length
    ? {
        value: clamp(found.reduce((a, b) => a + b / 3, 0) / found.length),
        samples: found.length,
      }
    : { value: 0.5, samples: 0 };
}

/** 같은 업종의 서울 평균보다 21~24시 매출 비중이 얼마나 낮은지(OA-15572). */
export function nightGap(s: Shop) {
  const here = nightSalesFor(s.area, s.kind, s.info?.category);
  const seoul = nightSalesFor("서울시 전체", s.kind, s.info?.category);
  return { value: clamp(1 - here.latePct / seoul.latePct), here, seoul };
}

export type Share = {
  s: Shop;
  from: number;
  until: number;
  count: number;
  room: number;
  crowd: number;
  gap: number;
  latePct: number;
  seoulLatePct: number;
};

/** 행사 시간에 여는 매장과 매장별 여유. */
export function openShops(space: Space, e: EventData): Share[] {
  return shopsFor(space, e).flatMap((s) => {
    const w = slots(e, s);
    if (!w) return [];
    const crowd = crowding(e, cityKind(s)).value;
    const night = nightGap(s);
    return [
      {
        s,
        ...w,
        count: 0,
        room: (1 - crowd + night.value) / 2,
        crowd,
        gap: night.value,
        latePct: night.here.latePct,
        seoulLatePct: night.seoul.latePct,
      },
    ];
  });
}

/** 여유 있는 매장일수록 많이, 매장 한도 안에서 인원을 나눈다. 이미 제안한 매장은 뺀다. */
export function spread(space: Space, e: EventData, people: number) {
  const open = openShops(space, e)
    .filter((x) => !dealFor(e, x.s.id))
    .map((x) => ({
      ...x,
      weight:
        x.s.max *
        Math.max(x.room, 0.01) *
        ((x.until - x.from) / (e.end - e.start)),
    }));
  let left = Math.min(
    people,
    open.reduce((n, x) => n + x.s.max, 0),
  );
  const short = people - left;
  // 한 명씩, 자기 몫에 비해 가장 덜 찬 매장에 배정한다.
  while (left-- > 0) {
    const next = open
      .filter((x) => x.count < x.s.max)
      .reduce((a, b) =>
        (b.count + 0.5) / b.weight < (a.count + 0.5) / a.weight ? b : a,
      );
    next.count++;
  }
  const rows: Share[] = open
    .map(({ weight: _, ...x }) => x)
    .sort((a, b) => b.count - a.count || b.room - a.room);
  return { rows, people, placed: people - short, short };
}
