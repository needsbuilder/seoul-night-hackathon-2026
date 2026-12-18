"use client";

import React from 'react';

function Arrow() {
  return (
    <svg aria-hidden="true" width="12" height="10" viewBox="0 0 12 10" fill="none">
      <path
        d="M7.03.22a.75.75 0 0 0-1.06 1.06l2.97 2.97H1a.75.75 0 0 0 0 1.5h7.94L5.97 8.72a.75.75 0 0 0 1.06 1.06l4.604-4.603a.25.25 0 0 0 0-.354L7.03.22Z"
        fill="currentColor"
      />
    </svg>
  );
}

function TrustLink({ href, children, label }) {
  return (
    <a className="trust-link" href={href} aria-label={label}>
      <span>{children}</span>
      <Arrow />
    </a>
  );
}

const SEALS = [
  { code: 'OA-23016', name: '생활인구', sub: '250m 격자' },
  { code: 'CITYDATA', name: '실시간 도시', sub: '5분 서버 캐시' },
  { code: 'TRDAR', name: '추정매출', sub: '상권 분석' },
  { code: 'MOBILITY', name: '따릉이·막차', sub: '안심 귀가' },
];

function Badges() {
  return (
    <div className="badges">
      {SEALS.map((s) => (
        <div className="seal" key={s.code}>
          <span className="seal-code">{s.code}</span>
          <span className="seal-name">{s.name}</span>
          <span className="seal-sub">{s.sub}</span>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <div id="trust">
      <section className="enterprise-trust" aria-labelledby="trust-title">
        <div className="container">
          <div className="section-heading">
            <div className="eyebrow">2026 서울 야간경제 활성화 해커톤 · 주제 01 골목 연결</div>
            <h2 id="trust-title">
              서울 열린데이터로 검증하고
              <br />
              현장에서 바로 시연합니다
            </h2>
          </div>

          <div className="trust-grid">
            <article className="trust-card security">
              <div className="security-content">
                <h3>서울 열린데이터 실시간 결합</h3>
                <div className="mobile-badges">
                  <Badges />
                </div>
                <p>
                  서울 열린데이터광장 HTTP API를 서버에서 안전하게 수집·캐시하고, 금요일 밤 시계열 스냅샷까지 함께
                  활용해 성수카페거리와 뚝섬역의 한산 시간대를 정확히 포착합니다.
                </p>
                <TrustLink href="/stage" label="실시간 관제 화면에서 데이터 확인">
                  실시간 관제 화면 보기
                </TrustLink>
              </div>
              <div className="card-footer security-badges">
                <Badges />
              </div>
            </article>

            <article className="trust-card recognition">
              <div className="card-start">
                <div className="card-sub">
                  예선 기획안 기준
                  <br />
                  본선 풀스택 라이브 시연
                </div>
                <div className="stat">6종</div>
                <p>
                  <strong>상인회·사장님·손님·관제·결산</strong> 화면을 하나의 DB로 실시간 동기화했습니다.
                </p>
                <TrustLink href="/demo" label="3분 시연 런처로 이동">
                  3분 시연 런처
                </TrustLink>
              </div>
              <div className="card-footer">
                <span className="footer-mark">성수카페거리</span>
              </div>
            </article>

            <article className="trust-card recognition">
              <div className="card-start">
                <div className="card-sub">
                  상인회 예산 한도 통제
                  <br />
                  1회 야간 캠페인 기준
                </div>
                <div className="stat">50만</div>
                <p>
                  <strong>원 예산 한도</strong> 안에서 2·3차 혜택과 체류 페이백을 집행하고 순증 매출로 결산합니다.
                </p>
                <TrustLink href="/settlement" label="다음 날 결산서 화면 보기">
                  결산서 보기
                </TrustLink>
              </div>
              <div className="card-footer">
                <span className="footer-mark mono">needslab</span>
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
