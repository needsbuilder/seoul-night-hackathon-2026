import poisData from "../../data/seoul-pois.json";
import {
  VENUE,
  formatLevel,
  type LiveMarketSnapshot,
} from "./seoul";
import { kinds, type Shop } from "./market";

type Poi = (typeof poisData)[number];

function metersBetween(lat1: number, lng1: number, lat2: number, lng2: number) {
  const dy = (lat1 - lat2) * 111000;
  const dx = (lng1 - lng2) * 88000;
  return Math.round(Math.hypot(dx, dy));
}

export function nearestPoi(lat: number, lng: number): Poi {
  const commercial = poisData.filter((p) => p.hasCommercial);
  const pool = commercial.length ? commercial : poisData;
  let best = pool[0];
  let bestDist = Infinity;
  for (const p of pool) {
    const d = metersBetween(lat, lng, p.lat, p.lng);
    if (d < bestDist) {
      bestDist = d;
      best = p;
    }
  }
  return best;
}

function mapKakaoCategory(catName: string): {
  kind: string;
  category: string;
  lateHours: boolean;
} {
  const parts = catName.split(">").map((x) => x.trim());
  const sub = parts[1] || parts[0] || "음식점";
  const leaf = parts[parts.length - 1] || sub;
  if (/고기|구이|삼겹|갈비|곱창/.test(catName)) {
    return { kind: kinds[0], category: "고깃집", lateHours: true };
  }
  if (/한식|국밥|찌개|분식|국수|해장국|백반/.test(catName)) {
    return { kind: kinds[0], category: "한식", lateHours: /해장|국밥/.test(catName) };
  }
  if (/술집|호프|이자카야|주점|포차|바\(BAR\)|치킨/.test(catName)) {
    return { kind: kinds[3], category: "이자카야", lateHours: true };
  }
  if (/일식|라멘|돈까스|초밥|스시/.test(catName)) {
    return {
      kind: kinds[1],
      category: /라멘/.test(catName) ? "일식(라멘)" : "일식",
      lateHours: false,
    };
  }
  if (/양식|이탈리안|피자|파스타|스테이크|멕시칸|브런치/.test(catName)) {
    return { kind: kinds[1], category: "양식", lateHours: false };
  }
  if (/중식|중국|마라|훠궈/.test(catName)) {
    return { kind: kinds[1], category: "중식", lateHours: false };
  }
  if (/카페|커피|제과|베이커리|간식|패스트푸드|버거/.test(catName)) {
    return { kind: kinds[2], category: leaf.slice(0, 10), lateHours: false };
  }
  return { kind: kinds[0], category: leaf.slice(0, 10), lateHours: false };
}

