"use client";

import { useEffect, useRef, useState } from 'react';
import { departments } from './departments';

function PromptIcons() {
  return (
    <div className="prompt-icons" aria-hidden="true">
      <img
        src="https://assets.21st.dev/42nd/studio/9ee35d839c0bd3e7164d2156ee02302c2b3a2538413bb0badc2163c3f4064767/assets/prompt-icon-0.svg"
        alt=""
      />
      <img
        src="https://assets.21st.dev/42nd/studio/9ee35d839c0bd3e7164d2156ee02302c2b3a2538413bb0badc2163c3f4064767/assets/prompt-icon-1.svg"
        alt=""
      />
      <img
        src="https://assets.21st.dev/42nd/studio/9ee35d839c0bd3e7164d2156ee02302c2b3a2538413bb0badc2163c3f4064767/assets/prompt-icon-2.svg"
        alt=""
      />
    </div>
  );
}

function Portraits({ data }) {
  const [text, setText] = useState(data.prompt);
  const duration = Math.max(0.4, data.prompt.length * 0.022);

  useEffect(() => {
    let start;
    let frame;
    setText('');
    const tick = (t) => {
      if (!start) start = t;
      const elapsed = (t - start) / 1000 - 0.35;
      const count = Math.max(0, Math.min(data.prompt.length, Math.floor((elapsed / duration) * data.prompt.length)));
      setText(data.prompt.slice(0, count));
      if (elapsed < duration) {
        frame = requestAnimationFrame(tick);
      } else {
        setText(data.prompt);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [data, duration]);

  const floatStart = 0.45 + duration * 0.45;

  return (
    <div className="portraits">
      <div className="portrait agent left">
        <img src={data.images[0]} alt={data.leftAgentName} />
        <div className="agent-tag">{data.leftAgentName}</div>
      </div>

      <div className="portrait person">
        <div className="person-inner">
          <img src={data.images[1]} alt={data.name} />
          <div className="prompt">
            <div className="prompt-text">{text}</div>
            <div className="prompt-bottom">
              <PromptIcons />
              <img
                src="https://assets.21st.dev/42nd/studio/9ee35d839c0bd3e7164d2156ee02302c2b3a2538413bb0badc2163c3f4064767/assets/6a2e81289b060f6e073e30ff_Icon-Button.svg"
                alt=""
              />
            </div>
          </div>
        </div>
        <div className="person-name">{data.name}</div>
      </div>

      <div className="portrait agent right">
        <img src={data.images[2]} alt={data.rightAgentName} />
        <div className="agent-tag">{data.rightAgentName}</div>
      </div>

      {data.results.map((item) => (
        <div
          key={item.title}
          className={'result-card ' + item.side}
          style={{ animationDelay: floatStart + (item.side === 'left' ? 0 : 0.18) + 's' }}
        >
          <span className={'result-badge' + (item.tone === 'green' ? ' green' : '')}>{item.badge}</span>
          <div className="result-title">{item.title}</div>
          <div className="result-meta">{item.meta}</div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState(0);
  const [pane, setPane] = useState(0);
  const [revision, setRevision] = useState(0);
  const button = useRef(null);

  function select(i) {
    setActive(i);
    if (pane !== i) {
      setPane(i);
      setRevision((v) => v + 1);
    }
    button.current
      ?.getAnimations()
      .filter((a) => a.effect?.getKeyframes?.().some((f) => f.transform))
      .forEach((a) => a.cancel());
    const frames = Array.from({ length: 81 }, (_, n) => {
      const t = n / 80;
      const e = t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t - 0.1) * Math.PI * 5) + 1;
      return { transform: 'scale(' + (0.9 + 0.1 * e) + ')', offset: t };
    });
    button.current?.animate?.(frames, { duration: 750, easing: 'linear' });
  }

  const current = departments[pane];

  return (
    <div id="hero">
      <section className="hero" aria-label="골목 매니저 AI 워크스페이스">
        <div className="hero-layout">
          <div className="hero-copy">
            <h1>
              사람과 에이전트가
              <br />
              잇는 서울의 밤 골목
            </h1>
            <p>
              상인회는 목표와 예산만 맡깁니다. 골목 매니저가 서울 열린데이터로 한산한 골목을 찾고, 사장님과 조건을
              협상해 손님을 2차·3차까지 잇습니다.
            </p>
            <div className="tabs" role="tablist" aria-label="골목 매니저 역할">
              {departments.map((dept, i) => (
                <button
                  key={dept.label}
                  type="button"
                  role="tab"
                  aria-selected={active === i}
                  aria-controls="department-panel"
                  className={active === i ? 'selected' : ''}
                  onClick={() => select(i)}
                >
                  <span className="check" aria-hidden="true" />
                  {dept.label}
                </button>
              ))}
            </div>
            <a ref={button} className="cta" href={current.ctaHref}>
              {current.ctaLabel}{' '}
              <svg viewBox="0 0 12 10" aria-hidden="true">
                <path
                  d="M1 5h10M6.5.5 11 5 6.5 9.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
            <div className="note">앱 설치 없이 QR로 바로 시연 &nbsp;✦&nbsp; 2026 서울 야간경제 활성화 해커톤 MVP</div>
          </div>

          <div className="hero-visual" id="department-panel" role="tabpanel" aria-label={current.label}>
            <Portraits key={revision} data={current} />
          </div>
        </div>
      </section>
    </div>
  );
}
