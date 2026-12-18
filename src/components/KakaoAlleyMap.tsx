"use client";

import { useEffect, useRef, useState } from "react";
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

const STATUS_META: Record<Store["status"], { label: string; bg: string; ring: string; text: string }> = {
  accepted: { label: "2차 추천중", bg: "#f59e0b", ring: "rgba(245,158,11,0.35)", text: "#111827" },
  negotiating: { label: "협상중", bg: "#38bdf8", ring: "rgba(56,189,248,0.35)", text: "#0f172a" },
  standby: { label: "대기 후보", bg: "#475569", ring: "rgba(148,163,184,0.25)", text: "#f8fafc" },
  full: { label: "만석 제외", bg: "#f43f5e", ring: "rgba(244,63,94,0.35)", text: "#ffffff" },
  rejected: { label: "거절 제외", bg: "#64748b", ring: "rgba(100,116,139,0.25)", text: "#e2e8f0" },
};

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

  const kakaoKey = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY;

  // Load Kakao Maps SDK once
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
          const center = new window.kakao.maps.LatLng(37.5432, 127.0568);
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

  // Render overlays and trip polylines whenever stores or trips update
  useEffect(() => {
    if (sdkState !== "ready" || !mapRef.current || !window.kakao?.maps) return;

    // Clear previous overlays
    overlaysRef.current.forEach((o) => o.setMap(null));
    overlaysRef.current = [];

    const maps = window.kakao.maps;
    const storeById = new Map(stores.map((s) => [s.id, s]));

    // Draw movement lines for redeemed 2nd-round trips
    const redeemed = trips.filter((t) => t.stage === "redeemed_2nd" && t.toStoreId);
    redeemed.forEach((trip, idx) => {
      const from = storeById.get(trip.fromStoreId);
      const to = trip.toStoreId ? storeById.get(trip.toStoreId) : null;
      if (!from || !to) return;
      const isLatest = idx === 0;
      const line = new maps.Polyline({
        path: [new maps.LatLng(from.lat, from.lng), new maps.LatLng(to.lat, to.lng)],
        strokeWeight: isLatest ? 5 : 3,
        strokeColor: isLatest ? "#f59e0b" : "#fbbf24",
        strokeOpacity: isLatest ? 0.95 : 0.48,
        strokeStyle: isLatest ? "solid" : "shortdash",
      });
      line.setMap(mapRef.current);
      overlaysRef.current.push(line);
    });

    // Draw store markers
    stores.forEach((store) => {
      const isPrimary = store.role === "primary";
      const meta = STATUS_META[store.status];
      const isHighlighted = highlightStoreIds.includes(store.id);
      const tripCount = redeemed.filter((t) => t.toStoreId === store.id || t.fromStoreId === store.id).length;

      const el = document.createElement("button");
      el.type = "button";
      el.style.cssText = `
        display:flex; align-items:center; gap:6px; padding:5px 10px;
        border-radius:999px; border:2px solid ${isHighlighted ? "#ffffff" : isPrimary ? "#e2e8f0" : meta.bg};
        background:${isPrimary ? "#0f172a" : meta.bg};
        color:${isPrimary ? "#ffffff" : meta.text};
        font-family:Pretendard,sans-serif; font-size:12px; font-weight:700;
        box-shadow:0 6px 18px rgba(0,0,0,0.35); cursor:pointer; white-space:nowrap;
        transform:${isHighlighted ? "scale(1.08)" : "scale(1)"};
      `;
      const badge = isPrimary ? "1차" : meta.label;
      el.innerHTML = `
        <span style="font-size:10px; opacity:0.85; padding:1px 5px; border-radius:999px; background:rgba(0,0,0,0.18); color:${isPrimary ? "#fbbf24" : meta.text};">${badge}</span>
        <span>${store.name}</span>
        ${tripCount > 0 ? `<span style="font-size:10px; font-weight:800; opacity:0.9;">· ${tripCount}팀</span>` : ""}
      `;
      el.onclick = () => onSelectStore?.(store);

      const overlay = new maps.CustomOverlay({
        position: new maps.LatLng(store.lat, store.lng),
        content: el,
        yAnchor: 1.1,
        zIndex: isHighlighted ? 30 : isPrimary ? 15 : 20,
      });
      overlay.setMap(mapRef.current);
      overlaysRef.current.push(overlay);
    });
  }, [sdkState, stores, trips, highlightStoreIds, onSelectStore]);

  // Fallback interactive coordinate canvas (guarantees zero blank map even if Kakao domain blocked)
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
      <div className="relative h-full w-full overflow-hidden bg-[#111622]">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full opacity-35">
          {/* Seongsu street grid lines */}
          <line x1="0" y1="28" x2="100" y2="28" stroke="#64748b" strokeWidth="0.5" />
          <line x1="0" y1="54" x2="100" y2="54" stroke="#f59e0b" strokeWidth="0.6" strokeDasharray="1.5 1.5" />
          <line x1="0" y1="76" x2="100" y2="76" stroke="#64748b" strokeWidth="0.5" />
          <line x1="32" y1="0" x2="32" y2="100" stroke="#64748b" strokeWidth="0.5" />
          <line x1="65" y1="0" x2="65" y2="100" stroke="#64748b" strokeWidth="0.5" />
        </svg>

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
                stroke={idx === 0 ? "#f59e0b" : "#fbbf24"}
                strokeWidth={idx === 0 ? "0.9" : "0.45"}
                strokeOpacity={idx === 0 ? 0.95 : 0.45}
                strokeDasharray={idx === 0 ? undefined : "1.5 1"}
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
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-2.5 py-1 text-xs font-bold shadow-lg transition-transform hover:scale-105"
              title={`${store.name} (${store.address})`}
            >
              <span
                className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5"
                style={{
                  background: isPrimary ? "#0f172a" : meta.bg,
                  color: isPrimary ? "#fff" : meta.text,
                  border: `1.5px solid ${isPrimary ? "#94a3b8" : "#fff"}`,
                }}
              >
                <span className="text-[10px] opacity-80">{isPrimary ? "1차" : meta.label}</span>
                <span>{store.name}</span>
              </span>
            </button>
          );
        })}

        <div className="absolute bottom-3 left-3 rounded-lg border border-white/10 bg-black/60 px-2.5 py-1 text-[11px] text-zinc-300">
          성수카페거리 · 연무장길 · 뚝섬로 실좌표 벡터 지도 (카카오맵 도메인 연동 대기/폴백)
        </div>
      </div>
    );
  };

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-white/10 bg-[#111622]">
      <div
        ref={containerRef}
        className={`h-full w-full ${sdkState === "fallback" ? "hidden" : "block"}`}
      />
      {sdkState === "fallback" && renderSvgFallback()}

      {/* Map legend overlay */}
      <div className="pointer-events-none absolute top-3 left-3 z-20 flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-[#0b0e14]/85 px-3 py-2 text-[11px] text-zinc-200 backdrop-blur-md">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border border-white/60 bg-slate-900" />
          1차 거점
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          2차 추천중
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
          협상중
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
          만석/제외
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
          대기 후보
        </span>
      </div>
    </div>
  );
}
