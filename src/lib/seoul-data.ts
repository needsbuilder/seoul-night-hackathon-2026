import fridaySnapshotsRaw from "../../data/friday-snapshots.json";
import { SEED_META } from "./seed-state";
import type { LastTrainInfo, LiveAreaSnapshot, SeoulLivePayload } from "./types";

const CACHE_TTL_MS = 5 * 60 * 1000; // 5분 서버 캐시 (기획안 6-1 준수)

interface CachedLive {
  expiresAt: number;
  fetchedAt: string;
  seongsu: LiveAreaSnapshot | null;
  ttukseom: LiveAreaSnapshot | null;
  lastTrains: LastTrainInfo[];
}

const globalCache = globalThis as unknown as { __seoulLiveCache?: CachedLive };

function compactCityData(raw: Record<string, unknown>): LiveAreaSnapshot | null {
  const cd = raw?.CITYDATA as Record<string, unknown> | undefined;
  if (!cd) return null;
  const pArr = cd.LIVE_PPLTN_STTS as Array<Record<string, unknown>> | Record<string, unknown> | undefined;
  const p = Array.isArray(pArr) ? pArr[0] : pArr;
  const c = (cd.LIVE_CMRCL_STTS || {}) as Record<string, unknown>;
  const wArr = cd.WEATHER_STTS as Array<Record<string, unknown>> | Record<string, unknown> | undefined;
  const w = Array.isArray(wArr) ? wArr[0] : wArr;
  const bikes = Array.isArray(cd.SBIKE_STTS) ? (cd.SBIKE_STTS as Array<Record<string, unknown>>) : [];
  const events = Array.isArray(cd.EVENT_STTS) ? (cd.EVENT_STTS as Array<Record<string, unknown>>) : [];

  return {
    areaName: String(cd.AREA_NM || ""),
    areaCode: String(cd.AREA_CD || ""),
    population: p
      ? {
          time: String(p.PPLTN_TIME || ""),
          congestLevel: String(p.AREA_CONGEST_LVL || ""),
          congestMsg: String(p.AREA_CONGEST_MSG || ""),
          min: Number(p.AREA_PPLTN_MIN || 0),
          max: Number(p.AREA_PPLTN_MAX || 0),
          rate20s: Number(p.PPLTN_RATE_20 || 0),
          rate30s: Number(p.PPLTN_RATE_30 || 0),
          forecast: Array.isArray(p.FCST_PPLTN)
            ? (p.FCST_PPLTN as Array<Record<string, unknown>>).slice(0, 12).map((f) => ({
                time: String(f.FCST_TIME || ""),
                level: String(f.FCST_CONGEST_LVL || ""),
                min: Number(f.FCST_PPLTN_MIN || 0),
                max: Number(f.FCST_PPLTN_MAX || 0),
              }))
            : [],
        }
      : null,
    commercial: {
      time: c.CMRCL_TIME ? String(c.CMRCL_TIME) : null,
      level: c.AREA_CMRCL_LVL ? String(c.AREA_CMRCL_LVL) : null,
      paymentCount: Number(c.AREA_SH_PAYMENT_CNT || 0),
      paymentMin: Number(c.AREA_SH_PAYMENT_AMT_MIN || 0),
      paymentMax: Number(c.AREA_SH_PAYMENT_AMT_MAX || 0),
      categories: Array.isArray(c.CMRCL_RSB)
        ? (c.CMRCL_RSB as Array<Record<string, unknown>>).map((r) => ({
            large: String(r.RSB_LRG_CTGR || ""),
            mid: String(r.RSB_MID_CTGR || ""),
            level: String(r.RSB_PAYMENT_LVL || ""),
            paymentCount: Number(r.RSB_SH_PAYMENT_CNT || 0),
            merchantCount: Number(r.RSB_MCT_CNT || 0),
          }))
        : [],
    },
    weather: w
      ? {
          time: String(w.WEATHER_TIME || ""),
          temp: Number(w.TEMP || 0),
          sensibleTemp: Number(w.SENSIBLE_TEMP || 0),
          precipitation: String(w.PRECIPITATION || "-"),
          precptType: String(w.PRECPT_TYPE || "없음"),
          message: String(w.PCP_MSG || ""),
        }
      : null,
    bikes: bikes.slice(0, 8).map((b) => ({
      name: String(b.SBIKE_SPOT_NM || ""),
      id: String(b.SBIKE_SPOT_ID || ""),
      available: Number(b.SBIKE_PARKING_CNT || 0),
      lat: Number(b.SBIKE_Y || 0),
      lng: Number(b.SBIKE_X || 0),
    })),
    events: events.slice(0, 5).map((e) => ({
      name: String(e.EVENT_NM || ""),
      period: String(e.EVENT_PERIOD || ""),
      place: String(e.EVENT_PLACE || ""),
    })),
  };
}

function nowKstString(): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date());
}

