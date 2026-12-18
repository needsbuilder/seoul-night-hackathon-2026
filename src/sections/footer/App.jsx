"use client";

import React from 'react';
import content from './content.json';

export default function App() {
  return (
    <footer className="section-footer">
      <div className="footer-container">
        <div className="footer-grid">
          {content.columns.map((column, i) => (
            <div className={'footer-column column-' + i} key={i}>
              {column.map((item, j) =>
                item.heading ? (
                  <h2 key={j} className={j > 0 ? 'secondary-heading' : ''}>
                    {item.text}
                  </h2>
                ) : item.brand ? (
                  <a key={j} className="brand" href="/" aria-label="골목 매니저 홈으로 이동">
                    <span className="brand-bars" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="brand-name">골목 매니저</span>
                  </a>
                ) : (
                  <a key={j} href={item.href} className={'footer-link ' + (item.img ? 'with-icon' : '')}>
                    {item.img && <img src={item.img} alt="" />}
                    <span>{item.text}</span>
                  </a>
                )
              )}
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <div className="bottom-start">
            <div className="region-pill">
              <img src={content.globe} alt="" />
              <span>성수카페거리 · 한국어</span>
            </div>
            <div className="data-seals">
              <span className="data-seal">서울 열린데이터광장</span>
              <span className="data-seal">카카오맵 API</span>
            </div>
          </div>

          <div className="bottom-center">
            <div className="legal">
              <div className="legal-links">
                <a href="/chair">상인회장 화면</a>
                <i />
                <a href="/stage">관제 화면</a>
                <i />
                <a href="/owner/store-5">사장님 채팅</a>
                <i />
                <a href="/guest/store-1">손님 릴레이</a>
                <i />
                <a href="/settlement">결산서</a>
                <i />
                <a href="/demo">3분 시연</a>
              </div>
              <p>
                데이터 출처: 서울 열린데이터광장(생활인구 250m OA-23016, 실시간 도시데이터, 상권분석 추정매출, 서울
                따릉이) · 공공누리 출처 표기 준수
              </p>
              <p>2026 서울 야간경제 활성화 해커톤 (Dopamine Seoul 24) 본선 · 팀 needslab (권용범 · 이아현 · 최웅준)</p>
            </div>
          </div>

          <div className="bottom-end">
            <div className="quick-btns">
              <a className="quick-btn" href="/demo">
                3분 시연 런처
              </a>
              <a className="quick-btn primary" href="/stage">
                관제 화면 열기
              </a>
            </div>
            <div className="team-credit">All Rights Reserved © needslab</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
