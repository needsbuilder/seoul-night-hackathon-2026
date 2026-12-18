import { test } from "node:test";
import assert from "node:assert/strict";
import { seed } from "../src/lib/seed";
import { mutate, type Payload } from "../src/lib/actions";
import {
  gap,
  mismatch,
  rank,
  slots,
  status,
  settlement,
} from "../src/lib/market";
import { plan, localCriterion } from "../src/lib/planner";
import {
  districtOverview,
  nightSalesFor,
} from "../src/lib/seoul";
import { nearestPoi } from "../src/lib/location";
function fixture() {
  const space = seed(crypto.randomUUID()),
    e = space.events[0];
  function send(action: string, index = 3, payload: Payload = {}) {
    return mutate(space, {
      action,
      shop: space.shops[index].id,
      event: e.id,
      ...payload,
    });
  }
  return { space, e, send };
}
test("팀 조사 자료와 심야 마감", () => {
  const { space, e } = fixture();
  assert.equal(space.shops.length, 10);
  assert.equal(space.shops[0].distance, 160);
  assert.equal(space.shops[0].info?.name, "백옥 성수");
  e.now = 1260;
  assert.equal(slots(e, space.shops[5]), undefined);
  e.end = 1620;
  e.now = 1500;
  assert.equal(slots(e, space.shops[2])?.until, 1560);
  assert.equal(slots(e, space.shops[3])?.until, 1620);
  assert.equal(slots(e, space.shops[9])?.until, 1560);
  assert.equal(slots(e, space.shops[0]), undefined);
});
test("정산 우려에 조건 제시 후 매장 확인, 시간과 인원 제한, 중복 방지", async () => {
  const { space, e, send } = fixture();
  const d = e.deals[3];
  await send("chat", 3, { text: "후불인데 돈은 누가 주죠?" });
  assert.match(d.messages.at(-1)!.text, /2026-12-23/);
  assert.equal(d.draft?.count, 3);
  await send("chat", 3, { text: "밤 9시부터 8명까지만 받을게요" });
  assert.equal(d.draft?.from, 1260);
  assert.equal(d.draft?.count, 8);
  assert.equal(d.status, "invited");
  await send("terms", 3, { from: "22:00", until: "00:00", count: "8" });
  const use = (n: number) =>
    send("use", 3, { ticket: String(n), code: space.shops[3].code });
  await assert.rejects(use(25));
  await send("time", 3, { now: "22:00" });
  await assert.rejects(send("use", 3, { ticket: "25", code: "000000" }));
  for (let i = 25; i <= 32; i++) await use(i);
  assert.equal(status(e, d), "인원 마감");
  assert.equal(e.uses.filter((u) => u.shop === d.id).length * e.price, 240000);
  await assert.rejects(use(33));
  await assert.rejects(
    send("use", 0, { ticket: "25", code: space.shops[0].code }),
  );
  await assert.rejects(send("time", 0, { now: "21:00" }));
});
test("자동 섭외, 거절 후 대체 및 중복 제안 방지", async () => {
  const { space, e, send } = fixture();
  assert.equal(gap(e), 25);
  await send("auto");
  assert.equal(e.deals[7].count, 7);
  assert.ok(!rank(space, e).find((x) => x.s.id === e.deals[7].id));
  await send("decline");
  assert.ok(e.deals.length >= 9);
  assert.equal(new Set(e.deals.map((d) => d.id)).size, e.deals.length);
});
test("매장이 직접 신청한 경우 승인 필요", async () => {
  const { space, e, send } = fixture();
  await send("terms", 9, { from: "21:00", until: "23:00", count: "5" });
  const d = e.deals.at(-1)!;
  assert.equal(d.status, "applied");
  await send("approve", 9);
  assert.equal(d.status, "accepted");
  assert.equal(d.id, space.shops[9].id);
});
test("차이 건 정산 보류, 재대조, 사용 추가 시 확인 해제", async () => {
  const { space, e, send } = fixture();
  const d = e.deals[0];
  await send("reconcile", 0, { expected: "12", issue: "매장 1건 추가" });
  assert.ok(mismatch(e, d));
  await send("note", 0, { text: "21시에 대조해 주세요." });
  assert.equal(settlement(e, d), "확인 필요");
  await send("reconcile", 0, { expected: "11" });
  assert.equal(settlement(e, d), "대조 완료");
  await send("use", 0, { ticket: "25", code: space.shops[0].code });
  assert.equal(settlement(e, d), "대조 대기");
});
test("영업시간과 예산 한도", async () => {
  const { space, send } = fixture();
  await send("create", 0, {
    name: "새 행사",
    date: "2026-12-18",
    payer: "운영팀",
    due: "2026-12-20",
    budget: "23000",
    price: "15000",
    from: "20:00",
    until: "00:00",
    auto: true,
  });
  const e = space.events[0];
  assert.equal(e.deals.length, 1);
  const shop = space.shops.find((s) => s.id === e.deals[0].id)!;
  await assert.rejects(
    mutate(space, {
      action: "terms",
      shop: shop.id,
      event: e.id,
      count: "1",
      from: "19:00",
      until: "21:00",
    }),
    /남은 시간/,
  );
  await assert.rejects(
    mutate(space, {
      action: "use",
      shop: shop.id,
      event: e.id,
      ticket: "2",
      code: shop.code,
    }),
  );
});

