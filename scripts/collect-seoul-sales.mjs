#!/usr/bin/env node
/**
 * Fetches 2026 Q2 commercial district estimated sales (OA-15572, VwsmTrdarSelngQq)
 * for Seongsu / Ttukseom districts and saves compact night-time breakdown to
 * data/seoul-sales.json.
 */
import fs from "fs";
import path from "path";

const ROOT = "/Users/ybg/projects/studio/seoul-night-hackathon-2026";
const ENV_PATH = path.join(ROOT, ".env");
const OUT_PATH = path.join(ROOT, "data", "seoul-sales.json");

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

const TARGET_AREAS = ["성수역", "성수동카페거리", "뚝섬역"];
const FOOD_PATTERN = /음식점|호프|치킨|분식|패스트푸드|커피|제과/;

const quarter = "20262";
const matched = [];
let totalCount = 0;

for (let start = 1; start <= 25000; start += 1000) {
  const end = start + 999;
  const url = `http://openapi.seoul.go.kr:8088/${API_KEY}/json/VwsmTrdarSelngQq/${start}/${end}/${quarter}/`;
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const block = data?.VwsmTrdarSelngQq;
  if (!block?.row?.length) break;
  totalCount = block.list_total_count || totalCount;
  for (const r of block.row) {
    if (TARGET_AREAS.includes(r.TRDAR_CD_NM)) {
      matched.push(r);
    }
  }
  if (end >= totalCount) break;
}

function summarize(rows) {
  const sum = (key) => rows.reduce((acc, r) => acc + Number(r[key] || 0), 0);
  const total = sum("THSMON_SELNG_AMT");
  const evening = sum("TMZON_17_21_SELNG_AMT");
  const late = sum("TMZON_21_24_SELNG_AMT");
  const midnight = sum("TMZON_00_06_SELNG_AMT");
  const pct = (v) => (total > 0 ? Number(((v / total) * 100).toFixed(1)) : 0);
  return {
    totalAmount: total,
    eveningAmt: evening,
    lateAmt: late,
    midnightAmt: midnight,
    eveningPct: pct(evening),
    latePct: pct(late),
    midnightPct: pct(midnight),
    after21Pct: pct(late + midnight),
  };
}

const districts = {};
for (const area of TARGET_AREAS) {
  const areaRows = matched.filter((r) => r.TRDAR_CD_NM === area);
  const foodRows = areaRows.filter((r) => FOOD_PATTERN.test(r.SVC_INDUTY_CD_NM));
  const categories = {};
  for (const r of foodRows) {
    categories[r.SVC_INDUTY_CD_NM] = summarize([r]);
  }
  districts[area] = {
    code: areaRows[0]?.TRDAR_CD || "",
    all: summarize(areaRows),
    food: summarize(foodRows),
    categories,
  };
}

const kstStr = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
}).format(new Date());

const out = {
  meta: {
    datasetId: "OA-15572",
    service: "VwsmTrdarSelngQq",
    name: "서울시 상권분석서비스(추정매출-상권)",
    quarter: "2026년 2분기",
    quarterCode: quarter,
    collectedAt: kstStr,
    totalQuarterRows: totalCount,
  },
  districts,
};

fs.writeFileSync(OUT_PATH, JSON.stringify(out, null, 2));
console.log("Saved", OUT_PATH, "| matched rows:", matched.length);
for (const area of TARGET_AREAS) {
  const d = districts[area];
  console.log(
    `  ${area}: all 21~24=${d.all.latePct}% | food 17~21=${d.food.eveningPct}%, 21~24=${d.food.latePct}%, 00~06=${d.food.midnightPct}%`,
  );
}
