import fridayData from "../../data/friday-snapshots.json";
import salesData from "../../data/seoul-sales.json";

export const VENUE = {
  name: "KT&G 상상플래닛",
  lat: 37.54148,
  lng: 127.05806,
} as const;

export const STATION = {
  name: "성수역 2호선",
  lat: 37.54458,
  lng: 127.05597,
} as const;

export type NightSales = {
  district: string;
  label: string;
  eveningPct: number;
  latePct: number;
  midnightPct: number;
  after21Pct: number;
};

export type LiveMarketSnapshot = {
  poiCode: string;
  poiName: string;
  capturedAt: string;
  popMin: number;
  popMax: number;
  congestLevel: string;
  rate2030: number;
  weatherText: string;
  nextForecast?: { time: string; min: number; max: number; level: string };
  categories: { kind: string; level: string }[];
};

export type DistrictOverview = {
  areaLabel: string;
  salesDistrictLabel: string;
  snapTime: string;
  isForecast: boolean;
  popMin: number;
  popMax: number;
  congestLevel: string;
  rate2030: number;
  dropFromPeakPct?: number;
  weatherText: string;
  nextForecast?: { time: string; min: number; max: number; level: string };
  allLatePct: number;
  foodEveningPct: number;
  foodLatePct: number;
  categoryBars: {
    kind: string;
    liveLevel: string;
    eveningPct: number;
    latePct: number;
    salesLabel: string;
  }[];
};

type SalesRow = {
  eveningPct: number;
  latePct: number;
  midnightPct: number;
  after21Pct: number;
};

type DistrictEntry = {
  code: string;
  all: SalesRow;
  food: SalesRow;
  categories: Record<string, SalesRow>;
};

const allDistricts = salesData.districts as Record<string, DistrictEntry>;
const poiMap = salesData.poiToDistrict as Record<string, string>;

function resolveSalesDistrict(area: string): { key: string; data: DistrictEntry } {
  const mapped = poiMap[area];
  if (mapped && allDistricts[mapped]) return { key: mapped, data: allDistricts[mapped] };
  if (allDistricts[area]) return { key: area, data: allDistricts[area] };
  return { key: "서울시 전체", data: allDistricts["서울시 전체"] };
}

function parseCapturedMinutes(capturedAt: string) {
  const m = capturedAt.match(/(\d{2}):(\d{2})/);
  if (!m) return 1240;
  return Number(m[1]) * 60 + Number(m[2]);
}

function parseForecastMinutes(timeStr: string) {
  const m = timeStr.match(/(\d{4}-\d{2}-\d{2})\s+(\d{2}):(\d{2})/);
  if (!m) return 1260;
  const dayOffset = m[1] === "2026-12-19" ? 1440 : 0;
  return dayOffset + Number(m[2]) * 60 + Number(m[3]);
}

export function formatLevel(level?: string) {
  if (!level) return "한산";
  return (
    {
      한산한: "한산",
      보통: "보통",
      바쁜: "바쁨",
      분주한: "분주",
    }[level] || level
  );
}

export const seoulMeta = {
  citydata: {
    id: "OA-21285",
    name: "서울시 실시간 도시데이터",
    collectedFrom: fridayData.meta.collectedFrom,
    lastUpdated: fridayData.meta.lastUpdated,
    count: fridayData.snapshots.length,
    url: "https://data.seoul.go.kr/dataList/OA-21285/A/1/datasetView.do",
  },
  sales: {
    id: salesData.meta.datasetId,
    name: salesData.meta.name,
    quarter: salesData.meta.quarter,
    collectedAt: salesData.meta.collectedAt,
    districtCount: salesData.meta.districtCount,
    url: "https://data.seoul.go.kr/dataList/OA-15572/S/1/datasetView.do",
  },
};

export function snapshotAt(nowMinutes: number) {
  const snaps = fridayData.snapshots;
  let best = snaps[0];
  let bestDiff = Infinity;
  for (const s of snaps) {
    const diff = Math.abs(parseCapturedMinutes(s.capturedAt) - nowMinutes);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = s;
    }
  }
  return best;
}

const fallbackSnap =
  fridayData.snapshots.findLast(
    (s) =>
      s.seongsu?.commercial?.categories?.filter((c) => c.large === "음식·음료")
        .length >= 4 &&
      s.ttukseom?.commercial?.categories?.filter((c) => c.large === "음식·음료")
        .length >= 3,
  ) || fridayData.snapshots[fridayData.snapshots.length - 1];

