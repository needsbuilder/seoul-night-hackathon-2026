import { test } from "node:test";
import assert from "node:assert/strict";
import { seed } from "../src/lib/seed";
import { mutate } from "../src/lib/actions";
import {
  accepted,
  balance,
  countAt,
  issued,
  paidAt,
  remaining,
  spent,
  status,
  visitors,
} from "../src/lib/market";
function fixture() {
  const space = seed(crypto.randomUUID()),
    e = space.events[0];
  const use = (i: number, ticket: number, amount?: number) =>
    mutate(space, {
      action: "use",
      event: e.id,
      shop: space.shops[i].id,
      code: space.shops[i].code,
      ticket: String(ticket),
      ...(amount === undefined ? {} : { amount: String(amount) }),
    });
  return { space, e, use };
}
test("식권을 나눠 쓰면 쓴 만큼만 빠지고 남은 금액을 넘길 수 없다", async () => {
  const { e, use } = fixture();
  await use(0, 25, 18000);
  assert.equal(balance(e, 25), 12000);
  await assert.rejects(use(1, 25, 12001), /남은 금액은 12,000원/);
  await assert.rejects(use(1, 25, 0));
  await assert.rejects(use(1, 25, -100));
  await assert.rejects(use(1, 25, 10.5));
  await use(1, 25, 9000);
  assert.equal(balance(e, 25), 3000);
  await use(2, 25);
  assert.equal(balance(e, 25), 0);
  await assert.rejects(use(0, 25, 1), /이미 사용한 식권/);
});
test("참가자가 쓴 금액, 매장별 정산액, 예산에서 빠진 금액이 같다", async () => {
  const { e, use } = fixture();
  const before = spent(e);
  await use(0, 25, 9000);
  await use(1, 25, 4500);
  await use(1, 26, 12000);
  const shops = accepted(e).reduce((n, d) => n + paidAt(e, d.id), 0);
  const people = Array.from(
    { length: issued(e) },
    (_, i) => e.price - balance(e, i + 1),
  ).reduce((a, b) => a + b, 0);
  assert.equal(spent(e), before + 25500);
  assert.equal(shops, spent(e));
  assert.equal(people, spent(e));
  assert.equal(remaining(e), issued(e) - 26);
});
test("같은 가게에 다시 와도 한 명으로 세고 사용 건수는 따로 센다", async () => {
  const { space, e, use } = fixture();
  const id = space.shops[0].id,
    people = visitors(e, id),
    count = countAt(e, id);
  await use(0, 25, 5000);
  await use(0, 25, 3000);
  assert.equal(visitors(e, id), people + 1);
  assert.equal(countAt(e, id), count + 2);
});
test("모두 한 번씩 썼어도 남은 금액이 있으면 매장을 계속 쓸 수 있다", () => {
  const { e } = fixture();
  const d = accepted(e)[2];
  e.uses = Array.from({ length: issued(e) }, (_, i) => ({
    ticket: i + 1,
    shop: "other",
    time: e.now,
    amount: 10000,
  }));
  assert.equal(remaining(e), 0);
  assert.equal(status(e, d), "사용 가능");
  e.uses.forEach((u) => (u.amount = e.price));
  assert.equal(status(e, d), "종료");
});
test("금액이 없는 예전 기록은 한 장을 모두 쓴 것으로 읽는다", () => {
  const { space, e } = fixture();
  const before = spent(e);
  e.uses.push({ ticket: 30, shop: space.shops[0].id, time: e.now });
  assert.equal(balance(e, 30), 0);
  assert.equal(spent(e), before + e.price);
});
test("시연 기록은 식권 금액과 매장 시간, 한도 안에 있고 첫 참가자는 여러 곳에서 썼다", () => {
  const { e } = fixture();
  for (let n = 1; n <= issued(e); n++) assert.ok(balance(e, n) >= 0);
  for (const d of accepted(e)) {
    assert.ok(visitors(e, d.id) <= d.count);
    for (const u of e.uses.filter((u) => u.shop === d.id))
      assert.ok(u.time >= d.from && u.time < d.until && u.time <= e.now);
  }
  const mine = e.uses.filter((u) => u.ticket === e.sample);
  assert.equal(new Set(mine.map((u) => u.shop)).size, 3);
  assert.equal(balance(e, e.sample!), 7000);
});
