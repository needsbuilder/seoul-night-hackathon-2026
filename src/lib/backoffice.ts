import restaurants from "../../data/restaurants.json";
import {
  areas,
  check,
  issued,
  type EventData,
  type Shop,
  type Space,
} from "./market";
import { seed } from "./seed";

const names = new Set(restaurants.map((r) => r.name));
/** 처음부터 들어 있는 성수 매장. 하나씩 지울 수 없다 */
export const basic = (s: Shop) => areas.includes(s.area) && names.has(s.name);
/** 행사를 지우면 더는 쓰이지 않는, 그 행사 장소 주변에서 불러온 매장 */
export const orphans = (space: Space, e: EventData) =>
  !e.area ||
  areas.includes(e.area) ||
  space.events.some((x) => x !== e && x.area === e.area)
    ? []
    : space.shops.filter((s) => s.area === e.area);

const useLog =
  / 식권 사용 · | 인원 마감 · | 정산 차이 접수 · | 건수 일치 · | 사용 기록 대조 완료 · |에 정산 확인 요청$/;

/** 관리자 페이지의 지우기. 요청한 공간 하나만 바꾼다. 처리했으면 true */
export function manage(space: Space, a: Record<string, unknown>) {
  if (a.action === "resetSpace") {
    const { shops, signals, events } = seed(space.id);
    Object.assign(space, { shops, signals, events });
    return true;
  }
  if (a.action === "removeShop") {
    const s = space.shops.find((x) => x.id === a.shop);
    check(s, "이미 지운 매장이에요.");
    check(!basic(s), "기본 매장은 지울 수 없어요.");
    space.shops = space.shops.filter((x) => x !== s);
    for (const e of space.events) {
      e.deals = e.deals.filter((d) => d.id !== s.id);
      e.uses = e.uses.filter((u) => u.shop !== s.id);
      e.logs = e.logs.filter(
        (l) =>
          !l.text.startsWith(s.name + " ") && !l.text.startsWith(s.name + "에 "),
      );
    }
    return true;
  }
  if (
    a.action !== "clearUses" &&
    a.action !== "clearDeals" &&
    a.action !== "removeEvent"
  )
    return false;
  const e = space.events.find((x) => x.id === a.event);
  check(e, "이미 지운 행사예요.");
  if (a.action === "removeEvent") {
    check(space.events.length > 1, "행사는 하나 이상 있어야 해요.");
    const gone = new Set(orphans(space, e));
    space.shops = space.shops.filter((s) => !gone.has(s));
    space.events = space.events.filter((x) => x !== e);
    return true;
  }
  e.uses = [];
  delete e.sample;
  if (a.action === "clearDeals") {
    e.deals = [];
    e.auto = false;
    e.now = e.start;
    delete e.preference;
    e.logs = [
      {
        time: e.start,
        at: Date.now(),
        text: "자유식권 " + issued(e) + "장 발행",
      },
    ];
    return true;
  }
  for (const d of e.deals) {
    delete d.expected;
    delete d.confirmed;
    delete d.issue;
    d.messages = d.messages.filter(
      (m) => m.by !== "host" && !m.text.startsWith("사용이 추가되어"),
    );
  }
  e.logs = e.logs.filter((l) => !useLog.test(l.text));
  return true;
}