export async function getSeoulLiveData(options?: {
  mode?: "live" | "replay";
  replayIndex?: number;
  forceRefresh?: boolean;
}): Promise<SeoulLivePayload> {
  const bundled = fridaySnapshotsRaw as unknown as {
    lastTrains: LastTrainInfo[];
    snapshots: Array<{
      capturedAt: string;
      seongsu: LiveAreaSnapshot | null;
      ttukseom: LiveAreaSnapshot | null;
    }>;
  };

  const replayFrames = (bundled.snapshots || []).map((s, idx) => ({
    index: idx,
    capturedAt: s.capturedAt,
    seongsu: s.seongsu,
    ttukseom: s.ttukseom,
  }));

  if (options?.mode === "replay" && replayFrames.length > 0) {
    const idx = Math.min(
      Math.max(0, options.replayIndex ?? replayFrames.length - 1),
      replayFrames.length - 1
    );
    const frame = replayFrames[idx];
    return {
      mode: "replay",
      fetchedAt: frame.capturedAt,
      cacheTtlSec: 300,
      seongsu: frame.seongsu,
      ttukseom: frame.ttukseom,
      lastTrains: bundled.lastTrains || [],
      replayFrames,
      dataSources: SEED_META.dataSources,
    };
  }

  // Live mode with 5-min server cache
  const now = Date.now();
  if (!options?.forceRefresh && globalCache.__seoulLiveCache && globalCache.__seoulLiveCache.expiresAt > now) {
    const c = globalCache.__seoulLiveCache;
    return {
      mode: "live",
      fetchedAt: c.fetchedAt,
      cacheTtlSec: Math.max(0, Math.round((c.expiresAt - now) / 1000)),
      seongsu: c.seongsu,
      ttukseom: c.ttukseom,
      lastTrains: c.lastTrains,
      replayFrames,
      dataSources: SEED_META.dataSources,
    };
  }

  const apiKey = process.env.SEOUL_OPENAPI_KEY;
  if (apiKey) {
    try {
      const [sRes, tRes] = await Promise.all([
        fetch(
          `http://openapi.seoul.go.kr:8088/${apiKey}/json/citydata/1/5/${encodeURIComponent("성수카페거리")}`,
          { signal: AbortSignal.timeout(9000), cache: "no-store" }
        ),
        fetch(
          `http://openapi.seoul.go.kr:8088/${apiKey}/json/citydata/1/5/${encodeURIComponent("뚝섬역")}`,
          { signal: AbortSignal.timeout(9000), cache: "no-store" }
        ),
      ]);
      if (sRes.ok && tRes.ok) {
        const [sJson, tJson] = await Promise.all([sRes.json(), tRes.json()]);
        const seongsu = compactCityData(sJson);
        const ttukseom = compactCityData(tJson);
        const fetchedAt = nowKstString();
        globalCache.__seoulLiveCache = {
          expiresAt: now + CACHE_TTL_MS,
          fetchedAt,
          seongsu,
          ttukseom,
          lastTrains: bundled.lastTrains || [],
        };
        return {
          mode: "live",
          fetchedAt,
          cacheTtlSec: 300,
          seongsu,
          ttukseom,
          lastTrains: bundled.lastTrains || [],
          replayFrames,
          dataSources: SEED_META.dataSources,
        };
      }
    } catch (err) {
      console.warn("Live Seoul OpenAPI fallback to latest snapshot:", err);
    }
  }

  const latest = replayFrames[replayFrames.length - 1];
  return {
    mode: "live",
    fetchedAt: latest?.capturedAt || nowKstString(),
    cacheTtlSec: 300,
    seongsu: latest?.seongsu || null,
    ttukseom: latest?.ttukseom || null,
    lastTrains: bundled.lastTrains || [],
    replayFrames,
    dataSources: SEED_META.dataSources,
  };
}

export function formatLastTrainCountdown(lastTimeHHMMSS: string, referenceHHMM?: string): {
  formattedLastTime: string;
  remainingText: string;
  isTight: boolean;
} {
  const hh = parseInt(lastTimeHHMMSS.slice(0, 2), 10);
  const mm = parseInt(lastTimeHHMMSS.slice(2, 4), 10);
  const lastTotalMin = hh * 60 + mm;

  let curTotalMin: number;
  if (referenceHHMM && /^\d{2}:\d{2}$/.test(referenceHHMM)) {
    const [ch, cm] = referenceHHMM.split(":").map(Number);
    curTotalMin = (ch < 5 ? ch + 24 : ch) * 60 + cm;
  } else {
    const kst = new Date(Date.now() + 9 * 60 * 60 * 1000);
    const ch = kst.getUTCHours();
    const cm = kst.getUTCMinutes();
    curTotalMin = (ch < 5 ? ch + 24 : ch) * 60 + cm;
  }

  const diff = lastTotalMin - curTotalMin;
  const formattedLastTime = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  if (diff <= 0) {
    return { formattedLastTime, remainingText: "막차 마감 (따릉이·심야버스 안내)", isTight: true };
  }
  const remH = Math.floor(diff / 60);
  const remM = diff % 60;
  const remainingText = remH > 0 ? `${remH}시간 ${remM}분 남음` : `${remM}분 남음`;
  return { formattedLastTime, remainingText, isTight: diff <= 45 };
}
