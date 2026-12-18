import { useState } from "react";
import { ChevronRight, MapPin } from "lucide-react";
import { dealFor, shopsFor, status, type Shop } from "@/lib/market";
import { STATION, VENUE } from "@/lib/seoul";
import { useApp } from "./context";

export function AlleyMap() {
  const { space, e, open } = useApp();
  const [hoverId, setHoverId] = useState<string>("");

  const centerLat = e.lat ?? VENUE.lat;
  const centerLng = e.lng ?? VENUE.lng;
  const venueName = e.venue || VENUE.name;
  const areaName = e.area || "성수카페거리";
  const isNearSeongsu =
    Math.hypot(
      (centerLng - VENUE.lng) * 88000,
      (centerLat - VENUE.lat) * 111000,
    ) < 500;

  const eventShops = shopsFor(space, e);
  const geoShops = eventShops.filter((s) => s.info?.lat && s.info?.lng);

  const W = 640;
  const H = 340;
  const maxDist = Math.max(
    95,
    ...geoShops.map((s) =>
      Math.hypot(
        (s.info!.lng - centerLng) * 88000,
        (s.info!.lat - centerLat) * 111000,
      ),
    ),
  );
  const cx = isNearSeongsu ? 395 : W * 0.5;
  const cy = isNearSeongsu ? 200 : H * 0.52;
  const scale = isNearSeongsu ? 0.4 : Math.min(1.45, 132 / maxDist);
  const rings =
    maxDist <= 130
      ? [50, 100]
      : maxDist <= 260
        ? [100, 200]
        : [200, 400];

  function project(lat: number, lng: number) {
    const dx = (lng - centerLng) * 88000;
    const dy = (lat - centerLat) * 111000;
    return {
      x: Math.max(46, Math.min(W - 46, cx + dx * scale)),
      y: Math.max(30, Math.min(H - 28, cy - dy * scale)),
      dx,
      dy,
    };
  }

  // Curated label placement nudges for Seongsu neighboring buildings
  const curatedOffsets: Record<
    string,
    { pinDx?: number; tx: number; ty: number; anchor: "start" | "middle" | "end" }
  > = {
    "꿉당 성수": { pinDx: -5, tx: -12, ty: -10, anchor: "end" },
    "멘츠루 성수": { pinDx: 6, tx: 12, ty: -10, anchor: "start" },
    "RSG 성수": { pinDx: -4, tx: 0, ty: -13, anchor: "middle" },
    "Casa Agio": { tx: 0, ty: 20, anchor: "middle" },
    "멘노아지 성수점": { tx: -11, ty: -9, anchor: "end" },
    "육전국밥 성수역점": { tx: 12, ty: 4, anchor: "start" },
    "백옥 성수": { tx: -12, ty: 4, anchor: "end" },
    정든식당: { pinDx: 15, tx: 12, ty: 4, anchor: "start" },
    키키: { tx: 12, ty: 4, anchor: "start" },
    "뼈탄집 성수역점": { tx: 0, ty: -13, anchor: "middle" },
  };

  function pinStyle(s: Shop) {
    const d = dealFor(e, s.id);
    const st = d ? status(e, d) : "제안 가능";
    if (st === "사용 가능")
      return { fill: "#09795e", stroke: "#ffffff", label: st };
    if (st === "답변 대기")
      return { fill: "#d97706", stroke: "#ffffff", label: st };
    if (st === "승인 대기" || st === "시작 예정")
      return { fill: "#6045e5", stroke: "#ffffff", label: st };
    if (st === "제안 가능")
      return { fill: "#ffffff", stroke: "#6045e5", label: st };
    return { fill: "#9ca3b3", stroke: "#ffffff", label: st };
  }

  const stationPos = isNearSeongsu ? project(STATION.lat, STATION.lng) : null;
  const activeShop =
    geoShops.find((s) => s.id === hoverId) ||
    geoShops.find((s) => dealFor(e, s.id)?.status === "invited") ||
    geoShops[0];
  const activeDeal = activeShop ? dealFor(e, activeShop.id) : undefined;
  const pinLabel =
    venueName.length > 10 ? venueName.slice(0, 10) + "…" : venueName;
  const radiusLabel = Math.ceil(maxDist / 50) * 50;

  return (
    <div className="alleyMapWrap">
      <div className="between mapHeader">
        <span>
          <MapPin />
          <b>{areaName} 골목 분포도</b>
          <small className="inlineNote">
            {venueName} 반경 {radiusLabel}m
          </small>
        </span>
        <div className="mapLegend">
          <span>
            <i style={{ background: "#09795e" }} />
            사용 가능
          </span>
          <span>
            <i style={{ background: "#d97706" }} />
            답변 대기
          </span>
          <span>
            <i style={{ background: "#6045e5" }} />
            승인 대기
          </span>
          <span>
            <i
              style={{
                background: "#fff",
                border: "2px solid #6045e5",
              }}
            />
            제안 가능
          </span>
        </div>
      </div>

      <svg
        className="alleySvg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${venueName} 주변 제휴 매장 위치도`}
      >
        <defs>
          <pattern
            id="alleyGrid"
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M32 0H0V32"
              fill="none"
              stroke="#eaecf4"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width={W} height={H} rx="14" fill="#f9fafd" />
        <rect width={W} height={H} rx="14" fill="url(#alleyGrid)" />

        {/* Subtle street axes */}
        {stationPos ? (
          <>
            <path
              d={`M 0 ${stationPos.y + 8} L ${W} ${stationPos.y + 28}`}
              stroke="#e5e8f2"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              d={`M ${cx - 48} 0 L ${cx - 12} ${H}`}
              stroke="#eceef7"
              strokeWidth="6"
            />
          </>
        ) : (
          <>
            <path
              d={`M 0 ${cy} L ${W} ${cy}`}
              stroke="#eceef7"
              strokeWidth="6"
            />
            <path
              d={`M ${cx} 0 L ${cx} ${H}`}
              stroke="#eceef7"
              strokeWidth="6"
            />
          </>
        )}

        {/* Concentric distance rings */}
        {rings.map((m) => (
          <g key={m}>
            <circle
              cx={cx}
              cy={cy}
              r={m * scale}
              fill="none"
              stroke="#d8dcf0"
              strokeDasharray="4 4"
            />
            <text
              x={cx + m * scale + 5}
              y={cy + 4}
              fontSize="10.5"
              fill="#8a92a6"
            >
              {m}m
            </text>
          </g>
        ))}

        {/* Seongsu Station badge only when centered in Seongsu */}
        {stationPos && (
          <g transform={`translate(${stationPos.x}, ${stationPos.y})`}>
            <rect
              x="-44"
              y="-12"
              width="88"
              height="22"
              rx="11"
              fill="#e3f7ef"
              stroke="#09795e"
              strokeWidth="1.2"
            />
            <text
              x="0"
              y="3"
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#09795e"
            >
              2 성수역
            </text>
          </g>
        )}

        {/* Event venue anchor */}
        <g transform={`translate(${cx}, ${cy})`}>
          <circle r="16" fill="#6045e5" opacity="0.14" />
          <circle r="7.5" fill="#6045e5" stroke="#ffffff" strokeWidth="2.5" />
          <rect
            x="-54"
            y="12"
            width="108"
            height="20"
            rx="6"
            fill="#1a2033"
          />
          <text
            x="0"
            y="25.5"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="#ffffff"
          >
            {pinLabel}
          </text>
        </g>

        {/* Shop pins */}
        {(() => {
          const placed: { x: number; y: number }[] = [];
          return geoShops.map((s) => {
            const basePos = project(s.info!.lat, s.info!.lng);
            let nudge = curatedOffsets[s.name];
            let px = basePos.x + (nudge?.pinDx || 0);
            let py = basePos.y;
            if (!nudge) {
              // Fan out dense pins gently so neighboring storefronts don't stack on top of each other
              for (const prev of placed) {
                const dist = Math.hypot(px - prev.x, py - prev.y);
                if (dist < 18) {
                  const angle = Math.atan2(py - cy, px - cx) + placed.length * 0.45;
                  px = Math.max(52, Math.min(W - 52, px + Math.cos(angle) * 18));
                  py = Math.max(32, Math.min(H - 32, py + Math.sin(angle) * 18));
                }
              }
              const goRight = px >= cx;
              const goUp = py <= cy;
              nudge = {
                tx: goRight ? 11 : -11,
                ty: goUp ? -9 : 15,
                anchor: goRight ? "start" : "end",
              };
            }
            placed.push({ x: px, y: py });
            const pos = { x: px, y: py };
            const style = pinStyle(s);
            const isActive = activeShop?.id === s.id;
            const shortName = s.name
              .replace(/\s*(성수역점|성수점|성수|홍대점|홍대본점|홍대입구역직영점|강남점|삼성점|여의도점)$/, "")
              .slice(0, 10);
            return (
              <g
                key={s.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                style={{ cursor: "pointer" }}
                onMouseEnter={() => setHoverId(s.id)}
                onFocus={() => setHoverId(s.id)}
                onClick={() => open("매장 상세", s)}
                role="button"
                tabIndex={0}
                aria-label={`${s.name} · ${style.label}`}
                onKeyDown={(ev) => {
                  if (ev.key === "Enter" || ev.key === " ") {
                    ev.preventDefault();
                    open("매장 상세", s);
                  }
                }}
              >
                {isActive && (
                  <circle
                    r="15"
                    fill={style.fill === "#ffffff" ? "#6045e5" : style.fill}
                    opacity="0.18"
                  />
                )}
                <circle
                  r={isActive ? 9 : 7.5}
                  fill={style.fill}
                  stroke={style.stroke}
                  strokeWidth="2.4"
                />
                <text
                  x={nudge.tx}
                  y={nudge.ty}
                  textAnchor={nudge.anchor}
                  fontSize="11.5"
                  fontWeight={isActive ? "760" : "650"}
                  fill="#1a2033"
                  paintOrder="stroke"
                  stroke="#ffffff"
                  strokeWidth="3.8"
                >
                  {shortName}
                </text>
              </g>
            );
          });
        })()}
      </svg>

      {activeShop && (
        <div className="between mapCaption">
          <small>
            <b>{activeShop.name}</b> · {activeShop.info?.category} · 직선{" "}
            {activeShop.distance}m ·{" "}
            {activeDeal ? status(e, activeDeal) : "제안 가능"}
          </small>
          <button
            className="link"
            onClick={() => open("매장 상세", activeShop)}
          >
            상세 보기
            <ChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}
