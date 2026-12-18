import test from "node:test";
import assert from "node:assert/strict";
import { seed } from "../src/lib/seed";
import { mutate } from "../src/lib/actions";
import { finder } from "../src/lib/finder";
import { plan } from "../src/lib/planner";
import { crowding, basis } from "../src/lib/spread";
import { accepted, balance, kinds, status } from "../src/lib/market";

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
      ["카페", 13],
      ["주점", 10],
      ["양식", 7],
      ["라멘", 7],
      ["한식·고깃집", 23],
    ],
  );
  assert.match(f.groups[0].reason, /가장 한산/);
  assert.match(f.groups[4].reason, /가장 붐벼/);
  assert.match(f.groups[3].reason, /21:30에는 닫아/);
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

test("새 행사의 첫 제안은 RSG 성수와 정든식당이 확정된 채로 시작하고 바로 식권을 쓸 수 있다", async () => {
  for (const auto of [false, true]) {
    const { space, e } = await fresh({ auto });
    if (!auto) await mutate(space, { action: "sendPlan", event: e.id });
    const done = accepted(e);
    assert.deepEqual(
      done.map((d) => space.shops.find((s) => s.id === d.id)!.name).sort(),
      ["RSG 성수", "정든식당"],
    );
    assert.equal(e.deals.filter((d) => status(e, d) === "답변 대기").length, 8);
    assert.equal(sum(e.deals), 60);
    const groups = finder(space, e).groups.filter((g) =>
      g.rows.some((x) => done.some((d) => d.id === x.s.id)),
    );
    assert.equal(groups.length, 2);
    const shop = space.shops.find((s) => s.id === done[0].id)!;
    await mutate(space, {
      action: "use",
      event: e.id,
      shop: shop.id,
      code: shop.code,
      ticket: "1",
      amount: "8000",
    });
    assert.equal(balance(e, 1), e.price - 8000);
  }
});
test("이미 확정된 매장이 있는 행사에서는 추가 제안이 저절로 확정되지 않는다", async () => {
  const space = seed(crypto.randomUUID()),
    e = space.events[0],
    before = accepted(e).length;
  await mutate(space, { action: "sendPlan", event: e.id });
  assert.equal(accepted(e).length, before);
});
test("두 곳이 없는 동네에서는 업종이 다른 두 곳이 확정된다", async () => {
  const { space, e } = await fresh();
  for (const s of space.shops)
    if (["RSG 성수", "정든식당"].includes(s.name)) s.name += " 옆집";
  await mutate(space, { action: "sendPlan", event: e.id });
  const done = accepted(e).map((d) => d.id);
  assert.equal(done.length, 2);
  assert.equal(
    finder(space, e).groups.filter((g) => g.rows.some((x) => done.includes(x.s.id)))
      .length,
    2,
  );
});
