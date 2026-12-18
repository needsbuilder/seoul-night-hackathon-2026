"use client";

import { useState, useRef, useLayoutEffect } from 'react';

const cards = [
  {
    color: 'black',
    quote: (
      <>
        사장님이 거절하거나 <span>시간 조건을 달아도</span> AI가 <span>즉시 대체 가게</span>를 찾아 연결합니다.
      </>
    ),
    attribution: '- 사장님 QR 협상 에이전트 · GPT-6.3 Astra',
    visual: {
      theme: 'dark',
      kicker: '사장님 QR 웹 채팅',
      pill: '실시간 협상',
      title: '거절 발생 시 10초 내 대체 매칭',
      rows: [
        ['뚝섬 꼬치구이', '만석 거절 회신'],
        ['AI 대체 탐색', '도보 3분 후보 추출'],
        ['연무장 와인바', '2차 혜택 즉시 확정'],
      ],
      foot: '모든 협상 판단 근거 3줄 자동 기록',
    },
  },
  {
    color: 'pink',
    tag: '상권 체류 동선',
    value: '3단계',
    subtitle: '1차에서 2차·3차로 이어지는 야간 연쇄 소비 구조',
    href: '/guest/store-1',
    linkLabel: '손님 화면 체험',
    visual: {
      theme: 'light',
      kicker: '성수 골목 릴레이',
      pill: 'QR 방문 인증',
      title: '1차 식사 → 2차 주점 → 3차 심야',
      rows: [
        ['1차 식사 QR', '주변 2차 추천 2곳'],
        ['2차 주점 인증', '즉시 혜택 + 3차 안내'],
        ['귀가 정보 결합', '성수역 막차 · 따릉이'],
      ],
      foot: '앱 설치 없이 모바일 브라우저 즉시 실행',
    },
  },
  {
    color: 'lilac',
    tag: '상권 이탈 방지',
    value: '10만·20만',
    subtitle: '당일 누적 소비 구간별 골목 체류 페이백 리워드',
    href: '/guest/store-1',
    linkLabel: '체류 페이백 보기',
    visual: {
      theme: 'light',
      kicker: '체류 리워드 설계',
      pill: 'POS 없이 운영',
      title: '타 상권 이동을 막는 누적 페이백',
      rows: [
        ['누적 10만 원', '5,000원 골목 페이백'],
        ['누적 20만 원', '15,000원 추가 리워드'],
        ['예산 보호 장치', '상인회 50만 한도 잠금'],
      ],
      foot: 'QR 방문 인증과 영수증 금액 입력만으로 검증',
    },
  },
  {
    color: 'black',
    quote: (
      <>
        상인회는 목표와 예산만 정하고, <span>기획·협상·결산</span>은 모두 <span>근거 3줄과 함께</span> 기록됩니다.
      </>
    ),
    attribution: '- 상인회장 승인 워크플로 · 예산 50만 원 한도',
    visual: {
      theme: 'night',
      kicker: '상인회장 승인 보드',
      pill: 'Human-in-the-loop',
      title: '승인 전 실행 없는 투명한 AI',
      rows: [
        ['목표·예산 입력', '2차 손님 증대 · 50만 원'],
        ['열린데이터 분석', '한산 업종 2곳 근거 제시'],
        ['승인 버튼 클릭', '가게 섭외 · QR 동선 가동'],
      ],
      foot: '예산 초과·무단 집행을 원천 차단',
    },
  },
  {
    color: 'yellow',
    tag: '서울 열린데이터',
    value: '5종',
    subtitle: '생활인구·실시간 도시데이터·추정매출·따릉이·막차 결합',
    visual: {
      theme: 'light',
      kicker: '공공데이터 서버 프록시',
      pill: '5분 캐시',
      title: '성수카페거리·뚝섬역 실시간 수집',
      rows: [
        ['생활인구 250m', 'OA-23016 격자 집계'],
        ['실시간 도시데이터', '혼잡도·상권 업종 현황'],
        ['금요일 밤 재생', '시계열 스냅샷 재현 지원'],
      ],
      foot: 'HTTP 전용 Open API를 서버에서 안전하게 호출',
    },
  },
  {
    color: 'purple',
    tag: '21시 실시간 관제',
    value: '타임점프',
    subtitle: '혼잡도 변화에 맞춰 21시 이후 동선 변경과 연장 판단',
    href: '/stage',
    linkLabel: '관제 화면 열기',
    visual: {
      theme: 'night',
      kicker: '큰 화면 시연 관제',
      pill: '카카오맵 연동',
      title: '실시간 이동선과 AI 판단 타임라인',
      rows: [
        ['21:00 상황 전환', '혼잡 가게 추천 제외'],
        ['여유 골목 강화', '한산 가게 혜택 가중치+'],
        ['심야 연장 결정', '23시까지 3차 동선 확장'],
      ],
      foot: '심사위원 휴대폰 입력이 관제 지도에 즉시 반영',
    },
  },
  {
    color: 'blue',
    tag: '다음 날 결산',
    value: '1클릭',
    subtitle: '혜택비 1원당 순증 매출 추정 결산서 자동 생성',
    href: '/settlement',
    linkLabel: '결산서 열기',
    visual: {
      theme: 'light',
      kicker: '상인회 제출용 리포트',
      pill: '자동 결산',
      title: '다음 날 아침 바로 확인하는 성과',
      rows: [
        ['집행 예산 집계', '혜택비·페이백 실집행액'],
        ['전환 팀 수 집계', '1차 → 2차 → 3차 이동 기록'],
        ['순증 매출 추정', '혜택비 1원당 효율 산출'],
      ],
      foot: '다음 회차 운영 개선안까지 자동 요약',
    },
  },
];

