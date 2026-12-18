"use client";

import { useEffect, useRef } from 'react';

const LEFT_AVATAR =
  'https://assets.21st.dev/42nd/studio/b949bb18bc07646cf2ebb669bb10aece57cfd2443ad119a3096b30f05cbe7801/assets/69f1edea86495efae954dfd4_escalation-caller-agent-icon.png';
const RIGHT_AVATAR =
  'https://assets.21st.dev/42nd/studio/b949bb18bc07646cf2ebb669bb10aece57cfd2443ad119a3096b30f05cbe7801/assets/69f1edea86495efae954dfd0_ticket-resolver-agent-icon.png';

function reveal(el, delay, duration, y = 20, kind = 'card') {
  const frames = Array.from({ length: 61 }, (_, i) => {
    const t = i / 60;
    const v =
      kind === 'card'
        ? 1 + 2.5 * (t - 1) ** 3 + 1.5 * (t - 1) ** 2
        : kind === 'divider'
          ? 1 - (1 - t) ** 3
          : kind === 'line'
            ? t
            : t < 0.5
              ? 2 * t * t
              : 1 - (-2 * t + 2) ** 2 / 2;
    return kind === 'path'
      ? { strokeDashoffset: 458 * (1 - v), offset: t }
      : kind === 'line' || kind === 'divider'
        ? { transform: `scaleY(${v})`, opacity: 1, offset: t }
        : {
            opacity: Math.max(0, Math.min(v, 1)),
            transform: `translateY(${y * (1 - v)}px) scale(${0.95 + 0.05 * v})`,
            offset: t,
          };
  });
  return el.animate(frames, { duration: (duration * 1000) / 1.25, delay: (delay * 1000) / 1.25, fill: 'both', easing: 'linear' });
}

function Workflow() {
  const ref = useRef(null);

  useEffect(() => {
    let played = false;
    const animations = [];
    const el = ref.current;
    if (!el) return;
    const target = el.querySelector('.created');
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !played) {
          played = true;
          const play = (s, d, dur, y = 20, k = 'card') =>
            el.querySelectorAll(s).forEach((node) => animations.push(reveal(node, d, dur, y, k)));
          play('.created', 0, 0.55, 28);
          play('.first-line', 0.35, 0.28, 0, 'divider');
          play('.wf-check-wrap', 0.42, 0.55, 28);
          play('.branches path', 0.85, 0.65, 0, 'path');
          play('.choice', 1.45, 0.45);
          play('.column-line', 1.7, 1.6, 0, 'line');
          play('.notify', 2.05, 0.45);
          play('.integration', 2.45, 0.45);
          play('.agent-gradient-back', 2.85, 0.55);
          play('.agent-card', 2.85, 0.45);
          play('.plus-btn', 3.25, 0.45);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -15% 0px', threshold: 0 }
    );
    observer.observe(target);
    return () => {
      observer.disconnect();
      animations.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <div
      className="workflow"
      ref={ref}
      role="img"
      aria-label="사장님 조건 회신이 도착하면 AI가 예산과 동선을 분석해 조건부 수락 시 노출 시간을 자동 조정하고, 거절 시 대체 가게를 즉시 섭외합니다."
    >
      <div className="wf-node created enter">
        <span className="wf-top-badge" aria-hidden="true">
          ⚡
        </span>
        <span className="wf-icon" aria-hidden="true">
          💬
        </span>
        <span>사장님 회신 도착 (&quot;22시 이후만 가능&quot;)</span>
      </div>

      <div className="first-line" />

      <div className="wf-check-wrap enter">
        <div className="wf-check-back" aria-hidden="true" />
        <div className="wf-node check">
          <span className="wf-top-badge violet" aria-hidden="true">
            <span>⑂</span>
          </span>
          <span className="wf-icon spark" aria-hidden="true">
            ✦
          </span>
          <span>예산·동선 영향도 AI 분석</span>
        </div>
      </div>

      <svg className="branches" viewBox="0 0 401 44" fill="none" aria-hidden="true">
        <path
          d="M200.5 0V3.49986M200.5 3.49986C200.5 11.7841 193.784 18.4999 185.5 18.4999H15.5C7.21573 18.4999 .5 25.2156 .5 33.4999V43.4999M200.5 3.49986C200.5 11.7841 207.216 18.4999 215.5 18.4999H385.5C393.784 18.4999 400.5 25.2156 400.5 33.4999V43.4999"
          stroke="currentColor"
        />
      </svg>

      <div className="columns">
        <div className="column">
          <div className="column-line" />
          <div className="choice enter">조건부 수락</div>
          <div className="wf-node step notify enter">
            <span className="wf-icon" aria-hidden="true">
              🕒
            </span>
            <span>노출 시간 22:00~ 자동 조정</span>
          </div>
          <div className="wf-node step integration enter">
            <span className="wf-icon" aria-hidden="true">
              🗺️
            </span>
            <span>손님 QR 추천 카드 즉시 갱신</span>
          </div>
          <div className="left-agent">
            <div className="agent-gradient-back enter" aria-hidden="true" />
            <div className="wf-node agent-card left enter">
              <img className="avatar" src={LEFT_AVATAR} alt="" />
              <span>조건 협상 에이전트</span>
            </div>
          </div>
          <div className="plus-btn enter" aria-hidden="true">
            +
          </div>
        </div>

        <div className="column">
          <div className="column-line" />
          <div className="choice enter">거절·만석</div>
          <div className="wf-node step notify enter">
            <span className="wf-icon" aria-hidden="true">
              🔎
            </span>
            <span>도보 3분 내 대체 후보 탐색</span>
          </div>
          <div className="wf-node step integration enter">
            <span className="wf-icon" aria-hidden="true">
              📍
            </span>
            <span>관제 지도 동선·판단 로그 반영</span>
          </div>
          <div className="wf-node agent-card enter">
            <img className="avatar" src={RIGHT_AVATAR} alt="" />
            <span>대체 섭외 에이전트</span>
          </div>
          <div className="plus-btn enter" aria-hidden="true">
            +
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div id="workflow">
      <section className="workflows-section" aria-label="야간 상권 오케스트레이션">
        <div className="heading">
          <div className="tagline">야간 상권 오케스트레이션</div>
          <h2>골목의 밤을 잇다</h2>
          <div className="subtitle">
            <span className="people">상인과 손님</span> 그리고 <span className="agents">에이전트</span> 의 연결
          </div>
          <div className="spacer" />
          <a className="cta" href="/stage">
            관제 화면에서 보기
            <svg viewBox="0 0 12 10" width="12" height="10" aria-hidden="true">
              <path
                d="M7.03.22a.75.75 0 0 0-1.06 1.06L8.94 4.25H1a.75.75 0 0 0 0 1.5h7.94L5.97 8.72a.75.75 0 0 0 1.06 1.06l4.6-4.6a.25.25 0 0 0 0-.36Z"
                fill="currentColor"
              />
            </svg>
          </a>
        </div>
        <Workflow />
      </section>
    </div>
  );
}
