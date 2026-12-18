import restaurants from "../../data/restaurants.json";
import { signalsAt, VENUE } from "./seoul";
import {
  amount,
  areas,
  kinds,
  proposal,
  type Shop,
  type EventData,
  type Space,
} from "./market";

export function shopId() {
  return crypto.randomUUID();
}
export function newShopCode() {
  return String(
    100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000),
  );
}
export function seed(id: string): Space {
  const signals = signalsAt(1260);
  const shops: Shop[] = [2, 0, 1, 3, 8, 4, 5, 6, 7, 9].map((idx, i) => {
    const info = restaurants[idx];
    return {
      id: shopId(),
      info,
      name: info.name,
      kind: kinds[
        info.category === "카페"
          ? 2
          : ["한식", "고깃집"].includes(info.category)
            ? 0
            : 1
      ],
      area: areas[0],
      distance: info.distance,
      max: [15, 10, 10, 12, 10, 8, 8, 10, 12, 14][i],
      from: 0,
      until: 1440,
      code: newShopCode(),
    };
  });
  const e: EventData = {
    id: shopId(),
    name: "성수 야간 해커톤",
    date: "2026-12-18",
    venue: VENUE.name,
    address: "서울 성동구 뚝섬로13길 38",
    area: areas[0],
    lat: VENUE.lat,
    lng: VENUE.lng,
    payer: "니즈랩 행사 운영팀",
    due: "2026-12-23",
    budget: 1800000,
    price: 30000,
    start: 1080,
    end: 1440,
    now: 1260,
    auto: false,
    sample: 24,
    deals: [],
    uses: [],
    logs: [],
  };
  const nowMs = Date.now();
  const minAgo = (m: number) => nowMs - m * 60_000;
  // 매장별로 다녀간 사람이 쓴 금액 (시연용 예시)
  const used = [
    [11000, 13000, 9500, 12000, 11000, 14500, 10000, 13000, 9500, 12000, 11000],
    [19000, 21000, 17500, 20000, 18000, 21500, 16500],
    [18000, 20000, 16000, 19500, 17000, 6500],
    [],
    [],
  ];
  let ticket = 0;
  used.forEach((sums, i) => {
    const s = shops[i],
      n = sums.length,
      t = {
        from: [1080, 1140, 1080, 1260, 1260][i],
        until: [1320, 1380, 1440, 1440, 1440][i],
        count: [15, 10, 10, 12, 6][i],
      };
    const status = i === 3 ? "invited" : i === 4 ? "applied" : "accepted";
    e.deals.push({
      ...t,
      id: s.id,
      status,
      messages: [
        status === "applied"
          ? { by: "shop", text: "오늘 9시부터 6명까지 참여할게요." }
          : { by: "ai", text: proposal(e, t, s) },
      ],
    });
    sums.forEach((sum, k) =>
      e.uses.push({
        ticket: ++ticket,
        shop: s.id,
        time: t.from + Math.floor(((1258 - t.from) * (k + 1)) / n) - i * 4,
        amount: sum,
      }),
    );
  });
  // 21시에 문을 닫은 매장. 일부 참가자는 여기에 먼저 들렀다
  const earlier: [number, number, [number, number, number][]][] = [
    [5, 8, [[24, 1102, 9000], [8, 1118, 9500], [10, 1140, 9000], [15, 1165, 8500], [17, 1190, 8500]]],
    [8, 10, [[20, 1098, 8000], [9, 1126, 8000], [16, 1150, 8500], [22, 1160, 7500], [24, 1174, 7500], [18, 1185, 7000]]],
  ];
  for (const [i, count, visits] of earlier) {
    const s = shops[i],
      t = { from: 1080, until: 1260, count };
    e.deals.push({
      ...t,
      id: s.id,
      status: "accepted",
      messages: [{ by: "ai", text: proposal(e, t, s) }],
    });
    for (const [ticket, time, amount] of visits)
      e.uses.push({ ticket, shop: s.id, time, amount });
  }
  e.uses.sort((a, b) => a.time - b.time);
  e.logs = [
    { time: 1260, at: minAgo(1), text: "키키에서 6명 제휴 신청" },
    { time: 1258, at: minAgo(3), text: "백옥 성수 식권 사용 · " + amount(11000) },
    { time: 1254, at: minAgo(7), text: "꿉당 성수 식권 사용 · " + amount(16500) },
    { time: 1250, at: minAgo(11), text: "뼈탄집 성수역점 식권 사용 · " + amount(6500) },
    { time: 1240, at: minAgo(20), text: "육전국밥 성수역점에 12명 제휴 제안" },
  ];
  return { id, version: 1, shops, signals, events: [e] };
}
