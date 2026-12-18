"use client";

import { useEffect, useRef, useState } from 'react';

const AVATAR_A =
  'https://assets.21st.dev/42nd/studio/9ee35d839c0bd3e7164d2156ee02302c2b3a2538413bb0badc2163c3f4064767/assets/6a2e99a5ff6ee0eb74e8a86a_operations-agent-image-2.avif';
const AVATAR_B =
  'https://assets.21st.dev/42nd/studio/9ee35d839c0bd3e7164d2156ee02302c2b3a2538413bb0badc2163c3f4064767/assets/6a2e7f17810063a43398e562_it-agent-image-2.avif';
const AVATAR_C =
  'https://assets.21st.dev/42nd/studio/9ee35d839c0bd3e7164d2156ee02302c2b3a2538413bb0badc2163c3f4064767/assets/6a2e86f79b060f6e073f0ef6_product-agent-image-1.avif';

const agents = [
  {
    name: '상인회 기획',
    title: (
      <>
        기획, 배분, 승인까지. <em>한 번에.</em>
      </>
    ),
    description:
      '상인회가 목표와 예산 50만 원만 입력하면 서울 열린데이터로 한산 업종을 찾고, 근거 3줄과 함께 오늘 밤 계획을 제안합니다.',
    ctaLabel: '상인회장 화면 열기',
    href: '/chair',
    boardTitle: '성수 야간 캠페인 기획 보드',
    boardBadge: '예산 한도 50만 원',
    tabs: ['오늘의 계획', '열린데이터 근거', '승인 로그'],
    columns: ['대상 구간', '상태', '예산 배정', '비고'],
    rows: [
      ['성수카페거리 21시', '한산 포착', '200,000원', '2차 연계'],
      ['뚝섬역 먹자골목', '집중 지원', '180,000원', '주점·호프'],
      ['3차 체류 페이백', '대기 중', '120,000원', '10만·20만 구간'],
      ['상인회장 승인', '승인 완료', '500,000원', '근거 3줄 기록'],
    ],
    rowTones: ['green', 'violet', 'amber', 'green'],
    pills: [
      { avatar: AVATAR_A, label: '한산 업종 2곳 포착', sub: '실시간 도시데이터 5분 캐시', dot: '✓', tone: 'green' },
      { avatar: AVATAR_B, label: '2차 가게 3곳 조건 제안', sub: '사장님 QR 채팅 자동 발송', dot: 'AI', tone: 'violet' },
    ],
  },
  {
    name: '사장님 협상',
    title: (
      <>
        거절과 조건 변경도. <em>즉시 대응.</em>
      </>
    ),
    description:
      '사장님이 QR 채팅에서 거절하거나 "22시 이후만 가능"처럼 조건을 달면, 에이전트가 대체 가게와 조건을 스스로 재협상합니다.',
    ctaLabel: '사장님 채팅 체험',
    href: '/owner/store-5',
    boardTitle: '성수 2차 참여 가게 협상 현황',
    boardBadge: 'GPT-6.3 Astra 협상',
    tabs: ['협상 보드', '조건 기록', '대체 후보'],
    columns: ['가게명', '협상 상태', '제시 조건', '대응'],
    rows: [
      ['성수 심야호프', '조건부 수락', '22시 이후 음료', '슬롯 조정'],
      ['뚝섬 꼬치구이', '거절 회신', '만석으로 불가', '대체 탐색'],
      ['연무장 와인바', '대체 확정', '21시~ 안주 할인', '즉시 교체'],
      ['골목 이자카야', '수락 완료', '2차 QR 10% 혜택', '노출 시작'],
    ],
    rowTones: ['amber', 'pink', 'green', 'green'],
    pills: [
      { avatar: AVATAR_B, label: '거절 감지 → 대체 가게 섭외', sub: '도보 3분 연무장 와인바 매칭', dot: '✓', tone: 'green' },
      { avatar: AVATAR_C, label: '판단 이유 3줄 자동 저장', sub: '관제 화면 타임라인 즉시 반영', dot: 'AI', tone: 'violet' },
    ],
  },
  {
    name: '손님 릴레이',
    title: (
      <>
        1차에서 2차·3차로. <em>자연스럽게.</em>
      </>
    ),
    description:
      '1차 가게 테이블 QR을 찍으면 도보 5분 내 2차 추천 가게, 혜택, 성수역 막차 남은 시간, 따릉이 대여소까지 한 번에 안내합니다.',
    ctaLabel: '손님 화면 체험',
    href: '/guest/store-1',
    boardTitle: '손님 2차·3차 QR 릴레이 동선',
    boardBadge: '막차 23:42 · 따릉이 8대',
    tabs: ['추천 동선', 'QR 인증', '귀가 정보'],
    columns: ['단계', '인증 상태', '혜택·안내', '이동'],
    rows: [
      ['1차 성수 식사', 'QR 스캔', '2차 추천 2곳 생성', '출발'],
      ['2차 골목 호프', '인증 완료', '웰컴 드링크 적용', '도보 4분'],
      ['3차 심야 디저트', '릴레이 중', '체류 페이백 누적', '도보 3분'],
      ['귀가 막차 안내', '실시간 연동', '2호선 막차·따릉이', '성수역 3번'],
    ],
    rowTones: ['green', 'green', 'violet', 'amber'],
    pills: [
      { avatar: AVATAR_C, label: '2차 QR 인증 완료', sub: '1차 → 2차 이동선 지도 즉시 표시', dot: '✓', tone: 'green' },
      { avatar: AVATAR_A, label: '성수역 막차 48분 남음', sub: '인근 따릉이 8대 대여 가능', dot: 'AI', tone: 'violet' },
    ],
  },
  {
    name: '21시 관제',
    title: (
      <>
        골목 동선과 판단을. <em>실시간으로.</em>
      </>
    ),
    description:
      '카카오맵 위 손님 이동 동선과 에이전트 판단 근거를 실시간으로 띄우고, 21시 타임점프로 혼잡도 변화에 맞춰 동선을 재배치합니다.',
    ctaLabel: '관제 화면 열기',
    href: '/stage',
    boardTitle: '성수카페거리·뚝섬역 21시 관제',
    boardBadge: '21시 타임점프 지원',
    tabs: ['카카오맵 동선', '판단 타임라인', '금요일 밤 재생'],
    columns: ['관제 항목', '현재 상태', '조정 내용', '시각'],
    rows: [
      ['성수카페거리 인구', '여유 전환', '2차 추천 가중치+', '21:00'],
      ['1차->2차 이동선', '실시간 추적', '연결 팀 수 갱신', '21:05'],
      ['만석 업소 제어', '자동 제외', '대기 없는 가게 우선', '21:12'],
      ['심야 연장 판단', '23시 연장', '잔여 예산 내 확장', '21:15'],
    ],
    rowTones: ['violet', 'green', 'amber', 'green'],
    pills: [
      { avatar: AVATAR_A, label: '21시 상황 타임점프 실행', sub: '동선 재배치 및 3차 연장 완료', dot: '✓', tone: 'green' },
      { avatar: AVATAR_B, label: '서울 실시간 도시데이터 연동', sub: '서버 5분 캐시 · 출처 표기', dot: 'AI', tone: 'violet' },
    ],
  },
  {
    name: '다음 날 결산',
    title: (
      <>
        순증 매출 결산서. <em>버튼 하나로.</em>
      </>
    ),
    description:
      '행사 다음 날 아침 버튼 하나만 누르면 집행 예산, 2차·3차 연결 팀 수, 혜택비 1원당 순증 매출 추정 결산서를 완성합니다.',
    ctaLabel: '결산서 미리보기',
    href: '/settlement',
    boardTitle: '상인회 제출용 다음 날 결산서',
    boardBadge: '원클릭 리포트',
    tabs: ['순증 요약', '가게별 실적', '다음 회차 제안'],
    columns: ['결산 지표', '집계 상태', '추정 결과', '기준'],
    rows: [
      ['총 집행 혜택비', '한도 준수', '345,000원 / 50만', 'QR 인증'],
      ['2차·3차 연결', '집계 완료', '연쇄 소비 전환 추적', '실시간 DB'],
      ['혜택비 1원당 순증', '산출 완료', '추정 매출 배수 표시', '영수증 입력'],
      ['다음 회차 제안', 'AI 생성', '21시 한산 구간 집중', '판단 로그'],
    ],
    rowTones: ['green', 'green', 'violet', 'amber'],
    pills: [
      { avatar: AVATAR_C, label: '결산서 자동 작성 완료', sub: '상인회 보고용 1페이지 요약', dot: '✓', tone: 'green' },
      { avatar: AVATAR_A, label: '판단 기록 100% 감사 가능', sub: '기획·협상·조정 근거 첨부', dot: 'AI', tone: 'violet' },
    ],
  },
  {
    name: '체류 페이백',
    title: (
      <>
        타 상권 이탈 없이. <em>골목에 머물게.</em>
      </>
    ),
    description:
      '당일 성수 상권 내 누적 10만 원·20만 원 소비 시 단계별 페이백을 제공해 다른 상권으로 빠져나가지 않고 3차까지 머물게 합니다.',
    ctaLabel: '페이백 체험하기',
    href: '/guest/store-1',
    boardTitle: '상권 체류 누적 페이백 트래커',
    boardBadge: 'POS 없이 QR+영수증',
    tabs: ['누적 구간', '이탈 방지', '예산 통제'],
    columns: ['체류 구간', '달성 상태', '리워드 혜택', '방식'],
    rows: [
      ['1차 소비 인증', '기본 적립', '영수증 금액 누적', 'QR 스캔'],
      ['누적 10만 원 달성', '1단계 해금', '5,000원 골목 페이백', '상권 내 사용'],
      ['누적 20만 원 달성', '2단계 해금', '15,000원 추가 리워드', '3차 재방문'],
      ['예산 상한 제어', '자동 잠금', '50만 원 한도 보호', '실시간 차감'],
    ],
    rowTones: ['green', 'violet', 'violet', 'amber'],
    pills: [
      { avatar: AVATAR_B, label: '누적 10만 원 구간 돌파', sub: '성수 골목 5,000원 페이백 지급', dot: '✓', tone: 'green' },
      { avatar: AVATAR_C, label: 'POS 단말 없이 즉시 검증', sub: '현장 QR 인증 + 영수증 기록', dot: 'AI', tone: 'violet' },
    ],
  },
  {
    name: '3분 시연',
    title: (
      <>
        심사위원 휴대폰으로. <em>직접 체험.</em>
      </>
    ),
    description:
      '앱 설치 없이 QR만 스캔하면 심사위원이 직접 사장님 거절과 손님 2차 인증을 입력하고, 큰 화면 지도에 반영되는 과정을 봅니다.',
    ctaLabel: '3분 시연 런처',
    href: '/demo',
    boardTitle: '해커톤 3분 라이브 시연 시나리오',
    boardBadge: 'QR 동시 참여',
    tabs: ['5단계 흐름', 'QR 코드', '실시간 상태'],
    columns: ['시연 단계', '준비 상태', '체험 화면', '소요'],
    rows: [
      ['1. 목표·예산 지시', '준비 완료', '상인회장 화면 (/chair)', '30초'],
      ['2. 사장님 거절 협상', 'QR 연결', '사장님 채팅 (/owner)', '45초'],
      ['3. 손님 2·3차 인증', 'QR 연결', '손님 화면 (/guest)', '45초'],
      ['4~5. 21시 조정·결산', '준비 완료', '관제·결산 (/stage)', '60초'],
    ],
    rowTones: ['green', 'violet', 'violet', 'green'],
    pills: [
      { avatar: AVATAR_A, label: '심사위원 QR 즉시 접속 가능', sub: '입력한 협상·인증이 지도에 즉시 반영', dot: '✓', tone: 'green' },
      { avatar: AVATAR_B, label: '원클릭 상태 초기화 지원', sub: '발표 직전 깔끔하게 리셋', dot: 'AI', tone: 'violet' },
    ],
  },
];

