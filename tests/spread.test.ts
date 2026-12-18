import test from "node:test";
import assert from "node:assert/strict";
import { seed } from "../src/lib/seed";
import { crowding, spread } from "../src/lib/spread";
import { kinds } from "../src/lib/market";

const setup = () => {
  const space = seed("00000000-0000-4000-8000-000000000000");
  const e = { ...space.events[0], now: 1080, deals: [], uses: [] };
  return { space, e };
};
const total = (r: ReturnType<typeof spread>) =>
  r.rows.reduce((n, x) => n + x.count, 0);

test("인원을 빠짐없이, 매장 한도 안에서 나눈다", () => {
  const { space, e } = setup();
  for (let n = 1; n <= 109; n++) {
    const r = spread(space, e, n);
    assert.equal(total(r), n);
    assert.equal(r.short, 0);
    assert.ok(r.rows.every((x) => x.count <= x.s.max));
  }
});

test("자리가 모자라면 부족한 인원을 알려 준다", () => {
  const { space, e } = setup();
  const r = spread(space, e, 120);
  assert.equal(total(r), 109);
  assert.equal(r.placed, 109);
  assert.equal(r.short, 11);
});

test("같은 조건이면 여유 있는 매장이 더 많이 받는다", () => {
  const { space, e } = setup();
  for (const s of space.shops) {
    s.max = 20;
    s.info = { ...s.info!, fri: "24시간" };
  }
  const rows = spread(space, e, 60).rows;
  for (const a of rows)
    for (const b of rows) if (a.room > b.room) assert.ok(a.count >= b.count);
});

test("행사 시간에 문을 닫는 매장은 빠진다", () => {
  const { space, e } = setup();
  const r = spread(space, { ...e, start: 1290, now: 1290 }, 30);
  assert.ok(!r.rows.some((x) => /멘츠루|Casa/.test(x.s.name)));
});

test("실시간 값이 있으면 저장해 둔 값보다 먼저 쓴다", () => {
  const { e } = setup();
  const live = {
    ...e,
    liveMarket: { categories: [{ kind: kinds[0], level: "한산한" }] } as never,
  };
  assert.equal(crowding(live, kinds[0]).value, 0);
  assert.ok(crowding(e, kinds[0]).value > 0.5);
});
