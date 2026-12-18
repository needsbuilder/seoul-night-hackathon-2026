import test from "node:test";
import assert from "node:assert/strict";
import { seed } from "../src/lib/seed";
import { mutate } from "../src/lib/actions";
import { finder } from "../src/lib/finder";
import { plan } from "../src/lib/planner";
import { crowding, basis } from "../src/lib/spread";
import { kinds } from "../src/lib/market";

async function fresh(values: Record<string, unknown> = {}) {
  const space = seed(crypto.randomUUID());
  await mutate(space, {
    action: "create",
    name: "새 행사",
    venue: "KT&G 상상플래닛",
    date: "2026-12-18",
    payer: "운영팀",
    due: "2026-12-23",
    budget: "900000",
    price: "15000",
    from: "18:00",
    until: "00:00",
    auto: false,
    ...values,
  });
  return { space, e: space.events[0] };
}
const sum = (rows: { count: number }[]) => rows.reduce((n, x) => n + x.count, 0);

test("새 행사 60명을 시안과 같은 인원으로 나누고 문구를 보여준다", async () => {
  const { space, e } = await fresh();
  const f = finder(space, e);
  assert.equal(e.deals.length, 0);
  assert.equal(
    f.title.join(" "),
    "금요일 저녁 성수동 어디가 한산한지 분석했어요",
  );
  assert.equal(f.summary, "60명이 덜 붐비게 먹을 10곳을 골랐어요");
  assert.deepEqual(
    f.groups.map((g) => [g.name, g.count]),
    [
      ["주점", 22],
      ["양식", 12],
      ["라멘", 6],
      ["한식·고깃집", 20],
    ],
  );
  assert.match(f.groups[0].reason, /가장 한산/);
  assert.match(f.groups[3].reason, /가장 붐벼/);
  assert.match(f.groups[2].reason, /21:30에는 닫아/);
  // 위 요약은 붐볐다고 하는데 목록은 한산하다고 하지 않는다.
  assert.ok(plan(space, e).every((c) => !/실시간/.test(c.reason)));
  assert.equal(sum(f.used), 60);
});

test("화면에 보인 인원 그대로 제안이 나간다", async () => {
  const { space, e } = await fresh();
  const before = finder(space, e);
  await mutate(space, { action: "sendPlan", event: e.id });
  const after = finder(space, e);
  for (const x of before.used)
    assert.equal(e.deals.find((d) => d.id === x.s.id)?.count, x.count);
  assert.equal(after.placed, 60);
  assert.equal(before.pending, 10);
  assert.equal(after.pending, 0);
});

test("한 곳에 먼저 제안해도 나머지 매장의 인원은 그대로다", async () => {
  const { space, e } = await fresh();
  const before = new Map(plan(space, e).map((c) => [c.s.id, c.count]));
  const first = [...before.keys()][0];
  await mutate(space, { action: "invite", event: e.id, shop: first });
  const rest = plan(space, e);
  assert.equal(rest.length, 9);
  for (const c of rest) assert.equal(c.count, before.get(c.s.id));
});

test("거절하면 그 인원을 남은 매장에 다시 나눈다", async () => {
  const { space, e } = await fresh();
  const first = plan(space, e)[0].s.id;
  await mutate(space, { action: "invite", event: e.id, shop: first });
  await mutate(space, { action: "decline", event: e.id, shop: first });
  assert.equal(sum(plan(space, e)), 60);
  assert.ok(!finder(space, e).used.some((x) => x.s.id === first));
});

test("자리가 모자라면 배정한 인원을 나눠 적는다", async () => {
  const { space, e } = await fresh({ budget: "1800000" });
  assert.equal(
    finder(space, e).summary,
    "120명 중 109명이 덜 붐비게 먹을 10곳을 골랐어요",
  );
});

test("다른 동네에는 성수 측정값을 쓰지 않고, 실시간 값이면 지금이라고 쓴다", async () => {
  const { space, e } = await fresh();
  e.area = "강남역";
  for (const s of space.shops) s.area = "강남역";
  assert.equal(basis(e), "none");
  assert.deepEqual(crowding(e, kinds[0]), { value: 0.5, samples: 0 });
  assert.equal(finder(space, e).title[0], "강남역");
  e.liveMarket = {
    categories: [
      { kind: kinds[0], level: "바쁜" },
      { kind: kinds[3], level: "한산한" },
    ],
  } as never;
  assert.equal(finder(space, e).title[0], "지금 강남역");
  assert.equal(crowding(e, kinds[1]).samples, 0);
});