test("혼밥 조건은 2인 이상 매장을 제외하고 협의 중 인원을 이중 섭외하지 않는다", () => {
  const { space, e } = fixture();
  e.preference = {
    text: "혼밥으로",
    mode: "기본 규칙",
    criterion: localCriterion("혼밥으로"),
  };
  const pair = space.shops.at(-1)!;
  pair.info = { ...pair.info!, note: "2인 이상" };
  const candidates = plan(space, e);
  assert.ok(!candidates.find((c) => c.s === pair));
  assert.equal(
    candidates.reduce((n, c) => n + c.count, 0),
    7,
  );
});
test("12명 제안을 8명으로 확정하면 나머지 4명만 추가 섭외", async () => {
  const { e, send } = fixture();
  await send("auto");
  assert.equal(e.deals[3].count, 12);
  await send("terms", 3, { from: "21:00", until: "00:00", count: "8" });
  assert.equal(e.deals.length, 9);
  assert.equal(e.deals.at(-1)?.count, 4);
  assert.equal(e.deals.at(-1)?.status, "invited");
});
test("자유 문장 분류 결과는 허용 항목으로 제한하고 오류 시 규칙으로 전환", async () => {
  const { space, e, send } = fixture();
  const previous = globalThis.fetch;
  const key = process.env.OPENAI_API_KEY;
  const disable = process.env.DISABLE_AI;
  process.env.OPENAI_API_KEY = "unit-test";
  delete process.env.DISABLE_AI;
  try {
    let answer = "늦은 마감";
    globalThis.fetch = async () =>
      Response.json({
        choices: [
          { message: { content: JSON.stringify({ criterion: answer }) } },
        ],
      });
    await send("plan", 0, {
      text: "마지막 발표가 끝나고도 식사할 수 있으면 좋겠어",
    });
    assert.equal(e.preference?.mode, "AI 해석");
    assert.equal(e.preference?.criterion, answer);
    answer = "송금";
    await send("plan", 0, { text: "가까운 곳" });
    assert.equal(e.preference?.mode, "기본 규칙");
    assert.equal(e.preference?.criterion, "가까운 거리");
    assert.equal(space.events[0].uses.length, 35);
  } finally {
    globalThis.fetch = previous;
    if (key == null) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = key;
    if (disable != null) process.env.DISABLE_AI = disable;
  }
});

test("복합 협상(시작·종료 시각 + 인원 + 정산 우려)을 함께 반영", async () => {
  const { e, send } = fixture();
  const d = e.deals[3];
  await send("chat", 3, { text: "밤 9시부터 11시까지 6명만 받을게요" });
  assert.equal(d.draft?.from, 1260);
  assert.equal(d.draft?.until, 1380);
  assert.equal(d.draft?.count, 6);
  assert.match(d.messages.at(-1)!.text, /21:00 ~ 23:00/);
  assert.match(d.messages.at(-1)!.text, /180,000원/);

  await send("chat", 3, {
    text: "정산이 좀 걱정되는데 9시부터 5명만 먼저 받아볼게요",
  });
  assert.equal(d.draft?.from, 1260);
  assert.equal(d.draft?.count, 5);
  assert.match(d.messages.at(-1)!.text, /2026-12-23/);
  assert.match(d.messages.at(-1)!.text, /150,000원/);
});

test("서울 열린데이터 2종 결합(실시간 스냅샷, 야간 매출 공백) 및 상권 전환", () => {
  const { space, e } = fixture();
  const d2040 = districtOverview(1240, "성수카페거리");
  const d2310 = districtOverview(1390, "성수카페거리");
  assert.ok(d2040.popMax > d2310.popMax);
  assert.equal(d2040.allLatePct, 2.3);
  assert.equal(d2040.foodLatePct, 8);

  const ttuk = districtOverview(1240, "뚝섬역");
  assert.equal(ttuk.areaLabel, "뚝섬역");
  assert.equal(ttuk.allLatePct, 6.7);
  assert.equal(ttuk.foodLatePct, 13.7);
  assert.ok(ttuk.popMax < d2040.popMax);

  assert.equal(nearestPoi(37.5569, 126.9238).name, "홍대입구역(2호선)");
  assert.equal(nearestPoi(37.5105, 127.0592).name, "강남 MICE 관광특구");
  assert.equal(nearestPoi(37.498, 127.0276).name, "강남역");

  const hongdae = districtOverview(1240, "홍대입구역(2호선)", {
    poiCode: "POI055",
    poiName: "홍대입구역(2호선)",
    capturedAt: "23:10 실시간",
    popMin: 42000,
    popMax: 44000,
    congestLevel: "보통",
    rate2030: 68,
    weatherText: "0.2°C · 맑음",
    categories: [{ kind: "한식", level: "한산한" }],
  });
  assert.equal(hongdae.salesDistrictLabel, "홍대입구역(홍대)");
  assert.equal(hongdae.foodLatePct, 22.8);
  assert.equal(hongdae.popMax, 44000);

  const western = nightSalesFor("성수카페거리", "일식/중식/양식", "양식");
  assert.equal(western.latePct, 0.8);

  assert.equal(localCriterion("야간 매출 공백 큰 곳부터 찾아줘"), "야간 공백 우선");
  e.preference = {
    text: "야간 매출 공백 큰 곳부터 찾아줘",
    criterion: "야간 공백 우선",
    mode: "기본 규칙",
  };
  const candidates = plan(space, e);
  assert.ok(candidates.length >= 1);
  assert.match(candidates[0].why, /21~24시 매출/);
});
