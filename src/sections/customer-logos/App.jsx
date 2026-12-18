"use client";

import { useLayoutEffect, useRef, useState } from 'react';

const partners = [
  {
    name: '서울 열린데이터광장',
    sub: 'SEOUL OPEN DATA',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9">
        <rect x="3" y="4" width="18" height="16" rx="3" />
        <path d="M7 15v-4M12 15V9M17 15v-6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: '실시간 도시데이터',
    sub: 'CITYDATA LIVE',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9">
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="3" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: '생활인구 250m',
    sub: 'OA-23016 GRID',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
      </svg>
    ),
  },
  {
    name: '상권 추정매출',
    sub: 'SEOUL TRDAR',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M4 17l5-5 4 3 7-8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M16 7h4v4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    name: '성수카페거리',
    sub: 'SEONGSU PILOT',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
        <circle cx="12" cy="10" r="2.2" />
      </svg>
    ),
  },
  {
    name: '서울 따릉이',
    sub: 'BIKE & LAST TRAIN',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9">
        <circle cx="6.5" cy="16.5" r="3.5" />
        <circle cx="17.5" cy="16.5" r="3.5" />
        <path d="M6.5 16.5l4-7h4l3 7M10.5 9.5l-2-3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    name: '카카오맵 API',
    sub: 'KAKAOMAP LIVE',
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z" strokeLinejoin="round" />
        <path d="M9 4v14M15 6v14" />
      </svg>
    ),
  },
];

export default function App() {
  const content = useRef(null);
  const [distance, setDistance] = useState(1480);

  useLayoutEffect(() => {
    if (!content.current) return;
    const measure = () => {
      if (content.current) setDistance(content.current.offsetWidth || 1480);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div>
      <section className="customer-logos" aria-labelledby="customer-heading">
        <div className="logos-container">
          <div className="logos-wrapper">
            <h2 id="customer-heading">서울 열린데이터 5종과 성수 야간 상권이 함께 움직입니다</h2>
            <div className="logos-marquee">
              <div
                className="logos-track"
                style={{ '--distance': `${distance}px`, '--duration': `${Math.max(18, distance / 55)}s` }}
              >
                {[0, 1, 2].map((copy) => (
                  <div
                    className="logos-content"
                    key={copy}
                    ref={copy === 0 ? content : null}
                    aria-hidden={copy ? true : undefined}
                  >
                    {partners.map((item) => (
                      <div className="logo" key={item.name}>
                        <span className="logo-mark" aria-hidden="true">
                          {item.icon}
                        </span>
                        <span className="logo-text">
                          <span className="logo-title">{item.name}</span>
                          <span className="logo-sub">{item.sub}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div className="logos-fade" />
            <div className="logos-fade right" />
          </div>
        </div>
      </section>
    </div>
  );
}
