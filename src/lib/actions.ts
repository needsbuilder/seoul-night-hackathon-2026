import {
  amount,
  align,
  areas,
  balance,
  check,
  clock,
  countAt,
  dealFor,
  invite,
  issued,
  kinds,
  log,
  minutes,
  paidAt,
  rank,
  remaining,
  slots,
  span,
  status,
  visitors,
  type Space,
  type EventData,
} from "./market";
import { recruit, plan } from "./planner";
import { preference, respond } from "./negotiation";
import { newShopCode, shopId } from "./seed";
import { resolveVenue } from "./location";
import { sampleReplies } from "./demo";
import { manage } from "./backoffice";
import { VENUE } from "./seoul";
export type Payload = Record<string, unknown>;
export async function mutate(space: Space, a: Payload) {
  if (manage(space, a)) return;
  const str = (key: string, max = 50) => {
    const v = a[key];
    check(
      typeof v === "string" && v.trim() && v.length <= max,
      "입력 내용을 확인해 주세요.",
    );
    return v.trim();
  };
  const num = (key: string, max = 500, min = 1) => {
    const v = Number(str(key));
    check(
      Number.isSafeInteger(v) && v >= min && v <= max,
      min + " ~ " + max + " 사이 정수를 입력해 주세요.",
    );
    return v;
  };
  const date = (key: string) => {
    const v = str(key);
    check(
      /^20\d\d-\d\d-\d\d$/.test(v) &&
        !isNaN(Date.parse(v)) &&
        new Date(v).toISOString().slice(0, 10) === v,
      "날짜를 확인해 주세요.",
    );
    return v;
  };
  const range = () => {
    const from = minutes(str("from")),
      until = align(minutes(str("until")), from);
    check(until > from, "시작과 종료 시간을 다르게 정해 주세요.");
    return { from, until };
  };
  if (a.action === "create") {
    const { from: start, until: end } = range();
    const rawVenue =
      typeof a.venue === "string" && a.venue.trim()
        ? str("venue", 40)
        : VENUE.name;
    const resolved = await resolveVenue(rawVenue);
    const area = resolved?.area || areas[0];
    const venue = resolved?.venue || rawVenue;
    const lat = resolved?.lat ?? VENUE.lat;
    const lng = resolved?.lng ?? VENUE.lng;

    // Add newly discovered real nearby restaurants from Kakao Local API for non-Seongsu Seoul locations
    if (resolved && !resolved.useCuratedSeongsu && resolved.shops.length) {
      for (const item of resolved.shops) {
        if (
          !space.shops.some(
            (existing) =>
              existing.name === item.name && existing.area === item.area,
          )
        ) {
          space.shops.push({
            ...item,
            id: shopId(),
            code: newShopCode(),
          });
        }
      }
      if (resolved.liveMarket?.categories.length) {
        for (const cat of resolved.liveMarket.categories) {
          const prev = space.signals.find(
            (sig) => sig.area === area && sig.kind === cat.kind,
          );
          if (prev) prev.level = cat.level;
          else
            space.signals.push({
              area,
              kind: cat.kind,
              level: cat.level,
              time: resolved.liveMarket.capturedAt,
            });
        }
      }
    }

    const e: EventData = {
      id: shopId(),
      name: str("name", 36),
      start,
      end,
      now: start,
      date: date("date"),
      venue,
      address: resolved?.address,
      area,
      lat,
      lng,
      liveMarket: resolved?.liveMarket,
      payer: str("payer"),
      due: date("due"),
      budget: num("budget", 100000000),
      price: num("price", 1000000),
      deals: [],
      uses: [],
      logs: [],
      auto: a.auto === true,
    };
    check(
      e.due >= e.date && !(e.end > 1440 && e.due === e.date),
      "정산일을 행사 종료일 이후로 설정해 주세요.",
    );
    check(
      issued(e) > 0 && issued(e) <= 500,
      "행사당 식권 1 ~ 500장을 발행할 수 있어요.",
    );
    if (!resolved || resolved.useCuratedSeongsu) {
      check(
        [5, 6].includes(new Date(e.date).getUTCDay()),
        "성수 시범 매장의 영업시간이 있는 금요일 또는 토요일을 선택해 주세요.",
      );
    }
    space.events.unshift(e);
    log(
      e,
      resolved && !resolved.useCuratedSeongsu
        ? `${venue}(${area}) 주변 매장 ${resolved.shops.length}곳 자동 탐색 · 식권 ${issued(e)}장 발행`
        : "자유식권 " + issued(e) + "장 발행",
    );
    recruit(space, e);
    sampleReplies(space, e);
    return;
  }
  if (a.action === "register") {
    const name = str("name", 24),
      area = str("area", 30),
      kind = str("kind");
    const validAreas = new Set([
      ...areas,
      ...space.events.map((ev) => ev.area).filter(Boolean),
    ]);
    check(
      validAreas.has(area) && kinds.includes(kind),
      "지역과 업종을 선택해 주세요.",
    );
    check(!space.shops.some((s) => s.name === name), "이미 등록한 매장이에요.");
    space.shops.unshift({
      id: shopId(),
      name,
      area,
      kind,
      max: num("max"),
      distance: num("distance", 5000),
      code: newShopCode(),
      ...range(),
    });
    space.events.forEach((e) => recruit(space, e));
    return;
  }
  const e = space.events.find((x) => x.id === a.event);
  check(e, "행사를 선택해 주세요.");
  if (a.action === "plan") {
    e.preference = await preference(str("text", 160));
    log(e, "섭외 우선순위 변경 · " + e.preference.criterion);
    return;
  }
  if (a.action === "sendPlan") {
    const candidates = plan(space, e);
    check(candidates.length, "새로 제안할 매장이 없어요.");
    candidates.forEach((c) => invite(e, c));
    sampleReplies(space, e);
    return;
  }
  if (a.action === "time") {
    const next = align(minutes(str("now")), e.start);
    check(
      next >= e.now && next <= e.end,
      "현재 시각부터 행사 종료까지만 이동할 수 있어요.",
    );
    e.now = next;
    log(e, clock(next) + " 기준 사용처 갱신");
    recruit(space, e);
    return;
  }
  if (a.action === "auto") {
    e.auto = !e.auto;
    log(e, "자동 섭외 " + (e.auto ? "시작" : "중지"));
    recruit(space, e);
    return;
  }
  const s = space.shops.find((x) => x.id === a.shop);
  check(s, "매장을 선택해 주세요.");
  const d = dealFor(e, s.id);
  if (a.action === "reconcile") {
    check(d?.status === "accepted", "제휴 조건을 확인해 주세요.");
    const n = countAt(e, d.id);
    d.expected = num("expected", 500, 0);
    d.confirmed = d.expected === n ? n : undefined;
    d.issue = d.confirmed === undefined ? str("issue", 180) : undefined;
    log(
      e,
      s.name +
        (d.issue
          ? " 정산 차이 접수 · 매장 " + d.expected + "건 / 식권 기록 " + n + "건"
          : " 사용 기록 대조 완료 · " + amount(paidAt(e, d.id))),
    );
    return;
  }
  if (a.action === "note") {
    check(d?.issue, "접수된 차이가 없어요.");
    const text = str("text", 180);
    d.messages.push({ by: "host", text });
    log(e, s.name + "에 정산 확인 요청");
    return;
  }
  if (a.action === "use") {
    const ticket = num("ticket", issued(e));
    const left = balance(e, ticket);
    check(left > 0, "이미 사용한 식권이에요.");
    check(
      d && status(e, d) === "사용 가능",
      "이 매장은 지금 사용할 수 없어요. 다른 가게를 선택해 주세요.",
    );
    check(str("code") === s.code, "매장 코드가 일치하지 않아요.");
    // 금액을 보내지 않으면 남은 금액을 모두 쓴다
    const sum = a.amount === undefined ? left : num("amount", e.price);
    check(sum <= left, "남은 금액은 " + amount(left) + "이에요.");
    e.uses.push({ ticket, shop: s.id, time: e.now, amount: sum });
    if (d.issue && countAt(e, d.id) === d.expected) {
      log(e, s.name + " 건수 일치 · 매장의 재확인 필요");
      d.messages.push({
        by: "ai",
        text: "사용이 추가되어 건수가 일치합니다. 정산 명세서에서 다시 확인해 주세요.",
      });
    }
    if (d.confirmed !== undefined) {
      delete d.confirmed;
      delete d.expected;
    }
    log(e, s.name + " 식권 사용 · " + amount(sum));
    if (visitors(e, s.id) === d.count)
      log(e, s.name + " 인원 마감 · 신규 안내 중단");
    recruit(space, e);
    return;
  }
  if (a.action === "decline") {
    check(
      d && (d.status === "invited" || d.status === "applied"),
      "이미 처리한 제안이에요.",
    );
    d.status = "declined";
    log(e, s.name + " 제휴 불발");
    recruit(space, e);
    return;
  }
  const window = slots(e, s);
  check(window && remaining(e), "행사 시간이나 남은 식권을 확인해 주세요.");
  if (a.action === "invite") {
    const c =
      plan(space, e).find((c) => c.s === s) ??
      rank(space, e).find((c) => c.s === s);
    check(c, "이미 제안한 가게예요.");
    invite(e, c);
    return;
  }
  if (a.action === "approve") {
    check(
      d?.status === "applied" && d.until > e.now,
      "신청 조건이 만료됐어요.",
    );
    d.status = "accepted";
    log(e, s.name + " 지원 승인 · " + d.count + "명");
    recruit(space, e);
    return;
  }
  if (d) check(status(e, d) !== "종료", "이 제안의 유효 시간이 지났어요.");
  if (a.action === "chat") {
    check(d?.status === "invited", "이미 처리한 제안이에요.");
    await respond(e, s, d, str("text", 240));
    return;
  }
  check(
    a.action === "terms" && (!d || d.status === "invited"),
    "참여 조건을 다시 확인해 주세요.",
  );
  const from = align(minutes(str("from")), e.start),
    until = align(minutes(str("until")), e.start);
  const count = num("count", s.max);
  check(
    from >= window.from && from < until && until <= window.until,
    "매장과 행사의 남은 시간을 확인해 주세요.",
  );
  const text = span(from, until) + " · 최대 " + count + "명";
  if (d) {
    // The host pre-authorizes compatible counteroffers up to the invited quantity.
    const status = count <= d.count ? "accepted" : "applied";
    Object.assign(d, { from, until, count, status, draft: undefined });
    d.messages.push({ by: "shop", text });
  } else
    e.deals.push({
      id: s.id,
      from,
      until,
      count,
      status: "applied",
      messages: [{ by: "shop", text }],
    });
  log(
    e,
    s.name +
      (dealFor(e, s.id)?.status === "accepted"
        ? " 제휴 확정 · "
        : " 제휴 신청 · ") +
      text,
  );
  recruit(space, e);
}
