import { type Shop } from "@/lib/market";
export function Night() {
  return (
    <svg className="night" aria-hidden="true" viewBox="0 0 260 166" fill="none">
      <defs>
        <linearGradient id="lit" x2="0" y2="1">
          <stop stopColor="#ffdb90" />
          <stop offset="1" stopColor="#ff9567" />
        </linearGradient>
        <linearGradient id="fade">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".5" stopColor="white" />
        </linearGradient>
        <mask id="edge">
          <rect width="260" height="166" fill="url(#fade)" />
        </mask>
        <pattern width="13" height="15" patternUnits="userSpaceOnUse" id="win">
          <path d="M4 2v7" stroke="#b4a0ff" strokeWidth="4" />
        </pattern>
      </defs>
      <g mask="url(#edge)">
        <path
          d="M0 166v-35h50V94h17V75h19v45h14V81h18V68h28v44h19V51h25v62h36V65h35v101"
          fill="#b4a2ff"
          opacity=".38"
        />
        <path d="M24 166v-42h47v-17h26V94h32v50h97V73h34v93" fill="#5541b6" />
        <path
          d="M72 116h20v40H72zM101 99h25v56h-25zm131-20h28v73h-28z"
          fill="url(#win)"
          opacity=".8"
        />
      </g>
      <path d="M177 16a15 15 0 1 0 14 21 17 17 0 0 1-14-21" fill="#fff0c3" />
      {[
        [88, 41],
        [134, 21],
        [205, 53],
        [235, 18],
        [156, 52],
        [70, 82],
        [222, 33],
      ].map(([x, y], i) => (
        <path
          key={x}
          transform={
            "translate(" +
            x +
            " " +
            y +
            ") scale(" +
            (i % 2 ? 0.55 : 0.93) +
            ")"
          }
          d="M0-5Q0 0 5 0Q0 0 0 5Q0 0-5 0Q0 0 0-5"
          fill="#fff"
        />
      ))}
      <path d="M121 166v-48h28V82l45-15 45 15v84" fill="#342877" />
      <path d="M154 85h80v81h-80z" fill="#a06bde" />
      <path
        d="M160 112h42v42h-42zm47 0h21v54h-21z"
        fill="url(#lit)"
        stroke="#3c286f"
        strokeWidth="4"
      />
      <path
        d="M174 114v40m14 0v-40m-29 18h43m5 11h22"
        stroke="#6b4068"
        strokeWidth="2"
      />
      <rect
        x="163"
        y="70"
        width="62"
        height="17"
        rx="4"
        fill="#342977"
        stroke="#c49df5"
        strokeWidth="2"
      />
      <path
        d="M175 78h7m4 0h4m5 0h9m4 0h6"
        stroke="#ffd990"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={i}
          d={
            "M" +
            (153 + i * 10.25) +
            " 91h10.25l" +
            (i - 3) +
            " 12v4a5.7 5.7 0 0 1-11.4 0v-4Z"
          }
          fill={i % 2 ? "#ff805e" : "#ffeac7"}
        />
      ))}
      <path d="M94 83Q169 117 270 39" stroke="#31286a" strokeWidth="1.5" />
      {[
        [108, 89],
        [125, 92],
        [144, 92],
        [164, 91],
        [184, 86],
        [203, 80],
        [220, 73],
        [238, 64],
        [255, 53],
      ].map(([x, y]) => (
        <g key={x}>
          <path d={"M" + x + " " + (y - 2) + "v6"} stroke="#48316a" />
          <circle cx={x} cy={y + 5} r="5" fill="#ffb56a" opacity=".38" />
          <circle cx={x} cy={y + 5} r="2.8" fill="#fff4ae" />
        </g>
      ))}
      <path d="M120 166v-58h16" stroke="#30256f" strokeWidth="4" />
      <path d="M127 116l5-9h7l5 9" fill="#392d7d" />
      <circle cx="135" cy="118" r="4" fill="#fff5b8" />
      <path
        d="M92 166q-3-13 11-12c-3-21 17-17 17-6q18-9 17 9 11-3 14 9m75 0q-2-14 10-12-6-20 7-21 7-18 18-11v44"
        fill="#353078"
      />
      <path
        d="M133 166l4-22h16l4 22"
        fill="#473683"
        stroke="#e1acf7"
        strokeWidth="2"
      />
      <path d="M140 150h10m-11 4h9" stroke="white" strokeWidth="1.5" />
    </svg>
  );
}
export function Dish({ shop: s }: { shop: Shop }) {
  const cat = s.info?.category || s.kind;
  const meat = cat === "고깃집",
    fish = cat === "이자카야",
    noodle = cat.includes("라멘"),
    western = cat === "양식",
    cafe = cat.includes("카페");
  return (
    <svg aria-hidden="true" viewBox="0 0 54 54" className="dish">
      <rect
        width="54"
        height="54"
        rx="14"
        fill={
          meat
            ? "#ffebe0"
            : fish
              ? "#e3edfc"
              : cafe
                ? "#f9e8f2"
                : western
                  ? "#eae6ff"
                  : noodle
                    ? "#ffeecd"
                    : "#def2eb"
        }
      />
      <ellipse cx="27" cy="40" rx="16" ry="3" fill="#24172c" opacity=".12" />
      {meat ? (
        <g transform={"rotate(" + (s.distance % 2 ? -25 : 25) + " 27 27)"}>
          <circle cx="27" cy="27" r="17" fill="#463b47" />
          <circle cx="27" cy="27" r="15" fill="#685852" stroke="#aaa095" />
          {[16, 23, 30].map((y) => (
            <g key={y}>
              <rect x="15" y={y} width="24" height="6" rx="2" fill="#ed8650" />
              <path
                d={"M16 " + (y + 2) + "h22"}
                stroke="#ffe3ae"
                strokeWidth="2"
              />
              <path
                d={"M19 " + y + "v6m8-6v6m7-6v6"}
                stroke="#b35536"
                strokeWidth="1.4"
              />
            </g>
          ))}
          <path d="M28 36q2-7 11-4-2 8-11 4" fill="#91c160" />
        </g>
      ) : fish ? (
        <g transform="rotate(-20 27 27)">
          <rect x="7" y="16" width="40" height="23" rx="6" fill="#425279" />
          {[11, 23, 35].map((x) => (
            <g key={x}>
              <rect x={x} y="23" width="9" height="13" rx="4" fill="white" />
              <rect
                x={x - 1}
                y="18"
                width="11"
                height="14"
                rx="3"
                fill="#fa8855"
              />
              <path
                d={"M" + x + " 24l8-5m-7 10 8-5"}
                stroke="#ffcc9a"
                strokeWidth="2"
              />
            </g>
          ))}
        </g>
      ) : cafe ? (
        <g>
          <ellipse cx="26" cy="39" rx="17" ry="4" fill="#fff" />
          <path
            d="M37 25q9-1 8 5t-11 5"
            fill="none"
            stroke="#8f2f6f"
            strokeWidth="3"
          />
          <path d="M12 22h27q0 12-6 16H18q-6-4-6-16" fill="#b5368a" />
          <ellipse cx="25.5" cy="22" rx="13.5" ry="4" fill="#fff" />
          <ellipse cx="25.5" cy="22" rx="11" ry="2.8" fill="#6b4030" />
          <path
            d="M21 15q-3-3 0-6m9 6q-3-3 0-6"
            fill="none"
            stroke="#d9a3c6"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      ) : western ? (
        <g>
          <circle cx="27" cy="27" r="18" fill="white" />
          <circle cx="27" cy="27" r="15" fill="#d5813f" />
          <circle cx="27" cy="27" r="12" fill="#ffd477" />
          {[0, 72, 144, 216, 288].map((r) => (
            <circle
              key={r}
              cx="27"
              cy="19"
              r="3"
              fill="#d95740"
              transform={"rotate(" + r + " 27 27)"}
            />
          ))}
        </g>
      ) : (
        <g>
          <path
            d="M10 24q2 14 13 16h8q11-2 13-16"
            fill={noodle ? "#bb5143" : "#41515d"}
          />
          <ellipse cx="27" cy="24" rx="17" ry="10" fill="#fff" />
          <ellipse
            cx="27"
            cy="24"
            rx="15"
            ry="8"
            fill={noodle ? "#cf763e" : "#efd3a1"}
          />
          <path
            d="M16 23q2-6 9-1m-8 4q6-6 10 0m-7 2q4-3 7 0"
            stroke="#fff1c1"
            strokeWidth="2"
            fill="none"
          />
          <circle cx="33" cy="21" r="6" fill="#fff" />
          <circle cx="33" cy="21" r="3" fill="#ffae29" />
          <path
            d="M23 16l4 4m2 6 2 3m3-3 3 2m-19-9 4 2"
            stroke="#4f9954"
            strokeWidth="3"
          />
        </g>
      )}
    </svg>
  );
}