function Arrow() {
  return (
    <svg width="12" height="10" viewBox="0 0 12 10" fill="none" aria-hidden="true">
      <path
        d="M7.03.22a.75.75 0 0 0-1.06 1.06L8.94 4.25H1a.75.75 0 0 0 0 1.5h7.94L5.97 8.72a.75.75 0 0 0 1.06 1.06l4.6-4.6a.25.25 0 0 0 0-.36L7.03.22Z"
        fill="currentColor"
      />
    </svg>
  );
}

function Quote() {
  return (
    <svg className="quote-icon" viewBox="0 0 80 61" aria-hidden="true">
      <path d="M35.214 14.068c-6.314 1.459-11.883 5.155-15.681 10.4 9.081.841 16.191 8.48 16.191 17.781 0 9.863-7.996 17.859-17.859 17.859S.006 52.112.006 42.249c0-.24.006-.479.016-.717C-.271 32.541 2.385 23.668 7.631 16.29 13.477 8.067 22.134 2.272 31.963 0l3.251 14.068Z" />
      <path d="M79.49 14.067c-6.315 1.459-11.884 5.156-15.681 10.4C72.89 25.309 80 32.947 80 42.248c0 9.863-7.996 17.859-17.859 17.859s-17.859-7.996-17.859-17.859c0-.24.006-.479.016-.717-.293-8.991 2.363-17.864 7.609-25.242C57.753 8.066 66.41 2.271 76.24 0l3.25 14.067Z" />
    </svg>
  );
}

