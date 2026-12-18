"use client";

import { useEffect, useRef, useState } from "react";
import { SegmentedControl } from "@/components/ui/segmented-control";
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

/** Read a design token at runtime so map overlays use the same palette as the page. */
function token(name: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

// Small anchor offsets so neighboring Seongsu venues do not cover each other's labels
const ANCHOR_OFFSETS: Record<string, { x: number; y: number }> = {
  "store-1": { x: 0.12, y: 1.35 },
  "store-4": { x: 0.92, y: 0.25 },
  "store-6": { x: 0.1, y: 0.35 },
  "store-8": { x: 0.95, y: 1.35 },
  "store-7": { x: 0.92, y: 0.4 },
  "store-10": { x: 0.1, y: 1.35 },
};

function shortName(name: string): string {
  return name.replace(" 성수점", "").replace(" 성수", "").replace("(Peatzza)", "").replace(" 마라도원", "").trim();
}

type TileMode = "night" | "day";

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
  const [tiles, setTiles] = useState<TileMode>("night");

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
          mapRef.current = new window.kakao.maps.Map(containerRef.current, {
            center: new window.kakao.maps.LatLng(37.5434, 127.0566),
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
    const c = {
      accent: token("--color-accent", "#6161ff"),
      accentBright: token("--color-accent-bright", "#7c7cff"),
      ok: token("--color-ok", "#00ca72"),
      night: token("--color-night", "#121318"),
      night2: token("--color-night-2", "#1b1c22"),
      line: token("--color-night-line", "#2f3240"),
      ink: token("--color-night-ink", "#f4f5f8"),
      ink2: token("--color-night-ink-2", "#a9adbe"),
      ink3: token("--color-night-ink-3", "#74798c"),
      bad: token("--color-bad-bright", "#ff6b81"),
    };
    const byId = new Map(stores.map((s) => [s.id, s]));
    const done = trips.filter((t) => (t.stage === "redeemed_2nd" || t.stage === "redeemed_3rd") && t.toStoreId);

    done.forEach((trip, idx) => {
      const from = byId.get(trip.fromStoreId);
      const to = trip.toStoreId ? byId.get(trip.toStoreId) : undefined;
      if (!from || !to) return;
      const latest = idx === 0;
      const line = new maps.Polyline({
        path: [new maps.LatLng(from.lat, from.lng), new maps.LatLng(to.lat, to.lng)],
        strokeWeight: latest ? 4 : 2,
        strokeColor: c.accentBright,
        strokeOpacity: latest ? 0.95 : 0.45,
        strokeStyle: "solid",
      });
      line.setMap(mapRef.current);
      overlaysRef.current.push(line);

      if (trip.stage === "redeemed_3rd" && trip.thirdStoreId) {
        const third = byId.get(trip.thirdStoreId);
        if (third) {
          const line3 = new maps.Polyline({
            path: [new maps.LatLng(to.lat, to.lng), new maps.LatLng(third.lat, third.lng)],
            strokeWeight: 3,
            strokeColor: c.ink,
            strokeOpacity: 0.9,
            strokeStyle: "shortdash",
          });
          line3.setMap(mapRef.current);
          overlaysRef.current.push(line3);
        }
      }
    });

    stores.forEach((store) => {
      const primary = store.role === "primary";
      const highlighted = highlightStoreIds.includes(store.id);
      const visits = done.filter(
        (t) => t.toStoreId === store.id || t.fromStoreId === store.id || t.thirdStoreId === store.id
      ).length;
      const anchor = ANCHOR_OFFSETS[store.id] || { x: 0.5, y: 1.15 };

      let bg = c.night2;
      let fg = c.ink;
      let border = c.line;
      let dot = c.ink3;
      let strike = false;
      if (primary) {
        border = c.ink2;
        dot = c.ink;
      } else if (store.status === "accepted") {
        bg = c.accent;
        fg = "#ffffff";
        border = c.accentBright;
        dot = c.ok;
      } else if (store.status === "negotiating") {
        border = c.accentBright;
        dot = c.accentBright;
      } else if (store.status === "full") {
        fg = c.ink2;
        dot = c.bad;
      } else if (store.status === "rejected") {
        fg = c.ink3;
        strike = true;
      } else {
        fg = c.ink2;
      }

      const el = document.createElement("button");
      el.type = "button";
      el.title = `${store.name} · ${store.displayCategory}`;
      el.style.cssText = `
        display:flex;align-items:center;gap:6px;padding:4px 9px;border-radius:6px;
        border:1px solid ${highlighted ? c.ink : border};background:${bg};color:${fg};
        font-size:12px;font-weight:600;letter-spacing:-0.01em;white-space:nowrap;cursor:pointer;
        box-shadow:0 4px 12px rgba(0,0,0,0.35);${strike ? "text-decoration:line-through;" : ""}
      `;
      el.innerHTML = `<span style="width:6px;height:6px;border-radius:999px;background:${dot};flex-shrink:0"></span><span>${shortName(
        store.name
      )}</span>${visits > 0 ? `<span style="opacity:0.7;font-weight:500">${visits}</span>` : ""}`;
      el.onclick = () => onSelectStore?.(store);

      const overlay = new maps.CustomOverlay({
        position: new maps.LatLng(store.lat, store.lng),
        content: el,
        xAnchor: anchor.x,
        yAnchor: anchor.y,
        zIndex: highlighted ? 40 : store.status === "standby" ? 10 : 30,
      });
      overlay.setMap(mapRef.current);
      overlaysRef.current.push(overlay);
    });
  }, [sdkState, stores, trips, highlightStoreIds, onSelectStore]);

  const renderFallback = () => {
    const minLat = 37.5378;
    const maxLat = 37.5485;
    const minLng = 127.0522;
    const maxLng = 127.0616;
    const toXY = (lat: number, lng: number) => ({
      x: ((lng - minLng) / (maxLng - minLng)) * 100,
      y: (1 - (lat - minLat) / (maxLat - minLat)) * 100,
    });
    return (
      <div className="relative h-full w-full bg-night-2">
        {stores.map((store) => {
          const { x, y } = toXY(store.lat, store.lng);
          return (
            <button
              key={store.id}
              type="button"
              onClick={() => onSelectStore?.(store)}
              style={{ left: `${x}%`, top: `${y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-md border border-night-line bg-night-3 px-2 py-1 text-xs text-night-ink"
            >
              {shortName(store.name)}
            </button>
          );
        })}
        <p className="absolute bottom-3 left-3 text-xs text-night-ink-3">지도를 불러오지 못해 좌표만 표시합니다</p>
      </div>
    );
  };

  return (
      <div className="relative h-full w-full overflow-hidden rounded-3xl border border-night-line bg-night-2">
        <div
          ref={containerRef}
          className={`h-full w-full ${tiles === "night" ? "kakao-night-map" : ""} ${sdkState === "fallback" ? "hidden" : "block"}`}
        />
        {sdkState === "fallback" && renderFallback()}

        <div className="pointer-events-none absolute top-3.5 left-3.5 z-20 flex flex-wrap items-center gap-x-3.5 gap-y-1 rounded-full border border-night-line bg-night/90 px-4 py-2 text-xs text-night-ink-2 backdrop-blur-md">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-night-ink" /> 1차
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-accent" /> 2차 추천
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full border border-accent-bright" /> 협상
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-bad-bright" /> 만석
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-px w-3 border-t border-dashed border-night-ink" /> 3차 이동
          </span>
        </div>

      <div className="absolute top-3 right-3 z-20">
        <SegmentedControl<TileMode>
          tone="night"
          size="sm"
          ariaLabel="지도 색"
          value={tiles}
          onChange={setTiles}
          options={[
            { value: "night", label: "야간" },
            { value: "day", label: "주간" },
          ]}
        />
      </div>
    </div>
  );
}
