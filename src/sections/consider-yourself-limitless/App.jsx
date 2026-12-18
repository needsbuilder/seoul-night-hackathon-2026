"use client";

import React from 'react';
import { AlleyMark } from '@/components/AlleyLogo';

const logos = {
  gemini: 'https://assets.21st.dev/42nd/studio/9927ce56a4089e04d04fb6fdf3f39d89f61df10021c85d7cbfbaf6ddf04ecc4e/assets/gemini-logo.svg',
  chatgpt: 'https://assets.21st.dev/42nd/studio/9927ce56a4089e04d04fb6fdf3f39d89f61df10021c85d7cbfbaf6ddf04ecc4e/assets/chatgpt-logo.svg',
  claude: 'https://assets.21st.dev/42nd/studio/9927ce56a4089e04d04fb6fdf3f39d89f61df10021c85d7cbfbaf6ddf04ecc4e/assets/claude-logo.svg',
  perplexity: 'https://assets.21st.dev/42nd/studio/9927ce56a4089e04d04fb6fdf3f39d89f61df10021c85d7cbfbaf6ddf04ecc4e/assets/perplexity-logo.svg',
  copilot: 'https://assets.21st.dev/42nd/studio/9927ce56a4089e04d04fb6fdf3f39d89f61df10021c85d7cbfbaf6ddf04ecc4e/assets/copilot-logo.svg',
  plus: 'https://assets.21st.dev/42nd/studio/9927ce56a4089e04d04fb6fdf3f39d89f61df10021c85d7cbfbaf6ddf04ecc4e/assets/plus-icon-circle.svg',
};

const forward = ['chatgpt', 'claude', 'gemini', 'perplexity', 'copilot', 'plus'];
const reverse = ['plus', 'gemini', 'copilot', 'perplexity', 'chatgpt', 'claude'];

function BrandOrb() {
  return (
    <span className="brand-orb" aria-hidden="true">
      <AlleyMark size={30} />
    </span>
  );
}

function Logo({ name, index, header = false }) {
  return (
    <img
      className={`logo ${header ? 'header-logo' : 'card-logo'} ${name === 'plus' ? 'plus' : ''}`}
      style={{ zIndex: 6 - index }}
      src={logos[name]}
      alt=""
      draggable="false"
    />
  );
}

function Arrow({ second = false }) {
  return (
    <svg className={`flow-arrow ${second ? 'second-arrow' : ''}`} viewBox="0 0 22 11" fill="none" aria-hidden="true">
      <path
        d="M21.651 5.51116C21.9177 5.2445 21.9177 4.81214 21.651 4.54548L17.3054.199883C17.0388-.0667849 16.6064-.0667849 16.3397.199883C16.0731.46655 16.0731.898903 16.3397 1.16557L20.2025 5.02832 16.3397 8.89107C16.0731 9.15774 16.0731 9.59009 16.3397 9.85676C16.6064 10.1234 17.0388 10.1234 17.3054 9.85676L21.651 5.51116ZM0 5.02832V5.71116H21.1682V4.34548H0V5.02832Z"
        fill="currentColor"
      />
    </svg>
  );
}

function LogoRow({ header = false, second = false }) {
  return (
    <div className={header ? 'header-logos' : `card-logos ${second ? 'reverse-logos' : ''}`} aria-hidden="true">
      {!header && !second && (
        <>
          <BrandOrb />
          <Arrow />
        </>
      )}
      <div className="logo-stack">
        {(second ? reverse : forward).map((name, index) => (
          <Logo key={name} name={name} index={index} header={header} />
        ))}
      </div>
      {second && (
        <>
          <Arrow second />
          <BrandOrb />
        </>
      )}
    </div>
  );
}

function LightBoardMock() {
  return (
    <div className="mock-light" aria-label="성수 2차 가게 자율 협상 보드 미리보기">
      <div>
        <div className="mock-light-top">
          <div className="mock-light-title">성수 골목 2차 협상 플랜</div>
          <span className="mock-light-tag">실시간 재구성</span>
        </div>
        <div className="mock-group-title">확정된 2차 참여 가게</div>
        <div className="mock-rows">
          <div className="mock-row">
            <div>성수 심야호프 · 22시~</div>
            <div className="m-status g">조건 합의</div>
            <div>도보 3분</div>
          </div>
          <div className="mock-row">
            <div>연무장 와인바 · 안주 10%</div>
            <div className="m-status g">대체 확정</div>
            <div>도보 4분</div>
          </div>
          <div className="mock-row">
            <div>뚝섬 꼬치구이 · 만석</div>
            <div className="m-status r">거절 반영</div>
            <div>제외 완료</div>
          </div>
        </div>
        <div className="mock-group-title purple">21시 타임점프 연장 후보</div>
        <div className="mock-rows purple">
          <div className="mock-row">
            <div>서울숲 크래프트 펍</div>
            <div className="m-status v">섭외 진행</div>
            <div>도보 5분</div>
          </div>
          <div className="mock-row">
            <div>성수 심야 디저트 바</div>
            <div className="m-status a">3차 대기</div>
            <div>도보 2분</div>
          </div>
        </div>
      </div>

      <div className="float-callout">
        <div className="float-icon">AI</div>
        <div>
          <div className="float-text">대체 가게 2곳 조건 자동 재구성 중</div>
          <div className="float-sub">판단 근거 3줄 · 예산 50만 원 한도 유지</div>
        </div>
      </div>
    </div>
  );
}