export function signalsAt(nowMinutes: number) {
  const snap = snapshotAt(nowMinutes);
  const out: { area: string; kind: string; level: string; time: string }[] = [];
  for (const [key, fallbackArea] of [
    ["seongsu", fallbackSnap.seongsu],
    ["ttukseom", fallbackSnap.ttukseom],
  ] as const) {
    const area = snap[key];
    const seen = new Set<string>();
    for (const c of area.commercial.categories) {
      if (c.large !== "음식·음료") continue;
      seen.add(c.mid);
      out.push({
        area: area.areaName,
        kind: c.mid,
        level: c.level,
        time: area.commercial.time,
      });
    }
    for (const fc of fallbackArea.commercial.categories) {
      if (fc.large !== "음식·음료" || seen.has(fc.mid)) continue;
      out.push({
        area: area.areaName,
        kind: fc.mid,
        level: nowMinutes >= 1350 ? "한산한" : fc.level,
        time: area.commercial.time,
      });
    }
  }
  return out;
}

export function nightSalesFor(
  area: string,
  kind: string,
  category?: string,
): NightSales {
  const { key: districtKey, data: dist } = resolveSalesDistrict(area);
  const seoulFallback = allDistricts["서울시 전체"];

  let targetSvc = "한식음식점";
  let label = "한식";
  if (category?.includes("라멘") || category?.includes("일식")) {
    targetSvc = "일식음식점";
    label = "일식";
  } else if (category === "양식") {
    targetSvc = "양식음식점";
    label = "양식";
  } else if (category === "이자카야") {
    targetSvc = "호프-간이주점";
    label = "주점";
  } else if (kind === "제과/커피/패스트푸드") {
    targetSvc = "커피-음료";
    label = "카페·제과";
  } else if (kind === "일식/중식/양식") {
    targetSvc = "양식음식점";
    label = "일식·양식";
  } else if (kind === "기타요식") {
    targetSvc = "호프-간이주점";
    label = "주점·기타";
  }

  if (dist.categories[targetSvc]) {
    return { district: districtKey, label, ...dist.categories[targetSvc] };
  }
  if (
    districtKey === "성수동카페거리" &&
    allDistricts["성수역"]?.categories[targetSvc]
  ) {
    return {
      district: "성수역",
      label,
      ...allDistricts["성수역"].categories[targetSvc],
    };
  }
  if (seoulFallback.categories[targetSvc]) {
    return {
      district: districtKey,
      label,
      ...seoulFallback.categories[targetSvc],
    };
  }
  return { district: districtKey, label: "요식업", ...dist.food };
}

