import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { ArrowRight, RotateCcw, Send } from "lucide-react";
import { finder, type Found } from "@/lib/finder";
import { status, type EventData, type Shop } from "@/lib/market";
import { seoulMeta, STATION, VENUE } from "@/lib/seoul";
import { useApp } from "./context";

type Row = Found["open"][number];
type Spot = {
  row: Row;
  x: number;
  y: number;
  tx: number;
  ty: number;
  anchor: "start" | "middle" | "end";
  /** 확정되어 불이 켜질 때 옮겨 갈 자리 */
  lit?: [number, number];
};
const shortName = (s: Shop) => {
  const short = s.name
    .replace(
      /\s*(성수역점|성수점|성수|홍대점|홍대본점|홍대입구역직영점|강남점|삼성점|여의도점)$/,
      "",
    )
    .slice(0, 10);
  // 영문 약자만 남으면 지점 이름까지 적는다.
  return /^[A-Z]{2,4}$/.test(short) ? s.name : short;
};
const radius = (n: number) => 13 + Math.sqrt(n) * 2.4;
// 성수 시범 매장은 서로 붙어 있어 핀과 이름 자리를 손으로 맞췄다. [핀x, 핀y, 글자x, 글자y, 정렬]
const tuned: Record<string, [number, number, number, number, Spot["anchor"]]> = {
  "꿉당 성수": [-17, 0, -21, 6, "end"],
  "멘츠루 성수": [14, 12, 0, 35, "middle"],
  "RSG 성수": [12, -16, -6, -36, "middle"],
  정든식당: [32, 28, 23, 8, "start"],
  "Casa Agio": [15, -4, 0, -22, "middle"],
  "멘노아지 성수점": [0, -6, -20, 2, "end"],
  "육전국밥 성수역점": [0, 0, -20, 6, "end"],
  "뼈탄집 성수역점": [0, 0, 0, -24, "middle"],
};
// 같은 건물에 있는 두 곳은 불 켜진 가게가 겹치지 않게 자리를 벌린다.
const litSpots: Record<string, [number, number]> = {
  "RSG 성수": [447, 130],
  정든식당: [514, 248],
};
const textWidth = (s: string) =>
  [...s].reduce((n, c) => n + (/[가-힣]/.test(c) ? 16 : 9), 0);

