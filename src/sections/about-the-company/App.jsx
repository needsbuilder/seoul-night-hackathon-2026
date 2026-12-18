"use client";

import Link from "next/link";

const DATASETS = [
  "OA-21285 실시간 도시데이터",
  "OA-15572 상권 추정매출",
  "OA-18655 성동구 음식점 인허가",
  "OA-15492 지하철 첫차·막차",
  "OA-15493 따릉이 실시간 대여",
  "OA-23016 생활인구 250m",
];

function AlleyNetworkGraphic() {
  return (
    <svg
      className="about__graphic"
      viewBox="0 0 280 230"
      fill="none"
      aria-hidden="true"
    >
      {/* Subtle geometric street grid lines */}
      <path
        d="M28 54H252M28 114H252M28 174H252M78 24V206M144 24V206M210 24V206"
        stroke="#e2ddd9"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />
      {/* Connecting 1st -> 2nd -> 3rd alley wireframe route */}
      <path
        d="M52 174L114 96L178 134L228 62"
        stroke="#bdb4ae"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M114 96L144 46L228 62"
        stroke="#d8d1cc"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M52 174L144 188L178 134"
        stroke="#d8d1cc"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Nodes */}
      <circle cx="52" cy="174" r="10" fill="#ffffff" stroke="#b5aba4" strokeWidth="2" />
      <circle cx="52" cy="174" r="4" fill="#212123" />

      <circle cx="114" cy="96" r="12" fill="#ffffff" stroke="#999ef8" strokeWidth="2.2" />
      <circle cx="114" cy="96" r="5" fill="#555dff" />

      <circle cx="178" cy="134" r="10" fill="#ffffff" stroke="#b5aba4" strokeWidth="2" />
      <circle cx="178" cy="134" r="4" fill="#212123" />

      <circle cx="228" cy="62" r="14" fill="#ffffff" stroke="#f2b27a" strokeWidth="2.4" />
      <circle cx="228" cy="62" r="6" fill="#f7bd2f" />

      <circle cx="144" cy="46" r="5" fill="#e6dfd9" />
      <circle cx="144" cy="188" r="5" fill="#e6dfd9" />
    </svg>
  );
}

export default function AboutTheCompany() {
  return (
    <div className="about-shell">
      <section id="about" className="about" aria-labelledby="about-title">
        <div className="about__card">
          <div className="about__text">
            <h3 id="about-title" className="about__title">
              서울 열린데이터로
              <br />
              검증합니다
            </h3>
            <p className="about__blurb">
              성수카페거리(POI068)와 뚝섬역(POI025) 실시간 도시데이터를 포함한 서울 열린데이터 6종을 서버에서 직접 호출·캐시해, 상인회장 계획과 아침 결산서의 근거로 투명하게 보여줍니다.
            </p>
            <div className="dataset-chips">
              {DATASETS.map((item) => (
                <span key={item} className="dataset-chip">
                  {item}
                </span>
              ))}
            </div>
            <Link className="about__cta" href="/stage">
              관제 화면에서 실시간 데이터 보기
            </Link>
          </div>
          <AlleyNetworkGraphic />
        </div>
      </section>
    </div>
  );
}