export function districtOverview(
  nowMinutes: number,
  area = "성수카페거리",
  liveMarket?: LiveMarketSnapshot,
): DistrictOverview {
  const { key: salesDistrictKey, data: dist } = resolveSalesDistrict(area);
  const seoulCats = allDistricts["서울시 전체"].categories;
  const cats = dist.categories;
  const korean = cats["한식음식점"] || seoulCats["한식음식점"];
  const japanese =
    cats["일식음식점"] ||
    (salesDistrictKey === "성수동카페거리"
      ? allDistricts["성수역"]?.categories["일식음식점"]
      : undefined) ||
    cats["양식음식점"] ||
    seoulCats["일식음식점"];
  const pub = cats["호프-간이주점"] || seoulCats["호프-간이주점"];

  // Dynamic live citydata snapshot fetched for any Seoul POI
  if (liveMarket) {
    const findLive = (kind: string) =>
      formatLevel(liveMarket.categories.find((c) => c.kind === kind)?.level);
    return {
      areaLabel: liveMarket.poiName || area,
      salesDistrictLabel: salesDistrictKey,
      snapTime: liveMarket.capturedAt || "실시간",
      isForecast: false,
      popMin: liveMarket.popMin,
      popMax: liveMarket.popMax,
      congestLevel: liveMarket.congestLevel,
      rate2030: liveMarket.rate2030,
      weatherText: liveMarket.weatherText,
      nextForecast: liveMarket.nextForecast,
      allLatePct: dist.all.latePct,
      foodEveningPct: dist.food.eveningPct,
      foodLatePct: dist.food.latePct,
      categoryBars: [
        {
          kind: "한식·고깃집",
          liveLevel: findLive("한식"),
          eveningPct: korean.eveningPct,
          latePct: korean.latePct,
          salesLabel: `${salesDistrictKey} 한식`,
        },
        {
          kind: "일식·양식",
          liveLevel: findLive("일식/중식/양식"),
          eveningPct: japanese.eveningPct,
          latePct: japanese.latePct,
          salesLabel: `${salesDistrictKey} 일식·양식`,
        },
        {
          kind: "주점·이자카야",
          liveLevel: findLive("기타요식"),
          eveningPct: pub.eveningPct,
          latePct: pub.latePct,
          salesLabel: `${salesDistrictKey} 주점`,
        },
      ],
    };
  }

  // Time-indexed Friday-night snapshots for Seongsu / Ttukseom
  const isTtukseom = area === "뚝섬역";
  const snapKey = isTtukseom ? "ttukseom" : "seongsu";
  const areaLabel = isTtukseom ? "뚝섬역" : area || "성수카페거리";

  const snap = snapshotAt(nowMinutes);
  const loc = snap[snapKey];
  const peakPopMax = Math.max(
    ...fridayData.snapshots.map((s) => s[snapKey].population.max),
  );

  const latestCapturedMin = parseCapturedMinutes(
    fridayData.snapshots[fridayData.snapshots.length - 1].capturedAt,
  );
  let popMin = loc.population.min;
  let popMax = loc.population.max;
  let congestLevel = loc.population.congestLevel;
  let snapTime = snap.capturedAt.slice(11, 16) + " 실측";
  let isForecast = false;

  if (nowMinutes > latestCapturedMin + 25) {
    const latestSnap = fridayData.snapshots[fridayData.snapshots.length - 1];
    const fc = latestSnap[snapKey].population.forecast.find(
      (f) => Math.abs(parseForecastMinutes(f.time) - nowMinutes) <= 45,
    );
    if (fc) {
      popMin = fc.min;
      popMax = fc.max;
      congestLevel = fc.level;
      snapTime = fc.time.slice(11, 16) + " 예측";
      isForecast = true;
    }
  }

  const nextFc = loc.population.forecast.find(
    (f) => parseForecastMinutes(f.time) >= nowMinutes + 60,
  );
  const dropFromPeakPct = Math.round(((peakPopMax - popMax) / peakPopMax) * 100);
  const liveSignals = signalsAt(nowMinutes).filter(
    (x) => x.area === (isTtukseom ? "뚝섬역" : "성수카페거리"),
  );
  const findLevel = (kind: string) =>
    formatLevel(liveSignals.find((x) => x.kind === kind)?.level);

  const weatherText = loc.weather
    ? `${loc.weather.temp}°C · ${loc.weather.precptType === "없음" ? "맑음" : loc.weather.precptType}`
    : "";

  return {
    areaLabel,
    salesDistrictLabel: salesDistrictKey,
    snapTime,
    isForecast,
    popMin,
    popMax,
    congestLevel,
    rate2030: Math.round(loc.population.rate20s + loc.population.rate30s),
    dropFromPeakPct,
    weatherText,
    nextForecast: nextFc
      ? {
          time: nextFc.time.slice(11, 16),
          min: nextFc.min,
          max: nextFc.max,
          level: nextFc.level,
        }
      : undefined,
    allLatePct: dist.all.latePct,
    foodEveningPct: dist.food.eveningPct,
    foodLatePct: dist.food.latePct,
    categoryBars: [
      {
        kind: "한식·고깃집",
        liveLevel: findLevel("한식"),
        eveningPct: korean.eveningPct,
        latePct: korean.latePct,
        salesLabel: `${salesDistrictKey} 한식`,
      },
      {
        kind: "일식·양식",
        liveLevel: findLevel("일식/중식/양식"),
        eveningPct: japanese.eveningPct,
        latePct: japanese.latePct,
        salesLabel: `${salesDistrictKey} 일식·양식`,
      },
      {
        kind: "주점·이자카야",
        liveLevel: findLevel("기타요식"),
        eveningPct: pub.eveningPct,
        latePct: pub.latePct,
        salesLabel: `${salesDistrictKey} 주점`,
      },
    ],
  };
}
