"use client";

import { useEffect, useRef, useState } from "react";
import { UiverseCelestialToggle } from "@/components/UiverseElements";
import type { GuestTrip, Store } from "@/lib/types";

declare global {
  interface Window {
    kakao?: {
      maps: {
        load: (cb: () => void) => void;
        LatLng: new (lat: number, lng: number) => unknown;
        Map: new (container: HTMLElement, options: { center: unknown; level: number }) => {
          setCenter: (pos: unknown) => void;
        };
        CustomOverlay: new (options: {
          position: unknown;
          content: string | HTMLElement;
          xAnchor?: number;
          yAnchor?: number;
          zIndex?: number;
        }) => { setMap: (map: unknown) => void };
        Polyline: new (options: {
          path: unknown[];
          strokeWeight: number;
          strokeColor: string;
          strokeOpacity: number;
          strokeStyle?: string;
        }) => { setMap: (map: unknown) => void };
      };
    };
  }
}

const STATUS_META: Record<Store["status"], { label: string; color: string; bg: string; text: string }> = {
  accepted: { label: "2차", color: "#f59e0b", bg: "#f59e0b", text: "#090b10" },
  negotiating: { label: "협상", color: "#38bdf8", bg: "#0ea5e9", text: "#ffffff" },
  standby: { label: "대기", color: "#94a3b8", bg: "#334155", text: "#e2e8f0" },
  full: { label: "만석", color: "#f43f5e", bg: "#e11d48", text: "#ffffff" },
  rejected: { label: "제외", color: "#64748b", bg: "#475569", text: "#cbd5e1" },
};

// Slight anchor offsets so geographically adjacent Seongsu venues never cover each other's labels
const ANCHOR_OFFSETS: Record<string, { x: number; y: number }> = {
  "store-1": { x: 0.12, y: 1.35 }, // 제주한잔 (상상플래닛) -> right-top
  "store-4": { x: 0.92, y: 0.25 }, // 연무장 숯불구이 (바로 옆) -> left-bottom
  "store-6": { x: 0.1, y: 0.35 },  // 투다리 -> right-bottom
  "store-8": { x: 0.95, y: 1.35 }, // 피잇짜 (투다리 옆) -> left-top
  "store-7": { x: 0.92, y: 0.4 },  // 용용선생 -> left
  "store-10": { x: 0.1, y: 1.35 }, // 성수 무구옥 -> right-top
};

function shortName(name: string): string {
  return name
    .replace(" 성수점", "")
    .replace(" 성수", "")
    .replace("(Peatzza)", "")
    .replace(" 마라도원", "")
    .trim();
}

