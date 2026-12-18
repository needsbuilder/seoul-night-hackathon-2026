"use client";

import React from "react";
import Link from "next/link";

function ArrowCircle() {
  return (
    <span className="arrow" aria-hidden="true">
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m13 8 4 4-4 4M15.5 12h-9" />
      </svg>
    </span>
  );
}

export default function DesignWithoutDistractions() {
  return (
    <section id="design" aria-labelledby="design-title">
      <div className="wrapper">
        <header className="section-header">
          <div className="section-badge">WORKING MVP</div>
          <h2 className="section-title" id="design-title">
            실제 작동하는
            <br />
            다섯 화면
          </h2>
          <p className="section-blurb">
            기획안에 없는 기능은 넣지 않았습니다. 상인회장 계획부터 사장님 QR 협상, 손님 2차·3차 릴레이, 21시 관제 지도, 아침 결산서까지 지금 바로 눌러 볼 수 있습니다.
          </p>
          <Link className="cta" href="/demo">
            3분 시연 런처 열기
          </Link>
        </header>

        <div className="card-grid">
          {/* 1. 상인회장 화면 */}
          <article className="card card-chair wide">
            <div className="card-inner">
              <span className="new-badge">1단계 · 기획과 승인</span>
              <h3>상인회장 화면</h3>
              <p>
                목표와 예산 한도(30·50·100만 원)를 넣으면 서울 열린데이터를 읽어 오늘 밤 계획과 근거 3줄을 만듭니다.
              </p>
              <div className="mockup" aria-hidden="true">
                <div className="mockup-window">
                  <div className="mockup-top">
                    <span>오늘 밤 2차 손님 늘리기 · 예산 50만 원</span>
                    <span className="pill-ok">승인 가능</span>
                  </div>
                  <div className="evidence-list">
                    <div className="evidence-row">
                      <span className="evidence-num">1</span>
                      <span>성수카페거리·뚝섬역 실시간 인구와 혼잡도 반영</span>
                    </div>
                    <div className="evidence-row">
                      <span className="evidence-num">2</span>
                      <span>20시 이후 한산한 2차 업종과 혜택 한도 자동 배분</span>
                    </div>
                    <div className="evidence-row">
                      <span className="evidence-num">3</span>
                      <span>AI 단독 결정 범위와 상인회장 승인 범위 분리 기록</span>
                    </div>
                  </div>
                </div>
              </div>
              <Link className="card-link" href="/chair" aria-label="상인회장 화면으로 이동">
                <ArrowCircle />
              </Link>
            </div>
          </article>

          {/* 2. 사장님 QR 협상 */}
          <article className="card card-owner dark">
            <div className="card-inner">
              <span className="route-tag">/owner/[storeId]</span>
              <h3>사장님 QR 협상</h3>
              <p>
                거절하거나 시간·테이블 조건을 적으면 AI가 조건을 반영하거나 대체 가게를 자동 섭외합니다.
              </p>
              <div className="mockup" aria-hidden="true">
                <div className="mockup-window">
                  <div className="mockup-top">
                    <span>사장님 QR 채팅</span>
                    <span className="pill-accent">조건 반영</span>
                  </div>
                  <div className="chat-stack">
                    <div className="bubble-owner">
                      &ldquo;22시 이후, 테이블 2개까지만 받을 수 있어요.&rdquo;
                    </div>
                    <div className="bubble-ai">
                      22시 이후 2팀 한정으로 조건을 반영하고, 21시 구간은 인근 대체 가게로 배정했습니다.
                    </div>
                  </div>
                </div>
              </div>
              <Link className="card-link" href="/owner/store-5" aria-label="사장님 협상 화면으로 이동">
                <ArrowCircle />
              </Link>
            </div>
          </article>

          {/* 3. 손님 2차·3차 릴레이 */}
          <article className="card card-guest">
            <div className="card-inner">
              <span className="route-tag">/guest/[storeId]</span>
              <h3>손님 2차·3차 릴레이</h3>
              <p>
                1차 QR에서 업종이 다른 추천 가게 2곳, 혜택, 막차와 따릉이를 확인하고 2차·3차 QR을 인증합니다.
              </p>
              <div className="mockup" aria-hidden="true">
                <div className="mockup-window">
                  <div className="mockup-top">
                    <span>1차 식사 후 2차 추천</span>
                    <span className="pill-warm">도보 4분</span>
                  </div>
                  <div className="relay-list">
                    <div className="relay-item">
                      <div>
                        <strong>추천 2차 가게 2곳</strong>
                        <span>상인회 혜택 · 2차 QR</span>
                      </div>
                      <span className="pill-ok">인증</span>
                    </div>
                    <div className="relay-item">
                      <div>
                        <strong>3차 잔류 보너스 · 귀가 안내</strong>
                        <span>+5,000원 보너스 · 막차 · 따릉이</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <Link className="card-link" href="/guest/store-1" aria-label="손님 화면으로 이동">
                <ArrowCircle />
              </Link>
            </div>
          </article>

          {/* 4. 21시 관제 · 타임점프 */}
          <article className="card card-stage">
            <div className="card-inner">
              <span className="route-tag">/stage</span>
              <h3>21시 관제 · 타임점프</h3>
              <p>
                카카오맵 위 손님 이동선과 판단 이유를 띄우고 21시 타임점프로 3차 잔류 보너스를 켭니다.
              </p>
              <div className="mockup" aria-hidden="true">
                <div className="mini-map">
                  <div className="mini-map-label">
                    <span>성수 골목 동선</span>
                    <span className="pill-accent">21:00 점프</span>
                  </div>
                  <svg viewBox="0 0 220 96" width="100%" height="96" fill="none">
                    <path
                      d="M18 76 C 62 72, 74 26, 114 34 C 148 41, 168 68, 200 26"
                      stroke="#6d74ff"
                      strokeWidth="3"
                      strokeDasharray="5 4"
                      strokeLinecap="round"
                    />
                    <circle cx="18" cy="76" r="6" fill="#ffffff" />
                    <circle cx="114" cy="34" r="6.5" fill="#7c83ff" stroke="#ffffff" strokeWidth="2" />
                    <circle cx="200" cy="26" r="7.5" fill="#f7bd2f" stroke="#ffffff" strokeWidth="2" />
                    <text x="14" y="92" fill="#a9adbe" fontSize="10">1차</text>
                    <text x="106" y="20" fill="#d5d8ff" fontSize="10">2차</text>
                    <text x="184" y="14" fill="#f7bd2f" fontSize="10">3차</text>
                  </svg>
                </div>
              </div>
              <Link className="card-link" href="/stage" aria-label="21시 관제 화면으로 이동">
                <ArrowCircle />
              </Link>
            </div>
          </article>

          {/* 5. 금요일 밤 실데이터 재생 */}
          <article className="card card-replay">
            <div className="card-inner">
              <span className="route-tag">/stage · LIVE DATA</span>
              <h3>금요일 밤 실데이터 재생</h3>
              <p>
                성수카페거리와 뚝섬역 실시간 도시데이터를 5분 캐시하고 12/18 금요일 밤 흐름을 재생합니다.
              </p>
              <div className="mockup" aria-hidden="true">
                <div className="mockup-window">
                  <div className="mockup-top">
                    <span>성수카페거리 POI068</span>
                    <span className="pill-ok">5분 캐시</span>
                  </div>
                  <div className="bar-chart">
                    <div className="bar-col">
                      <div className="bar-fill" style={{ height: "42%" }} />
                      <span>18시</span>
                    </div>
                    <div className="bar-col">
                      <div className="bar-fill" style={{ height: "68%" }} />
                      <span>19시</span>
                    </div>
                    <div className="bar-col">
                      <div className="bar-fill active" style={{ height: "94%" }} />
                      <span>20시</span>
                    </div>
                    <div className="bar-col">
                      <div className="bar-fill active" style={{ height: "78%" }} />
                      <span>21시</span>
                    </div>
                    <div className="bar-col">
                      <div className="bar-fill" style={{ height: "54%" }} />
                      <span>22시</span>
                    </div>
                  </div>
                </div>
              </div>
              <Link className="card-link" href="/stage" aria-label="금요일 밤 실데이터 관제 화면으로 이동">
                <ArrowCircle />
              </Link>
            </div>
          </article>

          {/* 6. 다음 날 아침 결산서 */}
          <article className="card card-settlement wide dark">
            <div className="card-inner">
              <span className="route-tag">/settlement</span>
              <h3>다음 날 아침 결산서</h3>
              <p>
                버튼 하나로 혜택비 1원당 순증 추정 매출, 통한 조합과 고칠 조합, 다음 주 계획을 생성합니다.
              </p>
              <div className="mockup" aria-hidden="true">
                <div className="mockup-window">
                  <div className="mockup-top">
                    <span>성수 골목 야간 운영 결산 리포트</span>
                    <span className="pill-ok">1클릭 PDF</span>
                  </div>
                  <div className="settlement-grid">
                    <div className="settlement-kpi">
                      <span>혜택비 1원당 순증</span>
                      <strong>추정 매출 산출</strong>
                    </div>
                    <div className="settlement-kpi">
                      <span>2차 · 3차 연결</span>
                      <strong>QR 인증 집계</strong>
                    </div>
                    <div className="settlement-kpi">
                      <span>다음 주 제안</span>
                      <strong>조합 자동 보정</strong>
                    </div>
                  </div>
                  <div className="settlement-note">
                    MVP는 POS 연동 없이 QR 인증과 매출 구간으로 집계하며, 10만·20만 원 구간 페이백은 카드사 PoC 확장안으로 담았습니다.
                  </div>
                </div>
              </div>
              <Link className="card-link" href="/settlement" aria-label="결산서 화면으로 이동">
                <ArrowCircle />
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
