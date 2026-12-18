#!/usr/bin/env node
/**
 * Friday-night real-time Seoul Open Data snapshot collector.
 * Collects citydata (성수카페거리 POI068, 뚝섬역 POI025),
 * subway last train (02호선 성수/뚝섬), and nearby cultural events,
 * appending compact snapshots to data/friday-snapshots.json.
 *
 * Usage:
 *   node scripts/collect-friday-snapshots.mjs          # run once
 *   node scripts/collect-friday-snapshots.mjs --daemon # run every 15 min
 */
import fs from "fs";
import path from "path";

const ROOT = "/Users/ybg/projects/studio/seoul-night-hackathon-2026";
const ENV_PATH = path.join(ROOT, ".env");
const OUT_PATH = path.join(ROOT, "data", "friday-snapshots.json");

function loadEnv() {
  if (!fs.existsSync(ENV_PATH)) return {};
  const out = {};
  for (const line of fs.readFileSync(ENV_PATH, "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}

const env = loadEnv();
const API_KEY = process.env.SEOUL_OPENAPI_KEY || env.SEOUL_OPENAPI_KEY;
if (!API_KEY) {
  console.error("Missing SEOUL_OPENAPI_KEY");
  process.exit(1);
}

async function fetchJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

function compactCityData(raw) {
  const cd = raw?.CITYDATA;
  if (!cd) return null;
  const p = Array.isArray(cd.LIVE_PPLTN_STTS) ? cd.LIVE_PPLTN_STTS[0] : cd.LIVE_PPLTN_STTS;
  const c = cd.LIVE_CMRCL_STTS || {};
  const w = Array.isArray(cd.WEATHER_STTS) ? cd.WEATHER_STTS[0] : cd.WEATHER_STTS;
  const bikes = Array.isArray(cd.SBIKE_STTS) ? cd.SBIKE_STTS : [];
  const events = Array.isArray(cd.EVENT_STTS) ? cd.EVENT_STTS : [];

  return {
    areaName: cd.AREA_NM,
    areaCode: cd.AREA_CD,
    population: p
      ? {
          time: p.PPLTN_TIME,
          congestLevel: p.AREA_CONGEST_LVL,
          congestMsg: p.AREA_CONGEST_MSG,
          min: Number(p.AREA_PPLTN_MIN || 0),
          max: Number(p.AREA_PPLTN_MAX || 0),
          rate20s: Number(p.PPLTN_RATE_20 || 0),
          rate30s: Number(p.PPLTN_RATE_30 || 0),
          forecast: (p.FCST_PPLTN || []).slice(0, 12).map((f) => ({
            time: f.FCST_TIME,
            level: f.FCST_CONGEST_LVL,
            min: Number(f.FCST_PPLTN_MIN || 0),
            max: Number(f.FCST_PPLTN_MAX || 0),
          })),
        }
      : null,
    commercial: {
      time: c.CMRCL_TIME || null,
      level: c.AREA_CMRCL_LVL || null,
      paymentCount: Number(c.AREA_SH_PAYMENT_CNT || 0),
      paymentMin: Number(c.AREA_SH_PAYMENT_AMT_MIN || 0),
      paymentMax: Number(c.AREA_SH_PAYMENT_AMT_MAX || 0),
      categories: (c.CMRCL_RSB || []).map((r) => ({
        large: r.RSB_LRG_CTGR,
        mid: r.RSB_MID_CTGR,
        level: r.RSB_PAYMENT_LVL,
        paymentCount: Number(r.RSB_SH_PAYMENT_CNT || 0),
        merchantCount: Number(r.RSB_MCT_CNT || 0),
      })),
    },
    weather: w
      ? {
          time: w.WEATHER_TIME,
          temp: Number(w.TEMP || 0),
          sensibleTemp: Number(w.SENSIBLE_TEMP || 0),
          precipitation: w.PRECIPITATION,
          precptType: w.PRECPT_TYPE,
          message: w.PCP_MSG,
        }
      : null,
    bikes: bikes.slice(0, 8).map((b) => ({
      name: b.SBIKE_SPOT_NM,
      id: b.SBIKE_SPOT_ID,
      available: Number(b.SBIKE_PARKING_CNT || 0),
      lat: Number(b.SBIKE_Y || 0),
      lng: Number(b.SBIKE_X || 0),
    })),
    events: events.slice(0, 5).map((e) => ({
      name: e.EVENT_NM,
      period: e.EVENT_PERIOD,
      place: e.EVENT_PLACE,
    })),
  };
}

async function fetchLastTrains() {
  const results = [];
  for (const [line, stations] of [
    ["02호선", ["성수", "뚝섬"]],
    ["07호선", ["상봉"]],
  ]) {
    for (const dir of ["1", "2"]) {
      const url = `http://openapi.seoul.go.kr:8088/${API_KEY}/json/SearchFirstAndLastTrainbyLineServiceNew/1/100/${encodeURIComponent(line)}/${dir}/1/`;
      try {
        const d = await fetchJson(url);
        const rows = d?.SearchFirstAndLastTrainbyLineServiceNew?.row || [];
        for (const r of rows) {
          if (stations.includes(r.STTN)) {
            results.push({
              line: r.SBWY_ROUT_LN,
              station: r.STTN,
              direction: r.UPLN_DNLN === "1" ? "상행/내선" : "하행/외선",
              lastTime: r.LSTTM_HRM,
              destination: r.LSTTM_ARVL_STTN,
            });
          }
        }
      } catch (err) {
        console.warn("Last train fetch warn:", line, dir, err.message);
      }
    }
  }
  return results;
}

async function collectOnce() {
  const now = new Date();
  const kstStr = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(now);

  const [seongsuRaw, ttukseomRaw] = await Promise.all([
    fetchJson(`http://openapi.seoul.go.kr:8088/${API_KEY}/json/citydata/1/5/${encodeURIComponent("성수카페거리")}`),
    fetchJson(`http://openapi.seoul.go.kr:8088/${API_KEY}/json/citydata/1/5/${encodeURIComponent("뚝섬역")}`),
  ]);

  let existing = { meta: { source: "서울 열린데이터광장 실시간 도시데이터(OA-21285), 지하철 첫차·막차(OA-15492)", collectedFrom: kstStr }, lastTrains: [], snapshots: [] };
  if (fs.existsSync(OUT_PATH)) {
    try {
      existing = JSON.parse(fs.readFileSync(OUT_PATH, "utf8"));
    } catch {}
  }

  if (!existing.lastTrains || existing.lastTrains.length === 0) {
    existing.lastTrains = await fetchLastTrains();
  }

  const snap = {
    capturedAt: kstStr,
    iso: now.toISOString(),
    seongsu: compactCityData(seongsuRaw),
    ttukseom: compactCityData(ttukseomRaw),
  };

  existing.meta.lastUpdated = kstStr;
  existing.snapshots.push(snap);
  if (existing.snapshots.length > 96) {
    existing.snapshots = existing.snapshots.slice(-96);
  }

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(existing, null, 2));
  console.log(
    `[${kstStr}] Saved snapshot #${existing.snapshots.length} | 성수 ${snap.seongsu?.population?.congestLevel} (${snap.seongsu?.population?.min}~${snap.seongsu?.population?.max}) | 뚝섬 ${snap.ttukseom?.population?.congestLevel} (${snap.ttukseom?.population?.min}~${snap.ttukseom?.population?.max}) | 막차 ${existing.lastTrains.length}건`
  );
}

const isDaemon = process.argv.includes("--daemon");
await collectOnce();
if (isDaemon) {
  console.log("Daemon active: capturing every 15 minutes...");
  setInterval(() => {
    collectOnce().catch((e) => console.error("Snapshot error:", e.message));
  }, 15 * 60 * 1000);
}
