"use client";

import { useEffect, useRef } from 'react';

const clamp = (x) => Math.max(0, Math.min(1, x));

const cards = [
  {
    name: '연동 데이터',
    type: 'integrations',
    render: () => (
      <>
        <div className="card-kicker">실시간 연동 소스</div>
        <div className="int-row">
          <span className="int-pill accent">열린데이터</span>
          <span className="int-pill">카카오맵</span>
          <span className="int-pill">따릉이</span>
          <span className="int-pill">+2종</span>
        </div>
      </>
    ),
  },
  {
    name: '순증 대시보드',
    type: 'dashboards',
    render: () => (
      <>
        <div className="card-kicker">추정 순증 매출</div>
        <div className="dash-num">₩1,840,000</div>
        <div className="dash-bars" aria-hidden="true">
          <span style={{ height: '42%' }} />
          <span style={{ height: '74%' }} />
          <span style={{ height: '58%' }} />
          <span style={{ height: '92%' }} />
          <span style={{ height: '84%' }} />
        </div>
      </>
    ),
  },
  {
    name: '사장님 협상 대화',
    type: 'conversations',
    render: () => (
      <>
        <div className="card-kicker">사장님 QR 채팅</div>
        <div className="chat-bubble in">22시 이후 방문 손님만 가능해요.</div>
        <div className="chat-bubble out">반영 완료! 21시 구간은 대체 가게를 연결합니다.</div>
      </>
    ),
  },
  {
    name: '오늘의 기획 근거',
    type: 'docs',
    render: () => (
      <>
        <div className="card-kicker">오늘의 계획 · 근거 3줄</div>
        <div className="doc-list">
          <div className="doc-item">
            <span className="doc-check">✓</span>한산 업종 2곳 집중 배정
          </div>
          <div className="doc-item">
            <span className="doc-check">✓</span>예산 50만 원 한도 자동 잠금
          </div>
          <div className="doc-item">
            <span className="doc-check">✓</span>21시 혼잡도 재평가 예약
          </div>
        </div>
      </>
    ),
  },
  {
    name: '열린데이터 스냅샷',
    type: 'files',
    render: () => (
      <>
        <div className="card-kicker">서울 열린데이터</div>
        <div className="file-row">
          <span className="file-tag">API</span>생활인구_250m.json
        </div>
        <div className="file-row">
          <span className="file-tag v">LIVE</span>성수_도시데이터.api
        </div>
        <div className="file-row">
          <span className="file-tag">CSV</span>상권_추정매출.csv
        </div>
      </>
    ),
  },
  {
    name: '실시간 판단 기록',
    type: 'data',
    render: () => (
      <>
        <div className="card-kicker">판단 근거 로그</div>
        <div className="record-row">
          <span>18:30 캠페인 기획</span>
          <span className="rec-dot">승인</span>
        </div>
        <div className="record-row">
          <span>19:45 대체 가게 섭외</span>
          <span className="rec-dot v">협상</span>
        </div>
        <div className="record-row">
          <span>21:00 3차 동선 연장</span>
          <span className="rec-dot a">조정</span>
        </div>
      </>
    ),
  },
  {
    name: '관제 업데이트',
    type: 'updates',
    render: () => (
      <>
        <div className="card-kicker">21시 관제 알림</div>
        <div className="update-text">
          <b>@성수카페거리</b> 혼잡도 여유 전환 확인. 2차·3차 추천 우선순위를 자동 조정했습니다.
        </div>
      </>
    ),
  },
];

export default function App() {
  const section = useRef(null);
  const track = useRef(null);
  const heading = useRef(null);
  const agent = useRef(null);
  const before = useRef(null);
  const after = useRef(null);
  const items = useRef([]);

  useEffect(() => {
    let frame = null;
    let progress = 0;
    let from = 0;
    let target = 0;
    let start = 0;
    let distances = [];

    const paint = (p) => {
      if (!heading.current || !agent.current || !before.current || !after.current) return;
      const h = clamp(p / 0.6) ** 3;
      heading.current.style.transform = `translateY(${-120 * h}%)`;
      heading.current.style.opacity = String(1 - h);
      agent.current.style.transform = `scale(${1 + 0.1 * (1 - (1 - p) ** 3)})`;
      let f = clamp((p - 0.4) / 0.4);
      f = f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) ** 2;
      before.current.style.opacity = String(1 - f);
      after.current.style.opacity = String(f);
      items.current.forEach((el, i) => {
        if (!el) return;
        const q = clamp((p - (0.1 + i * 0.03)) / 0.7) ** 3;
        const d = distances[i] || [0, 0];
        el.style.transform = `translate(${d[0] * q}px,${d[1] * q}px) scale(${1 - 0.9 * q})`;
        el.style.opacity = String(1 - q);
      });
    };

    const measure = () => {
      const a = agent.current;
      if (!a) return;
      distances = items.current.map((e) =>
        e
          ? [
              a.offsetLeft + a.offsetWidth / 2 - e.offsetLeft - e.offsetWidth / 2,
              a.offsetTop + a.offsetHeight / 2 - e.offsetTop - e.offsetHeight / 2,
            ]
          : [0, 0]
      );
      onScroll();
      paint(progress);
    };

    const tick = (now) => {
      const t = clamp((now - start) / 900);
      progress = from + (target - from) * (1 - (1 - t) ** 3);
      paint(progress);
      if (t < 1) frame = requestAnimationFrame(tick);
      else frame = null;
    };

    function onScroll() {
      if (!track.current) return;
      const top = track.current.getBoundingClientRect().top + window.scrollY;
      const next = clamp((window.scrollY - top) / (window.innerHeight * 1.25));
      if (next === target) return;
      from = progress;
      target = next;
      start = performance.now();
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
    }

    const ro = new ResizeObserver(measure);
    if (section.current) ro.observe(section.current);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    document.fonts?.ready?.then(measure);
    measure();

    return () => {
      ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <div id="context">
      <section className="context-section" ref={section} aria-labelledby="context-title">
        <div className="heading-container">
          <div className="context-heading" ref={heading}>
            <h2 id="context-title">
              맥락을 읽고
              <br />
              움직이는 AI
            </h2>
            <div className="subtitle">
              <p>
                <strong>골목 에이전트의 정확도는 현장 맥락에서 나옵니다. </strong>서울 열린데이터, 사장님 조건, 손님
                이동 기록을 먼저 읽은 뒤 근거와 함께 움직입니다.
              </p>
              <a className="get-started" href="/chair">
                상인회장 화면 열기{' '}
                <svg width="12" height="10" viewBox="0 0 12 10" aria-hidden="true">
                  <path
                    d="M6.5.75 10.75 5 6.5 9.25M10.5 5H.75"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="context-track" ref={track}>
          <div className="context-stage">
            <div className="animation-area">
              <div className="agent" ref={agent}>
                <img
                  ref={before}
                  src="https://assets.21st.dev/42nd/studio/88ade5316eced06aa2fb147f0dec8a5d4eddcd84c47c8ce558c59180024aed8f/assets/hp-context-agent-before.avif"
                  alt="상권 맥락을 학습하는 골목 매니저 에이전트"
                />
                <img
                  ref={after}
                  className="agent-color"
                  src="https://assets.21st.dev/42nd/studio/88ade5316eced06aa2fb147f0dec8a5d4eddcd84c47c8ce558c59180024aed8f/assets/hp-context-agent-after.avif"
                  alt=""
                />
              </div>
              {cards.map((c, i) => (
                <div
                  key={c.name}
                  ref={(el) => {
                    items.current[i] = el;
                  }}
                  className={'context-card ' + c.type}
                >
                  {c.render()}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
