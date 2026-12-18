"use client";

const Arrow = () => (
  <svg
    className="button-arrow"
    xmlns="http://www.w3.org/2000/svg"
    width="12"
    height="10"
    viewBox="0 0 12 10"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M7.03033.21967a.75.75 0 0 0-1.06066 1.06066L8.93934 4.25H1a.75.75 0 0 0 0 1.5h7.93934L5.96967 8.71967a.75.75 0 0 0 1.06066 1.06066l4.60357-4.60355a.25.25 0 0 0 0-.35356L7.03033.21967Z"
      fill="currentColor"
    />
  </svg>
);

function MarqueeContent({ duplicate = false }) {
  return (
    <div className="marquee-content" aria-hidden={duplicate || undefined}>
      <span className="marquee-text">상인과 손님을 잇는 밤</span>
      <img
        className="marquee-image"
        src="https://assets.21st.dev/42nd/studio/792672878a033e3d647348da26849ec958f9ff1b92fb66242feb2164935e1d05/assets/people.avif"
        alt=""
      />
      <span className="marquee-text">골목 매니저 AI</span>
      <img
        className="marquee-image"
        src="https://assets.21st.dev/42nd/studio/792672878a033e3d647348da26849ec958f9ff1b92fb66242feb2164935e1d05/assets/agents.avif"
        alt=""
      />
    </div>
  );
}

export default function App() {
  return (
    <div className="section-main">
      <section className="closing-cta" aria-label="골목 매니저 시작하기">
        <div className="marquee">
          <MarqueeContent />
          <MarqueeContent duplicate />
        </div>
        <div className="cta-buttons">
          <a className="button button-primary" href="/stage">
            관제 화면 열기
            <Arrow />
          </a>
          <a className="button button-outline" href="/demo">
            3분 시연 런처
            <Arrow />
          </a>
        </div>
      </section>
    </div>
  );
}