function layout(e: EventData, rows: Row[], label: string) {
  const lat = e.lat ?? VENUE.lat,
    lng = e.lng ?? VENUE.lng;
  const meters = (p: { lat: number; lng: number }) => ({
    x: (p.lng - lng) * 88000,
    y: (p.lat - lat) * 111000,
  });
  const venue = meters(VENUE);
  const seongsu =
    Math.hypot(venue.x, venue.y) < 350 && rows.some((r) => tuned[r.s.name]);
  const placed = rows.flatMap((row) =>
    row.s.info?.lat && row.s.info?.lng
      ? [{ row, ...meters({ lat: row.s.info.lat, lng: row.s.info.lng }) }]
      : [],
  );
  const far = Math.max(60, ...placed.map((p) => Math.hypot(p.x, p.y)));
  const center = seongsu ? { x: 390, y: 285 } : { x: 332, y: 250 };
  const scale = seongsu ? 0.62 : Math.min(2.2, 190 / far);
  const rings = far <= 130 ? [50, 100] : far <= 260 ? [100, 200] : [200, 400];
  const at = (p: { x: number; y: number }) => ({
    x: center.x + p.x * scale,
    y: center.y - p.y * scale,
  });
  let spots: Spot[];
  if (seongsu)
    spots = placed.map((p) => {
      const [dx, dy, tx, ty, anchor] = tuned[p.row.s.name] ?? [0, 0, -22, 6, "end"];
      const { x, y } = at(p);
      return {
        row: p.row,
        x: x + dx,
        y: y + dy,
        tx,
        ty,
        anchor,
        lit: litSpots[p.row.s.name],
      };
    });
  else {
    const pts = placed.map((p) => ({ row: p.row, ...at(p) }));
    // 겹치는 핀을 조금씩 밀어낸다. 행사장 이름표 자리도 비워 둔다.
    for (let round = 0; round < 60; round++) {
      pts.forEach((a, i) =>
        pts.slice(i + 1).forEach((b) => {
          const d = Math.hypot(b.x - a.x, b.y - a.y) || 0.01;
          if (d >= 46) return;
          const ux = d < 0.1 ? Math.cos(i) : (b.x - a.x) / d,
            uy = d < 0.1 ? Math.sin(i) : (b.y - a.y) / d,
            push = (46 - d) / 2;
          a.x -= ux * push;
          a.y -= uy * push;
          b.x += ux * push;
          b.y += uy * push;
        }),
      );
      for (const p of pts) {
        const dx = p.x - center.x,
          dy = p.y - (center.y + 14);
        if (Math.abs(dx) < 92 && Math.abs(dy) < 48)
          p.y = center.y + 14 + (dy < 0 ? -48 : 48);
        p.x = Math.max(96, Math.min(568, p.x));
        p.y = Math.max(44, Math.min(478, p.y));
      }
    }
    const half = label.length ? textWidth(label) * 0.46 + 16 : 0;
    const boxes = [
      {
        l: center.x - half,
        r: center.x + half,
        t: center.y - 12,
        b: center.y + 44,
      },
      ...pts.map((p) => ({
        l: p.x - 22,
        r: p.x + 22,
        t: p.y - 22,
        b: p.y + 22,
      })),
    ];
    spots = pts.map((p) => {
      const w = textWidth(shortName(p.row.s));
      const options = [
        { tx: 25, ty: 6, anchor: "start" as const, l: 25 },
        { tx: -25, ty: 6, anchor: "end" as const, l: -25 - w },
        { tx: 0, ty: -27, anchor: "middle" as const, l: -w / 2 },
        { tx: 0, ty: 39, anchor: "middle" as const, l: -w / 2 },
      ].map((o) => {
        const box = {
          l: p.x + o.l,
          r: p.x + o.l + w,
          t: p.y + o.ty - 15,
          b: p.y + o.ty + 5,
        };
        const hits = boxes.filter(
          (b) => b.l < box.r && box.l < b.r && b.t < box.b && box.t < b.b,
        ).length;
        return { o, box, cost: hits + (box.l < 66 || box.r > 598 ? 5 : 0) };
      });
      const best = options.reduce((a, b) => (b.cost < a.cost ? b : a));
      boxes.push(best.box);
      const { tx, ty, anchor } = best.o;
      return { row: p.row, x: p.x, y: p.y, tx, ty, anchor };
    });
  }
  const ringLabels = rings
    .map((m, i) => ({
      text: m + "m",
      x: center.x + m * scale * (i ? 0.6 : 0.72) + 4,
      y: center.y + m * scale * (i ? -0.8 : 0.72) + (i ? -4 : 14),
    }))
    .filter((r) =>
      spots.every((p) => Math.abs(p.x - r.x - 16) > 40 || Math.abs(p.y - r.y) > 30),
    );
  return {
    center,
    scale,
    rings,
    ringLabels,
    spots,
    station: seongsu ? at(meters(STATION)) : null,
  };
}

const shirts = ["#ff8a5b", "#6fd1b5", "#ffd23f", "#8fb7ff", "#ff9ec4", "#b9a8f5"];
const skins = ["#ffd9bd", "#f6c19b", "#ffe6d2"];
const ink = "#2b1a4a";
const pop = "cubic-bezier(.3,1.7,.5,1)";