export default function App() {
  const [index, setIndex] = useState(0);
  const [size, setSize] = useState({ step: 768, max: 3984 });
  const [drag, setDrag] = useState(null);
  const track = useRef(null);
  const pointer = useRef(null);
  const moved = useRef(false);

  useLayoutEffect(() => {
    const measure = () => {
      if (!track.current) return;
      const w = track.current.clientWidth;
      const cw = Math.min(736, w);
      setSize({ step: cw + 32, max: Math.max(0, 7 * cw + 6 * 32 - w) });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const offset = Math.min(index * size.step, size.max);
  const release = (e) => {
    if (!pointer.current) return;
    const delta = e.clientX - pointer.current.x;
    pointer.current = null;
    setDrag(null);
    if (Math.abs(delta) > 40) {
      setIndex((i) =>
        Math.max(0, Math.min(6, i + (delta < 0 ? Math.max(1, Math.round(-delta / size.step)) : -Math.max(1, Math.round(delta / size.step)))))
      );
    }
  };

  return (
    <div id="outcomes">
      <section className="customer-outcomes" aria-labelledby="outcomes-heading">
        <div className="container">
          <header>
            <h2 id="outcomes-heading">성수 골목에서 확인하는 야간 성과</h2>
            <a className="contact" href="/settlement">
              결산서 미리보기 <Arrow />
            </a>
          </header>

          <div className="carousel" role="region" aria-roledescription="carousel" aria-label="골목 매니저 핵심 시나리오">
            <div
              className="track"
              ref={track}
              onPointerDown={(e) => {
                if (e.button !== 0 || e.target.closest('a,button')) return;
                moved.current = false;
                pointer.current = { x: e.clientX };
                setDrag(0);
              }}
              onPointerMove={(e) => {
                if (pointer.current) {
                  const d = e.clientX - pointer.current.x;
                  if (Math.abs(d) > 5) {
                    moved.current = true;
                    e.currentTarget.setPointerCapture(e.pointerId);
                  }
                  setDrag(d);
                }
              }}
              onPointerUp={release}
              onPointerCancel={() => {
                pointer.current = null;
                setDrag(null);
              }}
              onClickCapture={(e) => {
                if (moved.current) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            >
              <div
                className="slides"
                style={{
                  transform: `translateX(${-offset + (drag ?? 0)}px)`,
                  transition: drag === null ? 'transform 400ms cubic-bezier(.25,1,.5,1)' : 'none',
                }}
              >
                {cards.map((c, i) => (
                  <article
                    key={i}
                    className={`card ${c.color} ${c.quote ? 'quotation' : ''}`}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${i + 1} / 7`}
                  >
                    <div className="content">
                      {c.quote ? <Quote /> : <div className="tag">{c.tag}</div>}
                      <div className="bottom">
                        {c.quote ? (
                          <>
                            <p>{c.quote}</p>
                            <div className="attribution">{c.attribution}</div>
                          </>
                        ) : (
                          <>
                            <div className="value">{c.value}</div>
                            <div className="subtitle">{c.subtitle}</div>
                            {c.href && (
                              <a className="case-link" href={c.href}>
                                {c.linkLabel} <Arrow />
                              </a>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    <div className="image-wrap">
                      <div className={`visual-panel ${c.visual.theme}`}>
                        <div>
                          <div className="vp-top">
                            <span>{c.visual.kicker}</span>
                            <span className="vp-pill">{c.visual.pill}</span>
                          </div>
                          <div className="vp-title">{c.visual.title}</div>
                          <div className="vp-list">
                            {c.visual.rows.map(([k, v]) => (
                              <div className="vp-row" key={k}>
                                <b>{k}</b>
                                <span className="vp-accent">{v}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="vp-foot">{c.visual.foot}</div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="controls">
              <button type="button" aria-label="이전 카드" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))}>
                <img
                  src="https://assets.21st.dev/42nd/studio/8959445be758525b2ca0d96d4c91cbd9e2f7c731c0079d50eb96b85f42862f0e/assets/66f7bd314e0406042717dcd8_carousel-arrow-next.svg"
                  alt=""
                />
              </button>
              <button type="button" aria-label="다음 카드" disabled={index === 6} onClick={() => setIndex((i) => Math.min(6, i + 1))}>
                <img
                  src="https://assets.21st.dev/42nd/studio/8959445be758525b2ca0d96d4c91cbd9e2f7c731c0079d50eb96b85f42862f0e/assets/66f7bd314e0406042717dcd8_carousel-arrow-next.svg"
                  alt=""
                />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
