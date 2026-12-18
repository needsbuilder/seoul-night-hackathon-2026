import test from "node:test";
import assert from "node:assert/strict";
import { seed } from "../src/lib/seed";
import { mutate } from "../src/lib/actions";
import { basic } from "../src/lib/backoffice";
import { accepted, balance, kinds, status } from "../src/lib/market";
import { finder } from "../src/lib/finder";

async function fresh() {
  const space = seed(crypto.randomUUID());
  await mutate(space, {
    action: "create",
    name: "새 행사",
    venue: "KT&G 상상플래닛",
    date: "2026-12-18",
    payer: "운영팀",
    due: "2026-12-23",
    budget: "1800000",
    price: "30000",
    from: "18:00",
    until: "00:00",
    auto: false,
  });
  const e = space.events[0];
  await mutate(space, { action: "sendPlan", event: e.id });
  const s = space.shops.find((x) => x.id === accepted(e)[0].id)!;
  const use = { action: "use", event: e.id, shop: s.id, code: s.code };
  await mutate(space, { ...use, ticket: "1", amount: "8000" });
  return { space, e, s, use };
}

test("제안 전으로 되돌리면 같은 제안을 처음처럼 다시 보낼 수 있다", async () => {
  const { space, e } = await fresh();
  const other = JSON.stringify(space.events[1]);
  await mutate(space, { action: "clearDeals", event: e.id });
  assert.deepEqual([e.deals.length, e.uses.length, e.logs.length], [0, 0, 1]);
  assert.equal(finder(space, e).pending, 10);
  await mutate(space, { action: "sendPlan", event: e.id });
  assert.equal(accepted(e).length, 2);
  assert.equal(e.deals.filter((d) => status(e, d) === "답변 대기").length, 8);
  assert.equal(JSON.stringify(space.events[1]), other);
});
test("사용 기록만 지우면 제휴는 남고 식권 금액이 돌아온다", async () => {
  const { space, e, s, use } = await fresh();
  const about = { event: e.id, shop: s.id };
  await mutate(space, {
    action: "reconcile",
    ...about,
    expected: "3",
    issue: "두 건 누락",
  });
  await mutate(space, { action: "note", ...about, text: "확인 부탁드려요" });
  await mutate(space, { action: "clearUses", event: e.id });
  const d = e.deals.find((x) => x.id === s.id)!;
  assert.equal(e.deals.length, 10);
  assert.equal(accepted(e).length, 2);
  assert.deepEqual([d.issue, d.expected, d.confirmed], [undefined, undefined, undefined]);
  assert.ok(!d.messages.some((m) => m.by === "host"));
  assert.ok(!e.logs.some((l) => /식권 사용|정산/.test(l.text)));
  assert.ok(e.logs.some((l) => /제휴 확정/.test(l.text)));
  assert.equal(balance(e, 1), 30000);
  await mutate(space, { ...use, ticket: "1" });
  assert.equal(balance(e, 1), 0);
});
test("행사를 지우면 그 행사에서만 쓰던 주변 매장도 지우고, 마지막 행사는 남긴다", async () => {
  const { space, e } = await fresh();
  e.area = "강남역";
  space.shops.push({ ...space.shops[0], id: "far", name: "강남 식당", area: "강남역" });
  await mutate(space, { action: "removeEvent", event: e.id });
  assert.equal(space.events.length, 1);
  assert.equal(space.shops.length, 10);
  await assert.rejects(
    mutate(space, { action: "removeEvent", event: space.events[0].id }),
    /하나 이상/,
  );
  await assert.rejects(mutate(space, { action: "removeEvent", event: e.id }), /이미 지운/);
});
test("추가한 매장만 지울 수 있고 제안과 사용 기록도 함께 지운다", async () => {
  const { space, e, s } = await fresh();
  await assert.rejects(mutate(space, { action: "removeShop", shop: s.id }), /기본 매장/);
  await mutate(space, {
    action: "register",
    name: "새 매장",
    area: "성수카페거리",
    kind: kinds[0],
    max: "5",
    distance: "100",
    from: "18:00",
    until: "23:00",
  });
  const added = space.shops[0];
  assert.deepEqual(space.shops.filter((x) => !basic(x)), [added]);
  e.deals.push({ id: added.id, from: 1080, until: 1380, count: 5, status: "accepted", messages: [] });
  e.uses.push({ ticket: 2, shop: added.id, time: 1080, amount: 5000 });
  await mutate(space, { action: "removeShop", shop: added.id });
  assert.equal(space.shops.length, 10);
  assert.ok(!e.deals.some((d) => d.id === added.id));
  assert.equal(balance(e, 2), 30000);
});
test("처음 상태로 되돌려도 공간 주소는 그대로다", async () => {
  const { space } = await fresh();
  const { id, version } = space;
  await mutate(space, { action: "resetSpace" });
  assert.deepEqual([space.id, space.version], [id, version]);
  assert.deepEqual([space.events.length, space.shops.length], [1, 10]);
  assert.equal(space.events[0].uses.length, 35);
  assert.equal(space.events[0].sample, 24);
});