function DarkAiMock() {
  return (
    <div className="mock-dark" aria-label="대화 한 줄로 밤 행사 즉시 가동 미리보기">
      <div className="dark-header">
        <span>골목 매니저 AI 콘솔</span>
        <span className="dark-model">GPT-6.3 Astra</span>
      </div>
      <div className="dark-user-msg">오늘 밤 성수 2차 손님 늘리기, 예산 50만 원 안에서 행사 세팅해 줘</div>
      <div className="dark-ai-reply">서울 열린데이터와 성수 후보 가게 10곳을 분석해 오늘 밤 캠페인을 구성했습니다.</div>
      <div className="dark-board">
        <div className="dark-board-title">성수 금요일 밤 2·3차 릴레이 캠페인</div>
        <div className="dark-row">
          <span>1차 → 2차 QR 웰컴 혜택</span>
          <span className="dark-pill g">가동 완료</span>
          <span>200,000원</span>
        </div>
        <div className="dark-row">
          <span>21시 한산 골목 동선 집중</span>
          <span className="dark-pill a">예약됨</span>
          <span>180,000원</span>
        </div>
        <div className="dark-row">
          <span>10만·20만 원 체류 페이백</span>
          <span className="dark-pill v">자동 잠금</span>
          <span>120,000원</span>
        </div>
      </div>
      <div className="dark-input">
        <span>+ 상인회장 승인 후 즉시 현장 QR에 반영됩니다</span>
        <span>LIVE</span>
      </div>
    </div>
  );
}

function Card({ second = false }) {
  return (
    <article className={`feature-card ${second ? 'second-card' : ''}`}>
      <div className="card-content">
        <LogoRow second={second} />
        <div className="card-copy">
          <h3>{second ? '한 줄 지시로 밤 행사 즉시 가동' : '거절에도 멈추지 않는 자율 협상'}</h3>
          <p>
            {second
              ? '상인회장이 목표와 예산만 입력하면 열린데이터 분석부터 2차·3차 동선과 체류 페이백 설계까지 한 번에 완료합니다.'
              : '사장님이 거절하거나 22시 이후만 가능하다고 답해도 에이전트가 즉시 대체 가게를 찾고 판단 이유를 기록합니다.'}
          </p>
        </div>
      </div>
      <div className="card-visual">{second ? <DarkAiMock /> : <LightBoardMock />}</div>
    </article>
  );
}

export default function App() {
  return (
    <div id="platform">
      <section className="limitless" aria-labelledby="limitless-title">
        <div className="section-content">
          <header className="section-heading">
            <div className="heading-left">
              <div className="mobile-logos">
                <LogoRow header />
              </div>
              <h2 id="limitless-title">
                확장되는
                <br />
                야간 상권
                <br />
                플랫폼
              </h2>
            </div>
            <div className="heading-right">
              <div className="desktop-logos">
                <LogoRow header />
              </div>
              <p className="intro desktop-intro">
                <strong>열린데이터와 현장 채널을 하나로 잇는 개방형 운영 구조</strong>
                <br />
                GPT-6.3 Astra, 서울 열린데이터, 카카오맵, 모바일 QR 채팅을 한 흐름으로 연결합니다.
              </p>
              <p className="intro mobile-intro">
                GPT-6.3 Astra와 서울 열린데이터, 카카오맵, QR 채팅을 한 화면에서 연결합니다.
              </p>
              <a className="get-started" href="/demo">
                3분 시연 런처{' '}
                <svg width="12" height="10" viewBox="0 0 12 10" fill="none" aria-hidden="true">
                  <path
                    d="M7.03.22a.75.75 0 0 0-1.06 1.06L8.94 4.25H1a.75.75 0 0 0 0 1.5h7.94L5.97 8.72a.75.75 0 0 0 1.06 1.06l4.6-4.6a.25.25 0 0 0 0-.36L7.03.22Z"
                    fill="currentColor"
                  />
                </svg>
              </a>
            </div>
          </header>
          <Card />
          <Card second />
        </div>
      </section>
    </div>
  );
}
