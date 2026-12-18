import {
  areas,
  clock,
  dealFor,
  issued,
  kinds,
  shopsFor,
  type EventData,
  type Shop,
  type Space,
} from "./market";
import { plan } from "./planner";
import { basis, openShops, type Share } from "./spread";

const types = [
  { name: "카페", color: "#b5368a", match: /카페|커피/ },
  { name: "주점", color: "#6045e5", match: /이자카야|주점/ },
  { name: "양식", color: "#0b8a69", match: /양식/ },
  { name: "라멘", color: "#1f6fd6", match: /라멘/ },
  { name: "한식·고깃집", color: "#d9620f", match: /한식|고깃집/ },
  { name: "일식", color: "#0e7c93", match: /일식/ },
  { name: "중식", color: "#c03a6b", match: /중식/ },
  { name: "그 외", color: "#5f677b", match: /./ },
];
export const typeOf = (s: Shop) => {
  // 직접 등록한 매장은 "일식/중식/양식"처럼 묶인 업종만 있다.
  const label =
    s.info?.category || (s.kind === kinds[0] ? s.kind : "그 외");
  return types.find((t) => t.match.test(label))!;
};
const places: Record<string, string> = {
  [areas[0]]: "성수동",
  [areas[1]]: "뚝섬",
};

function reason(rows: Share[], all: Share[], e: EventData) {
  const by = basis(e);
  const crowds = all.map((x) => x.crowd);
  const lo = Math.min(...crowds),
    hi = Math.max(...crowds),
    compared = by !== "none" && hi > lo;
  const last = Math.max(...rows.map((x) => x.until));
  if (rows.every((x) => x.latePct < 1)) return "밤에는 매출이 거의 없어요.";
  if (compared && rows.every((x) => x.crowd === lo))
    return by === "live" ? "지금 가장 한산해요." : "저녁에 가장 한산했어요.";
  if (compared && rows.every((x) => x.crowd === hi))
    return (
      (by === "live" ? "지금 가장 " : "저녁에 가장 ") +
      (rows.length > 1
        ? "붐벼서 여러 곳에 나눴어요."
        : by === "live"
          ? "붐벼요."
          : "붐볐어요.")
    );
  // 행사 시간의 3분의 1 이상을 못 채울 때만 일찍 닫는 곳으로 적는다.
  if ((e.end - last) * 3 >= e.end - e.start)
    return "늦어도 " + clock(last) + "에는 닫아 조금만 보내요.";
  return rows.every((x) => x.latePct < x.seoulLatePct)
    ? "밤 매출 비중이 서울 평균보다 낮아요."
    : "밤 매출 비중이 서울 평균만큼 돼요.";
}

/** 매장 찾기 화면에 쓰는 값. 인원은 실제로 보낼 제안과 같은 계산에서 나온다. */
export function finder(space: Space, e: EventData) {
  const planned = plan(space, e);
  const counts = new Map(planned.map((c) => [c.s.id, c.count]));
  const open = openShops(space, e).map((x) => {
    const d = dealFor(e, x.s.id);
    return {
      ...x,
      type: typeOf(x.s),
      count: d
        ? d.status === "declined"
          ? 0
          : d.count
        : (counts.get(x.s.id) ?? 0),
    };
  });
  const used = open.filter((x) => x.count);
  const people = issued(e),
    placed = used.reduce((n, x) => n + x.count, 0),
    by = basis(e);
  const area = e.area || areas[0];
  const place = places[area] ?? area.replace(/\(.*\)/, "").trim();
  const early = open.filter((x) => x.until < e.end);
  const groups = types.flatMap((type) => {
    const rows = used
      .filter((x) => x.type === type)
      .sort((a, b) => b.count - a.count);
    if (!rows.length) return [];
    const [{ latePct, seoulLatePct }] = rows;
    return [
      {
        ...type,
        rows,
        count: rows.reduce((n, x) => n + x.count, 0),
        reason: reason(rows, open, e),
        sales: rows.every(
          (x) => x.latePct === latePct && x.seoulLatePct === seoulLatePct,
        )
          ? `21~24시 매출 ${latePct}%, 서울 평균 ${seoulLatePct}%`
          : "",
      },
    ];
  });
  return {
    open,
    used,
    groups,
    people,
    placed,
    early,
    pending: planned.length,
    title: [
      (by === "friday" ? "금요일 저녁 " : by === "live" ? "지금 " : "") + place,
      "어디가 한산한지 분석했어요",
    ],
    summary: used.length
      ? `${people}명${placed < people ? ` 중 ${placed}명` : ""}이 덜 붐비게 먹을 ${used.length}곳을 골랐어요`
      : "행사 시간에 식사할 수 있는 매장을 찾지 못했어요",
    steps: [
      `주변 매장 ${shopsFor(space, e).length}곳을 불러왔어요`,
      by === "friday"
        ? "금요일 저녁에 덜 붐빈 업종을 보고 있어요"
        : by === "live"
          ? "지금 덜 붐비는 업종을 보고 있어요"
          : "행사 시간에 여는 매장을 보고 있어요",
      "밤 9시 이후 매출이 비는 업종을 찾고 있어요",
      early.length
        ? `행사보다 일찍 닫는 ${early.length}곳은 인원을 줄이고 있어요`
        : "매장마다 받을 수 있는 인원을 보고 있어요",
      `${people}명을 여유 있는 곳부터 나누고 있어요`,
    ],
  };
}
export type Found = ReturnType<typeof finder>;