export async function fetchLivePoi(
  poi: Poi,
): Promise<LiveMarketSnapshot | undefined> {
  const key = process.env.SEOUL_OPENAPI_KEY?.trim();
  if (!key) return;
  try {
    const url = `http://openapi.seoul.go.kr:8088/${key}/json/citydata/1/5/${encodeURIComponent(poi.name)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
    if (!res.ok) return;
    const raw = await res.json();
    const cd = raw?.CITYDATA;
    if (!cd) return;

    const p = Array.isArray(cd.LIVE_PPLTN_STTS)
      ? cd.LIVE_PPLTN_STTS[0]
      : cd.LIVE_PPLTN_STTS;
    const c = cd.LIVE_CMRCL_STTS || {};
    const w = Array.isArray(cd.WEATHER_STTS)
      ? cd.WEATHER_STTS[0]
      : cd.WEATHER_STTS;

    const categories: { kind: string; level: string }[] = (c.CMRCL_RSB || [])
      .filter((r: { RSB_LRG_CTGR?: string }) => r.RSB_LRG_CTGR === "음식·음료")
      .map((r: { RSB_MID_CTGR: string; RSB_PAYMENT_LVL: string }) => ({
        kind: r.RSB_MID_CTGR,
        level: r.RSB_PAYMENT_LVL,
      }));

    const fc = Array.isArray(p?.FCST_PPLTN) ? p.FCST_PPLTN[1] || p.FCST_PPLTN[0] : null;
    const weatherText = w
      ? `${Number(w.TEMP || 0)}°C · ${w.PRECPT_TYPE === "없음" ? "맑음" : w.PRECPT_TYPE || "맑음"}`
      : "";

    return {
      poiCode: cd.AREA_CD || poi.code,
      poiName: cd.AREA_NM || poi.name,
      capturedAt: (p?.PPLTN_TIME || "").slice(11, 16) + " 실시간",
      popMin: Number(p?.AREA_PPLTN_MIN || 0),
      popMax: Number(p?.AREA_PPLTN_MAX || 0),
      congestLevel: p?.AREA_CONGEST_LVL || "보통",
      rate2030: Math.round(
        Number(p?.PPLTN_RATE_20 || 0) + Number(p?.PPLTN_RATE_30 || 0),
      ),
      weatherText,
      nextForecast: fc
        ? {
            time: String(fc.FCST_TIME || "").slice(11, 16),
            min: Number(fc.FCST_PPLTN_MIN || 0),
            max: Number(fc.FCST_PPLTN_MAX || 0),
            level: String(fc.FCST_CONGEST_LVL || "여유"),
          }
        : undefined,
      categories,
    };
  } catch {
    return;
  }
}

export type ResolvedVenue = {
  venue: string;
  address?: string;
  lat: number;
  lng: number;
  area: string;
  useCuratedSeongsu: boolean;
  liveMarket?: LiveMarketSnapshot;
  shops: Omit<Shop, "id" | "code">[];
};

export async function resolveVenue(
  query: string,
): Promise<ResolvedVenue | null> {
  const clean = query.trim();
  // Fast deterministic path for default Seongsu venue or offline test environments
  if (
    !clean ||
    /상상플래닛/.test(clean) ||
    !process.env.KAKAO_REST_API_KEY
  ) {
    return null;
  }

  const kakaoKey = process.env.KAKAO_REST_API_KEY.trim();
  try {
    const qUrl =
      "https://dapi.kakao.com/v2/local/search/keyword.json?size=8&query=" +
      encodeURIComponent(clean);
    const r1 = await fetch(qUrl, {
      headers: { Authorization: "KakaoAK " + kakaoKey },
      signal: AbortSignal.timeout(4000),
    });
    if (!r1.ok) return null;
    const d1 = await r1.json();
    const docs: {
      place_name: string;
      address_name: string;
      road_address_name: string;
      x: string;
      y: string;
    }[] = d1.documents || [];
    const hit =
      docs.find((x) => (x.address_name || "").startsWith("서울")) ||
      docs.find((x) => {
        const la = Number(x.y);
        const ln = Number(x.x);
        return la > 37.41 && la < 37.71 && ln > 126.76 && ln < 127.19;
      });
    if (!hit) return null;

    const lat = Number(hit.y);
    const lng = Number(hit.x);
    const poi = nearestPoi(lat, lng);

    // If within 350m of KT&G Sangsang Planet, reuse the curated 10 Seongsu shops!
    if (metersBetween(lat, lng, VENUE.lat, VENUE.lng) <= 350) {
      return {
        venue: hit.place_name || clean,
        address: hit.road_address_name || hit.address_name,
        lat,
        lng,
        area: "성수카페거리",
        useCuratedSeongsu: true,
        shops: [],
      };
    }

    // Fetch real nearby restaurants + live Seoul citydata in parallel!
    const [fdRes, liveMarket] = await Promise.all([
      fetch(
        `https://dapi.kakao.com/v2/local/search/category.json?category_group_code=FD6&x=${lng}&y=${lat}&radius=700&sort=distance&size=15`,
        {
          headers: { Authorization: "KakaoAK " + kakaoKey },
          signal: AbortSignal.timeout(4000),
        },
      )
        .then((r) => (r.ok ? r.json() : { documents: [] }))
        .catch(() => ({ documents: [] })),
      fetchLivePoi(poi),
    ]);

    const rawShops: {
      place_name: string;
      category_name: string;
      distance: string;
      road_address_name: string;
      address_name: string;
      x: string;
      y: string;
      place_url: string;
    }[] = fdRes.documents || [];

    // Prefer sit-down dining over tiny snack stands when enough restaurants exist
    const sitDown = rawShops.filter(
      (x) => !/간식|아이스크림|도넛|떡|베이커리|제과/.test(x.category_name),
    );
    const chosen = (sitDown.length >= 6 ? sitDown : rawShops).slice(0, 10);
    const capacities = [12, 10, 14, 8, 12, 10, 15, 8, 10, 12];

    const shops: Omit<Shop, "id" | "code">[] = chosen.map((item, idx) => {
      const mapped = mapKakaoCategory(item.category_name || "");
      const dist = Math.max(20, Number(item.distance) || 100);
      const leafMenu =
        item.category_name
          ?.split(">")
          .slice(1)
          .map((x) => x.trim())
          .join(" · ") || mapped.category;
      const closeLabel = mapped.lateHours ? "익일 01:00" : "23:30";
      return {
        name: item.place_name,
        area: poi.name,
        kind: mapped.kind,
        distance: dist,
        max: capacities[idx % capacities.length],
        from: 660,
        until: mapped.lateHours ? 1500 : 1410,
        info: {
          category: mapped.category,
          name: item.place_name,
          distance: dist,
          fri: `11:00~${closeLabel}`,
          sat: `11:00~${closeLabel}`,
          menu: leafMenu,
          note: "카카오맵 실시간 조회 매장 (영업시간·수용인원은 시연 기준)",
          address: item.road_address_name || item.address_name || poi.name,
          lat: Number(item.y),
          lng: Number(item.x),
          place: item.place_url || "",
        },
      };
    });

    return {
      venue: hit.place_name || clean,
      address: hit.road_address_name || hit.address_name,
      lat,
      lng,
      area: poi.name,
      useCuratedSeongsu: false,
      liveMarket: liveMarket
        ? {
            ...liveMarket,
            categories: liveMarket.categories.map((c) => ({
              kind: c.kind,
              level: c.level,
            })),
          }
        : undefined,
      shops,
    };
  } catch {
    return null;
  }
}

export { formatLevel };
