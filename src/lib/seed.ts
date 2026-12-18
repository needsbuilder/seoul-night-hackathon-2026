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
      kind: kinds[["한식", "고깃집"].includes(info.category) ? 0 : 1],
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
    budget: 900000,
    price: 15000,
    start: 1080,
    end: 1440,
    now: 1260,
    auto: false,
    deals: [],
    uses: [],
    logs: [],
  };
  const nowMs = Date.now();
  const minAgo = (m: number) => nowMs - m * 60_000;
  const used = [11, 7, 6, 0, 0];
  used.forEach((n, i) => {
    const s = shops[i],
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
    for (let k = 0; k < n; k++)
      e.uses.push({
        ticket: e.uses.length + 1,
        shop: s.id,
        time: t.from + Math.floor(((1258 - t.from) * (k + 1)) / n) - i * 4,
      });
  });
  e.uses.sort((a, b) => a.time - b.time);
  e.logs = [
    { time: 1260, at: minAgo(1), text: "키키에서 6명 제휴 신청" },
    { time: 1258, at: minAgo(3), text: "백옥 성수 식권 사용 · " + amount(e.price) },
    { time: 1254, at: minAgo(7), text: "꿉당 성수 식권 사용 · " + amount(e.price) },
    { time: 1250, at: minAgo(11), text: "뼈탄집 성수역점 식권 사용 · " + amount(e.price) },
    { time: 1240, at: minAgo(20), text: "육전국밥 성수역점에 12명 제휴 제안" },
  ];
  return { id, version: 1, shops, signals, events: [e] };
}