function AgentPanel({ agent, active, leaving, index }) {
  return (
    <div
      id={`agents-panel-${index}`}
      role="tabpanel"
      aria-labelledby={`agents-tab-${index}`}
      hidden={!active}
      className={`panel ${leaving ? 'leaving' : ''}`}
    >
      <div className="copy">
        <h3>{agent.title}</h3>
        <p>{agent.description}</p>
        <a className="cta" href={agent.href}>
          {agent.ctaLabel}
          <svg className="arrow" width="12" height="10" viewBox="0 0 12 10" fill="none" aria-hidden="true">
            <path
              d="M6.5.75 10.75 5 6.5 9.25M10.5 5H1"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
      </div>

      <div className="artwork">
        <div className="board-window" aria-label={`${agent.name} 시연 화면 미리보기`}>
          <div className="board-rail" aria-hidden="true">
            <span className="rail-bars">
              <b />
              <b />
              <b />
            </span>
            <span className="rail-dot active" />
            <span className="rail-dot" />
            <span className="rail-dot" />
            <span className="rail-dot" />
          </div>
          <div className="board-main">
            <div className="board-top">
              <div className="board-title">{agent.boardTitle}</div>
              <span className="board-badge">{agent.boardBadge}</span>
            </div>
            <div className="board-subtabs">
              {agent.tabs.map((tab, tIdx) => (
                <span key={tab} className={tIdx === 0 ? 'on' : ''}>
                  {tab}
                </span>
              ))}
            </div>
            <div className="board-table">
              <div className="board-head">
                {agent.columns.map((col) => (
                  <div key={col}>{col}</div>
                ))}
              </div>
              {agent.rows.map((row, rIdx) => (
                <div className="board-row" key={row[0]}>
                  <div>{row[0]}</div>
                  <div className={`status-cell ${agent.rowTones[rIdx]}`}>{row[1]}</div>
                  <div>{row[2]}</div>
                  <div>{row[3]}</div>
                </div>
              ))}
            </div>

            <div className="agent-stack">
              {agent.pills.map((pill) => (
                <div className="agent-pill" key={pill.label}>
                  <img className="pill-avatar" src={pill.avatar} alt="" />
                  <div className="pill-copy">
                    <div className="pill-label">{pill.label}</div>
                    <div className="pill-sub">{pill.sub}</div>
                  </div>
                  <span className={`pill-dot ${pill.tone === 'violet' ? 'violet' : ''}`}>{pill.dot}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [selected, setSelected] = useState(0);
  const [shown, setShown] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const timer = useRef(null);
  const buttons = useRef([]);

  function select(index) {
    if (index === selected) return;
    clearTimeout(timer.current);
    setSelected(index);
    setLeaving(true);
    timer.current = setTimeout(() => {
      setShown(index);
      setLeaving(false);
    }, 100);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  function keyboard(e, i) {
    let next;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % agents.length;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i + agents.length - 1) % agents.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = agents.length - 1;
    if (next !== undefined) {
      e.preventDefault();
      select(next);
      buttons.current[next]?.focus();
    }
  }

  return (
    <div id="agents">
      <section className="agents-section" aria-labelledby="agents-section-heading">
        <div className="container">
          <h2 id="agents-section-heading">에이전트와 함께 밤 상권을 운영하세요</h2>
          <div className="tabs-shell">
            <div className="tabs" role="tablist" aria-label="골목 매니저 기능 탭">
              {agents.map((a, i) => (
                <button
                  key={a.name}
                  type="button"
                  ref={(e) => {
                    buttons.current[i] = e;
                  }}
                  id={`agents-tab-${i}`}
                  role="tab"
                  aria-controls={`agents-panel-${i}`}
                  aria-selected={selected === i}
                  tabIndex={selected === i ? 0 : -1}
                  className={selected === i ? 'selected' : ''}
                  onClick={() => select(i)}
                  onKeyDown={(e) => keyboard(e, i)}
                >
                  <span>{a.name}</span>
                  <i />
                </button>
              ))}
            </div>
            <div className="panels">
              {agents.map((agent, i) => (
                <AgentPanel key={agent.name} agent={agent} index={i} active={shown === i} leaving={leaving} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
