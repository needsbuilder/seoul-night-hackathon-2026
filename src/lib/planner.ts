import { invite, gap, rank, clock, type EventData, type Space } from "./market";
import { spread } from "./spread";
export const criteria = [
  "야간 공백 우선",
  "혼자 먹기",
  "늦은 마감",
  "가까운 거리",
  "빠른 식사",
  "많은 인원",
  "기본 추천",
] as const;
export type Criterion = (typeof criteria)[number];
export const waiting = (e: EventData) =>
  e.deals
    .filter((d) => ["invited", "applied"].includes(d.status) && d.until > e.now)
    .reduce((sum, d) => sum + d.count, 0);
export const unassigned = (e: EventData) => Math.max(0, gap(e) - waiting(e));
export function localCriterion(text: string): Criterion {
  if (/공백|한산|매출|비수기|유휴|여유|덜 바쁜|빈자리/.test(text))
    return "야간 공백 우선";
  if (/혼자|혼밥|1인|일인/.test(text)) return "혼자 먹기";
  if (/야간|심야|늦|야식|자정|밤샘/.test(text)) return "늦은 마감";
  if (/가깝|근처|거리|가까|걸어/.test(text)) return "가까운 거리";
  if (/바로|빠르|빨리|대기|웨이팅|빠른/.test(text)) return "빠른 식사";
  if (/단체|많|여럿/.test(text)) return "많은 인원";
  return "기본 추천";
}
export function plan(space: Space, e: EventData) {
  const rule = e.preference?.criterion || "기본 추천";
  let left = unassigned(e);
  const rows = rank(space, e)
    .flatMap((c) => {
      const note = c.s.info?.note || "";
      if (rule === "혼자 먹기" && /2인 이상/.test(note)) return [];
      const quick = /혼밥|빠른|빨리/.test(note),
        queue = /웨이팅|줄서기/.test(note);
      const minutes = c.until - c.from;
      const weight =
        rule === "야간 공백 우선"
          ? (30 - c.sales.latePct) * 4 + (c.liveLevel === "한산한" ? 40 : 0)
          : rule === "혼자 먹기"
            ? /혼밥/.test(note)
              ? 110
              : quick
                ? 45
                : 0
            : rule === "늦은 마감"
              ? minutes
              : rule === "가까운 거리"
                ? -c.s.distance
                : rule === "빠른 식사"
                  ? quick
                    ? 100
                    : queue
                      ? -100
                      : 0
                  : rule === "많은 인원"
                    ? c.s.max * 10
                    : 0;
      const why =
        rule === "야간 공백 우선"
          ? c.sales.district +
            " " +
            c.sales.label +
            " 21~24시 매출 " +
            c.sales.latePct +
            "%"
          : rule === "혼자 먹기" && /혼밥/.test(note)
            ? "혼밥 가능 메모"
            : rule === "빠른 식사" && quick
              ? "빠른 식사 메모"
              : rule === "늦은 마감"
                ? clock(c.until) + "까지 참여 가능"
                : "직선 " + c.s.distance + "m";
      return [{ ...c, score: c.score + weight, why }];
    })
    .sort((a, b) => b.score - a.score);
  // 첫 배정은 한산한 곳에 많이 가도록 나눈다. 식권 사용이 시작된 뒤 모자란
  // 인원과 운영진이 우선순위를 정한 경우는 점수 순서로 채운다.
  if (rule === "기본 추천" && !e.uses.length) {
    const shares = new Map(
      spread(space, e, left).rows.map((x) => [x.s.id, x]),
    );
    return rows
      .flatMap((c) => {
        const share = shares.get(c.s.id);
        if (!share?.count) return [];
        // 한 시각의 실시간 표기 대신 실제로 나눌 때 쓴 값을 근거로 보여준다.
        const reason = `21~24시 매출 ${share.latePct}% (서울 평균 ${share.seoulLatePct}%)`;
        return [{ ...c, count: share.count, reason }];
      })
      .sort((a, b) => b.count - a.count);
  }
  return rows.flatMap((c) => {
    if (left <= 0) return [];
    const count = Math.min(left, c.count);
    left -= count;
    return [{ ...c, count }];
  });
}

export function recruit(space: Space, e: EventData) {
  if (e.auto) for (const c of plan(space, e)) invite(e, c);
}