/** 확정된 가게. 자리가 좁으면 작게 그리고 이름은 원래 자리에 둔다 */
function Shopfront({ spot: p, big }: { spot: Spot; big: boolean }) {
  const [x, y] = p.lit ?? [p.x, p.y];
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="finderLit">
        <g transform={`scale(${big ? 0.94 : 0.6})`}>
          <circle r="92" fill="url(#finderGlow)" />
          <ellipse cy="30" rx="54" ry="10" fill="#ffd84a" opacity=".5" />
          <rect x="-32" y="-22" width="64" height="52" rx="3" fill="#fff1c4" />
          <rect x="-27" y="-6" width="36" height="26" rx="3" fill="#ffc928" />
          <rect x="14" y="-6" width="14" height="36" rx="2" fill="#7a3d1e" />
          <circle cx="25" cy="13" r="1.6" fill="#ffd84a" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              d={`M${i * 12 - 36}-32h12v16a6 6 0 0 1-12 0z`}
              fill={i % 2 ? "#fff" : "#ff5a4d"}
            />
          ))}
          <path
            d="M-36-32h72"
            stroke={ink}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <text className="finderCount finderLitCount" x="-9" y="14">
            {p.row.count}
          </text>
        </g>
        <text
          className="finderName finderLitName"
          x={big ? 0 : p.tx}
          y={big ? -40 : p.ty}
          textAnchor={big ? "middle" : p.anchor}
        >
          {shortName(p.row.s)}
        </text>
      </g>
    </g>
  );
}

