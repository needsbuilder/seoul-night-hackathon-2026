"use client";

import React, { useState } from 'react';
import assets from './menu-assets.json';

const labels = ['AI 플랫폼', '시연 화면', '데이터·자료'];

const agentItems = [
  { title: '상인회 기획', sub: '목표·예산 지시 및 계획 승인', href: '/chair' },
  { title: '사장님 협상', sub: '거절·조건 대응 및 대체 섭외', href: '/owner/store-5' },
  { title: '손님 릴레이', sub: '1차 → 2차 → 3차 QR 이동 안내', href: '/guest/store-1' },
  { title: '21시 관제', sub: '실시간 동선 지도·타임점프', href: '/stage' },
  { title: '체류 페이백', sub: '10만·20만 원 누적 상권 리워드', href: '/guest/store-1' },
  { title: '다음 날 결산', sub: '혜택비 1원당 순증 매출 리포트', href: '/settlement' },
  { title: '3분 시연 런처', sub: '5단계 흐름과 QR 동시 체험', href: '/demo' },
];

const capColumns = [
  {
    name: 'AI 에이전트',
    items: [
      { text: '수요 탐지 에이전트', href: '/chair' },
      { text: '조건 협상 에이전트', href: '/owner/store-5' },
      { text: '21시 상황 조정', href: '/stage' },
      { text: '판단 근거 3줄 로그', href: '#control' },
    ],
  },
  {
    name: '현장 운영 화면',
    items: [
      { text: '관제 큰 화면 지도', href: '/stage' },
      { text: '상인회장 승인 보드', href: '/chair' },
      { text: '사장님 QR 웹 채팅', href: '/owner/store-5' },
      { text: '손님 QR 인증·막차', href: '/guest/store-1' },
    ],
  },
  {
    name: '공공데이터·인프라',
    items: [
      { text: '서울 열린데이터 5종', href: '#trust' },
      { text: '카카오맵 실시간 마커', href: '/stage' },
      { text: 'GPT-6.3 Astra 엔진', href: '#platform' },
      { text: 'POS 없는 QR 도입', href: '#control' },
    ],
  },
];

const solutionColumns = [
  {
    name: '운영 주체별',
    items: [
      { title: '상인회·자치구', sub: '예산 한도 내 야간 행사 자동 기획', href: '/chair' },
      { title: '골목 소상공인', sub: '앱 설치 없이 QR 채팅으로 조건 합의', href: '/owner/store-5' },
    ],
  },
  {
    name: '핵심 MVP 화면',
    items: [
      { title: '21시 실시간 관제', sub: '성수 골목 이동 동선과 판단 기록', href: '/stage' },
      { title: '손님 2·3차 안내', sub: '추천 가게·막차·따릉이·페이백', href: '/guest/store-1' },
      { title: '다음 날 결산서', sub: '버튼 하나로 순증 추정 리포트', href: '/settlement' },
    ],
  },
  {
    name: '적용 대상 상권',
    items: [
      { title: '성수카페거리', href: '/stage' },
      { title: '뚝섬역 먹자골목', href: '/stage' },
      { title: '서울 야간 상권', href: '#outcomes' },
    ],
  },
];

const resourceColumns = [
  {
    name: '서울 열린데이터',
    items: [
      { text: '생활인구 250m (OA-23016)', href: '#trust' },
      { text: '실시간 도시데이터 (성수·뚝섬)', href: '/stage' },
      { text: '상권분석 추정매출', href: '/chair' },
      { text: '서울 따릉이 대여소 정보', href: '/guest/store-1' },
      { text: '지하철·버스 막차 안내', href: '/guest/store-1' },
      { text: '금요일 밤 시계열 재생', href: '/stage' },
    ],
  },
  {
    name: '시연·평가 가이드',
    items: [
      { text: '3분 시연 순서 런처', href: '/demo' },
      { text: '심사위원 QR 참여하기', href: '/demo' },
      { text: '오케스트레이션 흐름', href: '#workflow' },
    ],
  },
  {
    name: '팀 needslab',
    items: [
      { text: '골목 매니저 개요', href: '#hero' },
      { text: '에이전트 역할 전체 보기', href: '#use-cases' },
      { text: '성과 및 실증 지표', href: '#outcomes' },
    ],
  },
];