export function KakaoAlleyMap({
  stores,
  trips,
  highlightStoreIds = [],
  onSelectStore,
}: {
  stores: Store[];
  trips: GuestTrip[];
  highlightStoreIds?: string[];
  onSelectStore?: (store: Store) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<unknown>(null);
  const overlaysRef = useRef<Array<{ setMap: (m: unknown) => void }>>([]);
  const [sdkState, setSdkState] = useState<"loading" | "ready" | "fallback">("loading");
  const [nightTiles, setNightTiles] = useState(true);

  const kakaoKey = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY;

  useEffect(() => {
    if (!kakaoKey) {
      setSdkState("fallback");
      return;
    }

    let cancelled = false;
    const timeout = setTimeout(() => {
      if (!cancelled && !mapRef.current) setSdkState("fallback");
    }, 6500);

    const initMap = () => {
      if (cancelled || !containerRef.current || !window.kakao?.maps) return;
      window.kakao.maps.load(() => {
        if (cancelled || !containerRef.current || !window.kakao?.maps) return;
        try {
          const center = new window.kakao.maps.LatLng(37.5434, 127.0566);
          mapRef.current = new window.kakao.maps.Map(containerRef.current, {
            center,
            level: 4,
          });
          clearTimeout(timeout);
          setSdkState("ready");
        } catch {
          setSdkState("fallback");
        }
      });
    };

    if (window.kakao?.maps) {
      initMap();
    } else {
      const existing = document.getElementById("kakao-maps-sdk") as HTMLScriptElement | null;
      if (existing) {
        existing.addEventListener("load", initMap);
        existing.addEventListener("error", () => setSdkState("fallback"));
      } else {
        const script = document.createElement("script");
        script.id = "kakao-maps-sdk";
        script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${kakaoKey}&autoload=false`;
        script.async = true;
        script.onload = initMap;
        script.onerror = () => setSdkState("fallback");
        document.head.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [kakaoKey]);

  useEffect(() => {
    if (sdkState !== "ready" || !mapRef.current || !window.kakao?.maps) return;

    overlaysRef.current.forEach((o) => o.setMap(null));
    overlaysRef.current = [];

    const maps = window.kakao.maps;
    const storeById = new Map(stores.map((s) => [s.id, s]));

    // Draw movement lines (1st -> 2nd in gold, 2nd -> 3rd retention relay in emerald)
    const redeemed = trips.filter(
      (t) => (t.stage === "redeemed_2nd" || t.stage === "redeemed_3rd") && t.toStoreId
    );
    redeemed.forEach((trip, idx) => {
      const from = storeById.get(trip.fromStoreId);
      const to = trip.toStoreId ? storeById.get(trip.toStoreId) : null;
      if (!from || !to) return;
      const isLatest = idx === 0;
      if (isLatest) {
        const glow = new maps.Polyline({
          path: [new maps.LatLng(from.lat, from.lng), new maps.LatLng(to.lat, to.lng)],
          strokeWeight: 10,
          strokeColor: "#f59e0b",
          strokeOpacity: 0.25,
          strokeStyle: "solid",
        });
        glow.setMap(mapRef.current);
        overlaysRef.current.push(glow);
      }
      const line = new maps.Polyline({
        path: [new maps.LatLng(from.lat, from.lng), new maps.LatLng(to.lat, to.lng)],
        strokeWeight: isLatest ? 4.5 : 2.5,
        strokeColor: isLatest ? "#fbbf24" : "#f59e0b",
        strokeOpacity: isLatest ? 0.96 : 0.45,
        strokeStyle: isLatest ? "solid" : "shortdash",
      });
      line.setMap(mapRef.current);
      overlaysRef.current.push(line);

      if (trip.stage === "redeemed_3rd" && trip.thirdStoreId) {
        const third = storeById.get(trip.thirdStoreId);
        if (third) {
          const line3 = new maps.Polyline({
            path: [new maps.LatLng(to.lat, to.lng), new maps.LatLng(third.lat, third.lng)],
            strokeWeight: 4.5,
            strokeColor: "#10b981",
            strokeOpacity: 0.95,
            strokeStyle: "solid",
          });
          line3.setMap(mapRef.current);
          overlaysRef.current.push(line3);
        }
      }
    });

    // Draw clean, non-overlapping compact pins
    stores.forEach((store) => {
      const isPrimary = store.role === "primary";
      const meta = STATUS_META[store.status];
      const isStandby = !isPrimary && store.status === "standby";
      const isHighlighted = highlightStoreIds.includes(store.id);
      const tripCount = redeemed.filter((t) => t.toStoreId === store.id || t.fromStoreId === store.id).length;
      const anchor = ANCHOR_OFFSETS[store.id] || { x: 0.5, y: 1.15 };

      const el = document.createElement("button");
      el.type = "button";
      el.title = `${store.name} (${store.displayCategory})`;

      if (isStandby) {
        // Ultra-compact subtle pill for standby stores so map stays clean
        el.style.cssText = `
          display:flex; align-items:center; gap:5px; padding:3px 8px;
          border-radius:999px; border:1px solid rgba(148,163,184,0.45);
          background:rgba(15,23,42,0.82); color:#cbd5e1;
          font-family:Pretendard,sans-serif; font-size:10.5px; font-weight:600;
          box-shadow:0 4px 12px rgba(0,0,0,0.35); cursor:pointer; white-space:nowrap;
          backdrop-filter:blur(6px);
        `;
        el.innerHTML = `<span style="width:6px;height:6px;border-radius:999px;background:#94a3b8;display:inline-block;"></span><span>${shortName(store.name)}</span>`;
      } else {
        const bg = isPrimary ? "rgba(15,23,42,0.94)" : meta.bg;
        const fg = isPrimary ? "#ffffff" : meta.text;
        const border = isHighlighted ? "#ffffff" : isPrimary ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.18)";
        el.style.cssText = `
          display:flex; align-items:center; gap:5px; padding:4px 9px;
          border-radius:999px; border:${isHighlighted ? "2px" : "1.5px"} solid ${border};
          background:${bg}; color:${fg};
          font-family:Pretendard,sans-serif; font-size:11.5px; font-weight:800;
          box-shadow:${isHighlighted ? "0 0 0 4px rgba(245,158,11,0.35), 0 8px 20px rgba(0,0,0,0.45)" : "0 6px 16px rgba(0,0,0,0.38)"};
          cursor:pointer; white-space:nowrap; letter-spacing:-0.01em;
        `;
        const tag = isPrimary ? "1차" : meta.label;
        const tagBg = isPrimary ? "rgba(245,158,11,0.2)" : "rgba(0,0,0,0.16)";
        const tagColor = isPrimary ? "#fbbf24" : fg;
        el.innerHTML = `
          <span style="font-size:9.5px;padding:1px 5px;border-radius:999px;background:${tagBg};color:${tagColor};font-weight:800;">${tag}</span>
          <span>${shortName(store.name)}</span>
          ${tripCount > 0 ? `<span style="font-size:10px;opacity:0.85;font-weight:700;">${tripCount}</span>` : ""}
        `;
      }

      el.onclick = () => onSelectStore?.(store);

      const overlay = new maps.CustomOverlay({
        position: new maps.LatLng(store.lat, store.lng),
        content: el,
        xAnchor: anchor.x,
        yAnchor: anchor.y,
        zIndex: isHighlighted ? 40 : isStandby ? 10 : isPrimary ? 20 : 30,
      });
      overlay.setMap(mapRef.current);
      overlaysRef.current.push(overlay);
    });
  }, [sdkState, stores, trips, highlightStoreIds, onSelectStore]);

  const renderSvgFallback = () => {
    const minLat = 37.5378;
    const maxLat = 37.5485;
    const minLng = 127.0522;
    const maxLng = 127.0616;
    const toXY = (lat: number, lng: number) => ({
      x: ((lng - minLng) / (maxLng - minLng)) * 100,
      y: (1 - (lat - minLat) / (maxLat - minLat)) * 100,
    });
    const storeById = new Map(stores.map((s) => [s.id, s]));
    const redeemed = trips.filter((t) => t.stage === "redeemed_2nd" && t.toStoreId);

    return (
      <div className="relative h-full w-full overflow-hidden bg-[#0e131f]">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
          {redeemed.map((trip, idx) => {
            const from = storeById.get(trip.fromStoreId);
            const to = trip.toStoreId ? storeById.get(trip.toStoreId) : null;
            if (!from || !to) return null;
            const p1 = toXY(from.lat, from.lng);
            const p2 = toXY(to.lat, to.lng);
            return (
              <line
                key={trip.id}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#f59e0b"
                strokeWidth={idx === 0 ? "0.9" : "0.45"}
                strokeOpacity={idx === 0 ? 0.95 : 0.45}
              />
            );
          })}
        </svg>
        {stores.map((store) => {
          const { x, y } = toXY(store.lat, store.lng);
          const isPrimary = store.role === "primary";
          const meta = STATUS_META[store.status];
          return (
            <button
              key={store.id}
              type="button"
              onClick={() => onSelectStore?.(store)}
              style={{ left: `${x}%`, top: `${y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-lg"
            >
              <span
                className="rounded-full px-2 py-0.5 whitespace-nowrap"
                style={{ background: isPrimary ? "#0f172a" : meta.bg, color: isPrimary ? "#fff" : meta.text }}
              >
                {shortName(store.name)}
              </span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[26px] border border-white/10 bg-[#0e131f] shadow-2xl">
      <div
        ref={containerRef}
        className={`h-full w-full ${nightTiles ? "kakao-night-map" : ""} ${sdkState === "fallback" ? "hidden" : "block"}`}
      />
      {sdkState === "fallback" && renderSvgFallback()}

      {/* Top-Left Sleek Compact Legend */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 z-20 flex flex-wrap items-center gap-2.5 rounded-full border border-white/12 bg-[#0a0d14]/82 px-3.5 py-1.5 text-[11px] font-semibold text-zinc-200 backdrop-blur-md">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full border border-white/60 bg-slate-900" /> 1차
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-400" /> 2차 추천
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-sky-400" /> 협상
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-500" /> 만석
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-slate-400" /> 대기
        </span>
      </div>

      {/* Top-Right Uiverse Celestial Night/Day Map Toggle */}
      <div className="absolute top-3.5 right-3.5 z-20">
        <UiverseCelestialToggle
          isNight={nightTiles}
          onToggle={() => setNightTiles((v) => !v)}
          nightLabel="야간 지도"
          dayLabel="주간 지도"
        />
      </div>
    </div>
  );
}