export function Finder() {
  const { space, e, open, go, run, busy, finding, find } = useApp();
  const searching = finding === e.id;
  const f = useMemo(() => finder(space, e), [space, e]);
  const venue = e.venue || VENUE.name,
    venueLabel = venue.length > 10 ? venue.slice(0, 10) + "…" : venue,
    venueWidth = textWidth(venueLabel) * 0.92 + 26;
  const { center, scale, rings, ringLabels, spots, station } = useMemo(
    () => layout(e, f.open, venueLabel),
    [e, f, venueLabel],
  );
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0),
    [landed, setLanded] = useState<number[]>([]),
    [revealed, setRevealed] = useState(false);

  // 사람이 아주 많으면 한 명이 여러 명을 대신한다.
  const onMap = spots.reduce((n, p) => n + p.row.count, 0);
  const each = Math.max(1, Math.ceil(onMap / 120));
  const trips = useMemo(
    () =>
      spots
        .flatMap((p, pin) =>
          Array.from({ length: Math.ceil(p.row.count / each) }, (_, k) => ({
            pin,
            people: Math.min(each, p.row.count - k * each),
            order: (k * each) / p.row.count,
          })),
        )
        .sort((a, b) => a.order - b.order || a.pin - b.pin),
    [spots, each],
  );

  useEffect(() => {
    if (!searching) return;
    const box = root.current!;
    const stop = new AbortController();
    const moves: Animation[] = [];
    const wait = (ms: number) =>
      new Promise<void>((ok, no) => {
        const t = setTimeout(ok, ms);
        stop.signal.addEventListener("abort", () => {
          clearTimeout(t);
          no(stop.signal.reason);
        });
      });
    const move = (
      el: Element,
      frames: Keyframe[],
      options: KeyframeAnimationOptions,
    ) =>
      moves.push(
        el.animate(frames, {
          fill: "both",
          easing: "cubic-bezier(.2,.8,.2,1)",
          ...options,
        }),
      );
    const all = (name: string) => [...box.querySelectorAll(name)];
    const pins = all(".finderPin"),
      heat = all(".finderHeat"),
      crew = all(".finderWalker");
    const home = (i: number) => {
      const r = 8.2 * Math.sqrt(i + 0.5),
        a = i * 2.39996;
      return [
        center.x + r * Math.cos(a) * 1.15,
        center.y - 40 + r * Math.sin(a) * 0.85,
      ];
    };
    async function play() {
      setStep(0);
      setLanded(spots.map(() => 0));
      setRevealed(false);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      pins.forEach((p, i) =>
        move(p, [{ transform: "scale(0)" }, { transform: "none" }], {
          duration: 340,
          delay: 80 + i * 50,
          easing: pop,
        }),
      );
      crew.forEach((p, i) => {
        const [x, y] = home(i);
        move(
          p,
          [
            {
              transform: `translate(${x + (i % 2 ? 170 : -60)}px,${540 + (i % 5) * 12}px)`,
            },
            { transform: `translate(${x}px,${y}px)` },
          ],
          {
            duration: 900,
            delay: i * (700 / crew.length),
            easing: "cubic-bezier(.3,.6,.3,1)",
          },
        );
      });
      await wait(1500);
      setStep(1);
      heat.forEach((h, i) =>
        move(
          h,
          [
            { transform: "scale(.2)", opacity: 0 },
            { transform: "scale(1)", opacity: 0.34 },
          ],
          { duration: 520, delay: i * 45, easing: pop },
        ),
      );
      await wait(1250);
      setStep(2);
      heat.forEach((h, i) =>
        move(
          h,
          [
            { transform: "scale(1)", opacity: 0.34 },
            {
              transform: `scale(${0.5 + spots[i].row.room * 1.1})`,
              opacity: 0.3,
            },
          ],
          { duration: 620 },
        ),
      );
      await wait(1150);
      setStep(3);
      spots.forEach((p, i) => {
        if (p.row.until < e.end)
          move(
            pins[i],
            [
              { transform: "none" },
              { transform: "rotate(-9deg)" },
              { transform: "rotate(9deg)" },
              { transform: "none" },
            ],
            { duration: 420 },
          );
      });
      await wait(950);
      setStep(4);
      heat.forEach((h) =>
        move(h, [{ opacity: 0.3 }, { opacity: 0 }], { duration: 400 }),
      );
      for (let i = 0; i < trips.length; i++) {
        const { pin, people } = trips[i],
          to = spots[pin],
          n = trips.length - 1 - i,
          [x, y] = home(n);
        const end = `translate(${to.x}px,${to.y}px)`;
        move(
          crew[n],
          [
            { transform: `translate(${x}px,${y}px)`, opacity: 1 },
            {
              transform: `translate(${(to.x + x) / 2}px,${(to.y + y) / 2 - 26}px)`,
              opacity: 1,
              offset: 0.5,
            },
            { transform: end, opacity: 1, offset: 0.92 },
            { transform: end + " scale(.2)", opacity: 0 },
          ],
          { duration: 680, easing: "ease-in-out" },
        );
        wait(620).then(
          () => {
            setLanded((now) =>
              now.map((v, j) => (j === pin ? v + people : v)),
            );
            move(
              pins[pin],
              [{ transform: "scale(1.18)" }, { transform: "none" }],
              { duration: 170 },
            );
          },
          () => {},
        );
        await wait(2000 / trips.length);
      }
      await wait(950);
    }
    const finish = () => {
      if (stop.signal.aborted) return;
      setRevealed(true);
      find("");
    };
    // 모션에 문제가 생겨도 결과는 반드시 보여 준다.
    play().then(finish, finish);
    return () => {
      stop.abort();
      moves.forEach((m) => m.cancel());
    };
    // 재생 중에는 다른 화면의 갱신으로 처음부터 다시 시작하지 않는다.
  }, [searching]);

  const deals = e.deals.filter((d) => d.status !== "declined");
  // 새로 확정된 매장은 한 곳씩 차례로 표시한다.
  const agreed = deals.filter((d) => d.status === "accepted");
  const seen = useRef(agreed.length);
  const [shown, setShown] = useState(agreed.length);
  useLayoutEffect(() => {
    const from = seen.current;
    seen.current = agreed.length;
    if (
      agreed.length <= from ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setShown(agreed.length);
      return;
    }
    const timers = Array.from({ length: agreed.length - from }, (_, i) =>
      setTimeout(() => setShown(from + i + 1), 900 + i * 1000),
    );
    return () => timers.forEach(clearTimeout);
  }, [agreed.length]);
  const confirmed = new Set(agreed.slice(0, shown).map((d) => d.id));
  const waiting =
    deals.filter((d) => status(e, d) === "답변 대기").length +
    agreed.length -
    confirmed.size;
  // 제안을 보내면 지도가 밤이 되고, 확정된 가게에만 불이 켜진다.
  const night =
    !searching && deals.length > 0 && (!f.pending || agreed.length > 0);
  const lit = (p: Spot) => night && confirmed.has(p.row.s.id);
  const roomy = (p: Spot) => {
    const [x, y] = p.lit ?? [p.x, p.y];
    const others = [
      ...spots.filter((q) => q !== p).map((q) => q.lit ?? [q.x, q.y]),
      [center.x - venueWidth / 2, center.y + 28],
      [center.x + venueWidth / 2, center.y + 28],
      ...(station ? [[station.x, station.y]] : []),
    ];
    return y > 76 && others.every(([a, b]) => Math.hypot(a - x, b - y) >= 75);
  };
  const pinProps = ({ row: { s, count } }: Spot) => ({
    className: "finderPin",
    role: "button",
    tabIndex: searching ? -1 : 0,
    "aria-label": `${s.name} ${count}명 ${confirmed.has(s.id) ? "확정" : "배정"}, 상세 보기`,
    onClick: () => {
      if (!searching) open("매장 상세", s);
    },
    onKeyDown: (ev: KeyboardEvent) => {
      if (searching || (ev.key !== "Enter" && ev.key !== " ")) return;
      ev.preventDefault();
      open("매장 상세", s);
    },
  });
  return (
    <section
      ref={root}
      className={
        "panel finder" +
        (searching ? " searching" : "") +
        (night ? " finderNight" : "")
      }
      aria-busy={searching}
    >
      <svg
        className="finderMap"
        viewBox="62 0 540 512"
        role="group"
        aria-label={`${venue} 주변 매장과 배정 인원`}
      >
        <defs>
          <radialGradient id="finderGlow">
            <stop stopColor="#ffd84a" stopOpacity=".75" />
            <stop offset=".45" stopColor="#ffb52e" stopOpacity=".28" />
            <stop offset="1" stopColor="#ffb52e" stopOpacity="0" />
          </radialGradient>
        </defs>
        {rings.map((m, i) => (
          <circle
            key={m}
            className="finderRing"
            data-outer={i > 0}
            cx={center.x}
            cy={center.y}
            r={m * scale}
            fill={i ? "none" : "#e7e3fa"}
            stroke="#cfc8f0"
            strokeDasharray="5 6"
          />
        ))}
        {ringLabels.map((r) => (
          <text key={r.text} className="finderMeter" x={r.x} y={r.y}>
            {r.text}
          </text>
        ))}
        {station && (
          <g
            className="finderStation"
            transform={`translate(${station.x - 4} ${station.y})`}
          >
            <rect
              x="-42"
              y="-14"
              width="84"
              height="28"
              rx="14"
              fill="#fff"
              stroke="#0b8a69"
              strokeWidth="2"
            />
            <text y="5" textAnchor="middle" fontSize="15" fill="#0b8a69">
              성수역
            </text>
          </g>
        )}
        {searching &&
          spots.map((p) => (
            <circle
              key={p.row.s.id}
              className="finderHeat"
              cx={p.x}
              cy={p.y}
              r={14 + p.row.crowd * 34}
              fill={p.row.type.color}
              opacity="0"
            />
          ))}
        {searching &&
          trips.map((_, i) => (
            <g key={i} className="finderWalker">
              <g style={{ animationDelay: -(i % 7) * 0.08 + "s" }}>
                <path
                  d="M-5.5 10v-6a5.5 5.5 0 0 1 11 0v6z"
                  fill={shirts[i % 6]}
                  stroke={ink}
                  strokeWidth="1.4"
                />
                <circle
                  cy="-5"
                  r="4.6"
                  fill={skins[i % 3]}
                  stroke={ink}
                  strokeWidth="1.4"
                />
                <path
                  d="M-4.6-6a4.6 4.6 0 0 1 9.2 0q-4.6-2.5-9.2 0z"
                  fill={ink}
                />
              </g>
            </g>
          ))}
        <g
          className="finderVenue"
          transform={`translate(${center.x} ${center.y})`}
        >
          <circle r="9" fill={ink} stroke="#fff" strokeWidth="3" />
          <rect
            x={-venueWidth / 2}
            y="14"
            width={venueWidth}
            height="28"
            rx="9"
            fill={ink}
          />
          <text y="33" textAnchor="middle" fontSize="15" fill="#fff">
            {venueLabel}
          </text>
        </g>
        {spots.map((p, i) => {
          const s = p.row.s,
            n = searching ? (landed[i] ?? 0) : p.row.count;
          if (lit(p)) return null;
          return (
            <g key={s.id} {...pinProps(p)}>
              <circle
                cx={p.x}
                cy={p.y}
                r={radius(n)}
                fill={p.row.type.color}
                stroke="#fff"
                strokeWidth="3"
              />
              <text className="finderCount" x={p.x} y={p.y + 6}>
                {n || ""}
              </text>
              <text
                className="finderName"
                x={p.x + p.tx}
                y={p.y + p.ty}
                textAnchor={p.anchor}
              >
                {shortName(s)}
              </text>
            </g>
          );
        })}
        {spots.filter(lit).map((p) => (
          <g key={p.row.s.id} {...pinProps(p)}>
            <Shopfront spot={p} big={roomy(p)} />
          </g>
        ))}
      </svg>
      {searching ? (
        <div className="finderSide finderWait">
          <h2>{f.people}명이 문제없이 이용할 매장을 찾고 있어요</h2>
          <p role="status">
            <span key={step}>{f.steps[step]}</span>
          </p>
          <div className="finderTicks" aria-hidden="true">
            {f.steps.map((s, i) => (
              <i key={s} data-on={i <= step} />
            ))}
          </div>
          <button className="link" onClick={() => find("")}>
            바로 보기
            <ArrowRight />
          </button>
        </div>
      ) : (
        <div className={"finderSide" + (revealed ? " revealed" : "")}>
          <div style={{ "--i": 0 } as CSSProperties}>
            <div className="between">
              <h2>
                <span>{f.title[0]} </span>
                <span>{f.title[1]}</span>
              </h2>
              <button
                className="icon"
                title="다시 찾기"
                aria-label="다시 찾기"
                onClick={() => find(e.id)}
              >
                <RotateCcw />
              </button>
            </div>
            <p>{f.summary}</p>
          </div>
          {f.groups.map((g, i) => (
            <div
              className="finderGroup"
              key={g.name}
              style={{ "--i": i + 1 } as CSSProperties}
            >
              <h3>
                <i style={{ background: g.color }} />
                {g.name}
                <span>{g.rows.length}곳</span>
                <b>{g.count}명 배정</b>
              </h3>
              <small>
                {g.reason} {g.sales}
              </small>
              <div>
                {g.rows.map(({ s, count }) => (
                  <button
                    key={s.id}
                    className={confirmed.has(s.id) ? "lit" : undefined}
                    onClick={() => open("매장 상세", s)}
                  >
                    {shortName(s)} <b>{count}명</b>
                    {confirmed.has(s.id) && <em>확정</em>}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div
            className="finderAction"
            style={{ "--i": f.groups.length + 1 } as CSSProperties}
          >
            {f.pending > 0 ? (
              <button
                className="btn primary full"
                disabled={busy}
                onClick={() =>
                  run("sendPlan", {}, `${f.pending}곳에 제안을 보냈어요.`)
                }
              >
                <Send />
                {f.pending}곳에 제안 보내기
              </button>
            ) : (
              deals.length > 0 && (
                <button
                  className="btn soft full"
                  onClick={() => go("운영 현황")}
                >
                  <span aria-live="polite">
                    {confirmed.size > 0 && `${confirmed.size}곳 확정, `}
                    {waiting}곳 답변 대기
                  </span>
                  <ArrowRight />
                </button>
              )
            )}
          </div>
        </div>
      )}
      <small className="finderSource">
        서울 열린데이터광장 {seoulMeta.citydata.name}({seoulMeta.citydata.id}
        {e.liveMarket
          ? `, ${e.liveMarket.capturedAt}`
          : `, ${seoulMeta.citydata.collectedFrom.slice(0, 16).replace("T", " ")}~${seoulMeta.citydata.lastUpdated.slice(11, 16)} 수집`}
        ), {seoulMeta.sales.name}({seoulMeta.sales.id},{" "}
        {seoulMeta.sales.quarter}). 한산한 정도는 동네와 업종 단위로 추정한
        값입니다.
      </small>
    </section>
  );
}