const Arrow = () => (
  <svg width="12" height="10" viewBox="0 0 12 10" fill="none" aria-hidden="true">
    <path d="M1 5h9M6 1l4 4-4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function BrandLogo() {
  return (
    <a className="logo" href="/" aria-label="골목 매니저 홈으로 이동">
      <span className="brand-bars" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="brand-wordmark">
        골목 매니저<span>needslab</span>
      </span>
    </a>
  );
}

function Icon({ item }) {
  return (
    <span className="item-icon">
      {item?.svg ? (
        <span dangerouslySetInnerHTML={{ __html: item.svg }} />
      ) : item?.image ? (
        <img src={item.image} alt="" />
      ) : null}
    </span>
  );
}

function Item({ iconAsset, title, sub, href, agent = false, onNavigate }) {
  return (
    <a
      className={'menu-item' + (agent ? ' agent' : '') + (sub ? ' with-sub' : '')}
      href={href}
      onClick={onNavigate}
    >
      <Icon item={iconAsset} />
      <span className="item-copy">
        <span className="item-title">{title}</span>
        {sub && <span className="item-sub">{sub}</span>}
      </span>
    </a>
  );
}

function AI({ onNavigate }) {
  return (
    <div className="ai-panel">
      <div className="use-cases">
        <div className="panel-title platform-title">
          <span className="platform-mark" dangerouslySetInnerHTML={{ __html: assets[2][0].svg }} />
          밤 골목을 위한 하나의 운영 플랫폼
        </div>
        <p className="panel-subtitle">상인회, 사장님, 손님과 AI 에이전트가 한 흐름으로 협업합니다</p>
        <div className="agent-grid">
          {agentItems.map((item, i) => (
            <Item
              key={item.title}
              iconAsset={assets[0][i]}
              title={item.title}
              sub={item.sub}
              href={item.href}
              agent
              onNavigate={onNavigate}
            />
          ))}
        </div>
        <a className="all-cases" href="#use-cases" onClick={onNavigate}>
          에이전트 전체 보기 <Arrow />
        </a>
      </div>
      <div className="capabilities">
        <div className="panel-title">플랫폼 핵심 기능</div>
        <div className="cap-columns">
          {capColumns.map((col, i) => (
            <div className="cap-column" key={col.name}>
              <p>{col.name}</p>
              {col.items.map((item, j) => (
                <Item
                  key={item.text}
                  iconAsset={assets[0][19 + i * 4 + j]}
                  title={item.text}
                  href={item.href}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Solutions({ onNavigate }) {
  const offsets = [0, 2, 5];
  return (
    <div className="three-columns solutions">
      {solutionColumns.map((col, i) => (
        <div className="standard-column" key={col.name}>
          <div className="panel-title">{col.name}</div>
          <div className="menu-list">
            {col.items.map((item, j) => (
              <Item
                key={item.title}
                iconAsset={assets[1][offsets[i] + j]}
                title={item.title}
                sub={item.sub}
                href={item.href}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Resources({ onNavigate }) {
  const offsets = [0, 6, 9];
  return (
    <div className="three-columns resources">
      {resourceColumns.map((col, i) => (
        <div className="standard-column" key={col.name}>
          <div className="panel-title">{col.name}</div>
          <div className="menu-list">
            {col.items.map((item, j) => (
              <Item
                key={item.text}
                iconAsset={assets[2][offsets[i] + j]}
                title={item.text}
                href={item.href}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const panels = [AI, Solutions, Resources];

function MobileContent({ active, onNavigate }) {
  if (active === 0) {
    return (
      <>
        <h3>밤 골목을 위한 하나의 운영 플랫폼</h3>
        {agentItems.slice(0, 6).map((item, i) => (
          <Item
            key={item.title}
            iconAsset={assets[0][i]}
            title={item.title}
            sub={item.sub}
            href={item.href}
            agent
            onNavigate={onNavigate}
          />
        ))}
        <a className="mobile-all" href="#use-cases" onClick={onNavigate}>
          에이전트 전체 보기
        </a>
        {capColumns.map((col) => (
          <section className="mobile-group" key={col.name}>
            <h3>{col.name}</h3>
            {col.items.map((item) => (
              <a href={item.href} key={item.text} onClick={onNavigate}>
                {item.text}
              </a>
            ))}
          </section>
        ))}
      </>
    );
  }
  if (active === 1) return <Solutions onNavigate={onNavigate} />;
  return <Resources onNavigate={onNavigate} />;
}

export default function App() {
  const [active, setActive] = useState(null);
  const [mobile, setMobile] = useState(false);
  const [mobilePage, setMobilePage] = useState(null);
  const Panel = active === null ? null : panels[active];
  const closeAll = () => {
    setActive(null);
    setMobile(false);
    setMobilePage(null);
  };

  return (
    <>
      <header className="navigation">
        <div className="desktop-nav">
          <BrandLogo />
          <nav className="main-links" aria-label="주요 메뉴">
            {labels.map((label, i) => (
              <button
                key={label}
                type="button"
                className={'nav-trigger' + (active === i ? ' active' : '')}
                onClick={() => setActive(active === i ? null : i)}
                aria-expanded={active === i}
                aria-controls={'menu-' + i}
              >
                {label}
                <svg className="chevron" width="10" height="7" viewBox="0 0 10 7" aria-hidden="true">
                  <path d="M1 1.5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth=".9" />
                </svg>
              </button>
            ))}
            <a className="nav-link" href="#trust">
              성수 실증
            </a>
          </nav>
          <nav className="end-links" aria-label="시연 바로가기">
            <a className="nav-link" href="/demo">
              3분 시연
            </a>
            <a className="nav-link" href="/settlement">
              결산서
            </a>
            <a className="contact" href="/chair">
              상인회장 화면
            </a>
            <a className="get-started" href="/stage">
              관제 화면 열기 <Arrow />
            </a>
          </nav>
        </div>

        <div className="mobile-nav">
          {mobilePage !== null ? (
            <>
              <button
                type="button"
                className="back"
                aria-label="상위 메뉴로 돌아가기"
                onClick={() => setMobilePage(null)}
              >
                ⟵
              </button>
              <span className="mobile-heading">{labels[mobilePage]}</span>
            </>
          ) : (
            <>
              <BrandLogo />
              <a className="mobile-contact" href="/stage">
                관제 화면
              </a>
            </>
          )}
          <button
            type="button"
            className={'hamburger' + (mobile ? ' opened' : '')}
            aria-label={mobile ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={mobile}
            onClick={() => (mobile ? closeAll() : setMobile(true))}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      {Panel && (
        <div className="menu-backdrop" onClick={() => setActive(null)}>
          <div className="mega-menu" id={'menu-' + active} onClick={(e) => e.stopPropagation()}>
            <Panel onNavigate={() => setActive(null)} />
          </div>
        </div>
      )}

      {mobile && (
        <div className="mobile-menu">
          {mobilePage === null ? (
            <>
              <div className="mobile-main">
                {labels.map((label, i) => (
                  <button type="button" key={label} onClick={() => setMobilePage(i)}>
                    {label}
                    <svg width="20" height="24" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m9 4 8 8-8 8" fill="none" stroke="currentColor" strokeWidth="1.2" />
                    </svg>
                  </button>
                ))}
                <a href="/demo" onClick={closeAll}>
                  3분 시연 런처
                </a>
                <a href="/owner/store-5" onClick={closeAll}>
                  사장님 QR 협상
                </a>
                <a href="/guest/store-1" onClick={closeAll}>
                  손님 2·3차 릴레이
                </a>
                <a href="/settlement" onClick={closeAll}>
                  다음 날 결산서
                </a>
              </div>
              <div className="mobile-quick-links">
                <a href="/chair" onClick={closeAll}>
                  상인회장 화면
                </a>
                <a href="/stage" className="primary" onClick={closeAll}>
                  관제 화면 열기
                </a>
              </div>
              <a className="home-link" href="/demo" onClick={closeAll}>
                <span className="mini-logo">
                  <i />
                  <i />
                  <i />
                </span>
                QR로 휴대폰 체험하기 <Arrow />
              </a>
            </>
          ) : (
            <div className="mobile-submenu">
              <MobileContent active={mobilePage} onNavigate={closeAll} />
            </div>
          )}
        </div>
      )}
    </>
  );
}
