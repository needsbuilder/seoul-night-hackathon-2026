import { useEffect, useRef, useState } from "react";
import { X, Plus, ChevronRight, ArrowRight, Sparkles } from "lucide-react";
import {
  amount,
  areas,
  clock,
  countAt,
  dealFor,
  kinds,
  mismatch,
  paid,
  paidAt,
  proposal,
  rank,
  settlement,
  span,
  status,
} from "@/lib/market";
import { fields, SPACE_KEY, useApp } from "./context";
import { Conditions, Details, Messages } from "./People";
import { plan } from "@/lib/planner";
import { Badge, Timeline, Plan } from "./Host";
import { codeFor, QR, Redeem, Share } from "./QR";
import { seoulMeta } from "@/lib/seoul";
function Create() {
  const { e, space, busy, run, modal } = useApp(),
    newEvent = modal === "새 행사 등록";
  const [venueText, setVenueText] = useState(e.venue || "KT&G 상상플래닛"),
    [people, setPeople] = useState("60"),
    [price, setPrice] = useState("30000");
  const budget = Number(people) * Number(price);
  const areaOptions = Array.from(
    new Set([
      e.area || areas[0],
      ...areas,
      ...space.events.map((ev) => ev.area).filter((x): x is string => Boolean(x)),
    ]),
  );
  return (
    <form
      className="stack"
      onSubmit={(ev) => {
        const data = fields(ev);
        run(
          newEvent ? "create" : "register",
          newEvent
            ? { ...data, budget: String(budget), auto: data.auto === "on" }
            : data,
          newEvent ? "" : "등록한 매장으로 전환했어요.",
        );
      }}
    >
      <label>
        {newEvent ? "행사명" : "매장명"}
        <input
          name="name"
          required
          maxLength={newEvent ? 36 : 24}
          placeholder={newEvent ? "예시) 성수 크리에이터 나잇" : "매장명 입력"}
        />
      </label>
      {newEvent ? (
        <>
          <label>
            행사 장소 (서울 어디든 입력 가능)
            <input
              name="venue"
              required
              maxLength={40}
              value={venueText}
              onChange={(ev) => setVenueText(ev.target.value)}
              placeholder="예시) KT&G 상상플래닛, 홍대입구역, 코엑스, 강남역"
            />
          </label>
          <div className="row examples">
            {["KT&G 상상플래닛", "홍대입구역", "강남역", "코엑스"].map(
              (preset) => (
                <button
                  type="button"
                  key={preset}
                  className="btn"
                  onClick={() => setVenueText(preset)}
                >
                  {preset}
                </button>
              ),
            )}
          </div>
          <label>
            행사 날짜
            <input name="date" type="date" required defaultValue={e.date} />
          </label>
          <div className="pair">
            <label>
              신청 인원 (명)
              <input
                type="number"
                name="people"
                min="1"
                max="500"
                required
                value={people}
                onChange={(ev) => setPeople(ev.target.value)}
              />
            </label>
            <label>
              한 장 금액 (원)
              <input
                type="number"
                name="price"
                min="1"
                max="1000000"
                required
                value={price}
                onChange={(ev) => setPrice(ev.target.value)}
              />
            </label>
          </div>
          <p className="notice between">
            필요한 식권 예산 <b>{amount(budget)}</b>
          </p>
        </>
      ) : (
        <>
          <div className="pair">
            <label>
              지역
              <select name="area" defaultValue={e.area || areas[0]}>
                {areaOptions.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              업종
              <select name="kind">
                {kinds.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="pair">
            <label>
              직선거리 (m)
              <input type="number" name="distance" min="1" required />
            </label>
            <label>
              최대 인원
              <input name="max" required type="number" min="1" max="500" />
            </label>
          </div>
        </>
      )}
      <div className="pair">
        <label>
          사용 시작
          <input name="from" type="time" required defaultValue="18:00" />
        </label>
        <label>
          사용 종료
          <input name="until" type="time" required defaultValue="00:00" />
        </label>
      </div>
      {newEvent ? (
        <>
          <label>
            지급 주체
            <input name="payer" required defaultValue={e.payer} />
          </label>
          <label>
            정산 예정일
            <input name="due" type="date" required defaultValue={e.due} />
          </label>
          <label className="row">
            <input name="auto" type="checkbox" />
            찾은 매장에 확인 없이 바로 제안
          </label>
          <small>
            서울 장소를 입력하면 카카오맵으로 주변 식당을 찾고, 가장 가까운
            서울시 실시간 상권(119개 POI)과 추정매출 데이터를 자동 연동해요.
          </small>
        </>
      ) : (
        <small>
          등록한 매장은 운영진에게 공개되고 조건이 맞는 행사 제안을 받을 수
          있어요.
        </small>
      )}
      <button className="btn primary" disabled={busy}>
        {busy && newEvent
          ? "주변 매장·상권 조회 중…"
          : newEvent
            ? "등록하고 매장 찾기"
            : "매장 등록하기"}
      </button>
    </form>
  );
}
function Detail() {
  const { e, s, go, space, run, busy, open } = useApp(),
    d = dealFor(e, s.id),
    c =
      plan(space, e).find((x) => x.s === s) ??
      rank(space, e).find((x) => x.s === s);
  return (
    <>
      <Details shop={s} />
      {d ? (
        <>
          <div className="between">
            <Badge value={status(e, d)} />
            <b>
              {span(d.from, d.until)} · {d.count}명
            </b>
          </div>
          <Messages d={d} />
          {status(e, d) === "승인 대기" && (
            <div className="row">
              <button
                className="btn"
                disabled={busy}
                onClick={() => run("decline", {}, "신청을 거절했어요.")}
              >
                거절
              </button>
              <button
                className="btn primary full"
                disabled={busy}
                onClick={() => run("approve", {}, "참여를 승인했어요.")}
              >
                참여 승인
              </button>
            </div>
          )}
          {d.status === "accepted" && (
            <button className="btn" onClick={() => open("정산 명세서")}>
              사용 내역 및 정산 예정액
            </button>
          )}
        </>
      ) : c ? (
        <>
          <h3>
            <Sparkles />
            제휴 제안서
          </h3>
          <small>
            {c.reason}
            <br />
            행사 시간과 매장 영업시간이 겹치는 구간에 맞췄어요. 상권 상황은 개별
            매장의 빈자리와 다를 수 있어요.
          </small>
          <p className="notice">{proposal(e, c, s)}</p>
          <button
            className="btn primary"
            disabled={busy}
            onClick={() => run("invite", {}, "앱 안에서 제안했어요.", true)}
          >
            매장에 제안하기
          </button>
        </>
      ) : (
        <p>현재 모집 가능한 시간이 없거나 식권을 모두 사용했어요.</p>
      )}
      <button className="link" onClick={() => go("사장님", s)}>
        이 매장 사장님으로 보기
        <ArrowRight />
      </button>
    </>
  );
}
function Statement() {
  const { e, s, page, run, busy, go } = useApp(),
    d = dealFor(e, s.id)!,
    n = countAt(e, s.id);
  const [qty, set] = useState(String(d.expected ?? n));
  const diff = Number(qty) - n;
  return (
    <>
      <div className="between">
        <h3>{s.name}</h3>
        <Badge value={settlement(e, d)} />
      </div>
      <strong>{amount(paidAt(e, s.id))}</strong>
      <Conditions />
      {mismatch(e, d) && (
        <div className="notice">
          {n === d.expected ? (
            "새 사용 건이 추가되어 양쪽 건수가 일치합니다. 매장 재확인이 필요해요."
          ) : (
            <>
              매장 {d.expected}건과 식권 기록 {n}건이 {Math.abs(n - d.expected!)}건
              달라요. 아래 기록의 시각과 금액을 대조해 주세요.
            </>
          )}
          <br />
          매장 의견 · {d.issue}
        </div>
      )}
      <details open>
        <summary>식권 사용 기록 {n}건</summary>
        <div className="receipts">
          {e.uses
            .filter((u) => u.shop === s.id)
            .map((u, i) => (
              <div key={i} className="between">
                <span>
                  #{u.ticket} · {clock(u.time)}
                </span>
                <b>{amount(paid(e, u))}</b>
              </div>
            ))}
        </div>
      </details>
      {page === "사장님" ? (
        <form
          className="stack"
          onSubmit={(ev) =>
            run(
              "reconcile",
              fields(ev),
              diff ? "차이를 운영진에게 알렸어요." : "사용 기록을 확인했어요.",
            )
          }
        >
          <label>
            매장에서 확인한 건수
            <input
              type="number"
              min="0"
              max="500"
              name="expected"
              required
              value={qty}
              onChange={(ev) => set(ev.target.value)}
            />
          </label>
          {!!diff && (
            <label>
              확인이 필요한 내용
              <input
                name="issue"
                required
                placeholder="예시) 21시 2인 방문 중 1건 누락"
                maxLength={180}
              />
            </label>
          )}
          <button className="btn primary" disabled={busy}>
            {diff ? "차이 알리기" : "기록 일치 확인"}
          </button>
        </form>
      ) : (
        <>
          {mismatch(e, d) && (
            <form
              className="stack"
              onSubmit={(ev) =>
                run("note", fields(ev), "매장에 확인 요청을 보냈어요.")
              }
            >
              <textarea
                name="text"
                required
                defaultValue={
                  "식권 사용 기록은 " +
                  n +
                  "건입니다. 방문 시각과 식권 번호를 대조해 주세요."
                }
              />
              <button className="btn primary" disabled={busy}>
                매장에 확인 요청
              </button>
            </form>
          )}
          <button className="link" onClick={() => go("사장님", s)}>
            사장님 화면으로
            <ArrowRight />
          </button>
        </>
      )}
    </>
  );
}
export function Sheet({ error }: { error: string }) {
  const { modal, open, e, space, s, select, run, busy, go } = useApp();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={modal}
      onCancel={() => open("")}
      onClick={(ev) => {
        if (ev.target === ref.current) open("");
      }}
    >
      <div>
        <div className="between dialogTitle">
          <h2>{modal}</h2>
          <button className="icon" aria-label="닫기" onClick={() => open("")}>
            <X />
          </button>
        </div>
        <div className="stack inset">
          {modal === "행사 선택" && (
            <>
              {space.events.map((item) => (
                <button
                  className="between result"
                  key={item.id}
                  onClick={() => select(item.id)}
                >
                  <span>
                    <b>{item.name}</b>
                    <small>
                      {item.date} · {item.venue || "KT&G 상상플래닛"} ·{" "}
                      {span(item.start, item.end)}
                    </small>
                  </span>
                  <ChevronRight />
                </button>
              ))}
              <Conditions />
              <button className="btn" onClick={() => open("새 행사 등록")}>
                <Plus />새 행사 등록
              </button>
            </>
          )}
          {(modal === "새 행사 등록" || modal === "매장 등록") && <Create />}
          {modal === "섭외 계획" && <Plan />}
          {modal === "매장 상세" && <Detail />}
          {modal === "정산 명세서" && <Statement />}
          {modal === "매장 QR" && (
            <>
              <h3>{s.name}</h3>
              <QR value={codeFor(space.id, e.id, s.id, s.code)} />
              <p>
                직원이 바쁠 때는 참가자가 이 QR을 스캔해도 사용이 확인돼요.
              </p>
            </>
          )}
          {modal === "식권 사용" && <Redeem />}
          {modal === "공유하기" && <Share />}
          {modal === "활동 기록" && <Timeline all />}
          {modal === "이용 안내" && (
            <>
              <h3>행사와 성수 골목 매장을 AI로 연결해요</h3>
              <p>
                오늘 성수 해커톤 자유식권 현장 인터뷰에서 발견한 두 가지 문제(직접
                섭외 부담·후불 정산 불안)를 푸는 제휴 플랫폼입니다.
              </p>
              <ol className="guideList">
                <li>
                  <b>운영진</b> · 서울 열린데이터 2종을 바탕으로 AI가 추천한
                  매장에 제휴 제안을 보냅니다.
                </li>
                <li>
                  <b>사장님</b> · 지급 조건을 묻거나 “밤 9시부터 8명”처럼 말하면
                  AI가 조건을 정리하고 확정합니다.
                </li>
                <li>
                  <b>참가자</b> · 쓸 금액을 넣고 직원 확인을 받으면
                  남은 금액이 바로 줄어듭니다.
                </li>
                <li>
                  <b>정산</b> · 양측 사용 기록을 대조하고 불일치 건만 따로
                  확인합니다.
                </li>
              </ol>
              <small>
                상단에서 역할을 바꿔 가며 전체 흐름을 볼 수 있어요.
              </small>
              <button
                className="btn primary"
                onClick={() =>
                  go(
                    "사장님",
                    space.shops.find(
                      (x) => dealFor(e, x.id)?.status === "invited",
                    ),
                  )
                }
              >
                사장님 AI 협상 보기
              </button>
              <button
                className="btn"
                onClick={() => go("참가자")}
              >
                참가자 식권 화면 보기
              </button>
              <button
                className="link"
                onClick={() => {
                  localStorage.removeItem(SPACE_KEY);
                  location.href = "/";
                }}
              >
                처음부터 다시 시작
              </button>
            </>
          )}
          {modal === "데이터 출처" && (
            <>
              <h3>서울 열린데이터광장 2종 결합</h3>
              <div className="sourceBlock">
                <a
                  className="link"
                  target="_blank"
                  rel="noreferrer"
                  href={seoulMeta.citydata.url}
                >
                  1. {seoulMeta.citydata.name} ({seoulMeta.citydata.id})
                </a>
                <p>
                  성수카페거리·뚝섬역 {seoulMeta.citydata.count}회 실측 스냅샷(
                  {seoulMeta.citydata.collectedFrom.slice(0, 16)} ~{" "}
                  {seoulMeta.citydata.lastUpdated.slice(11, 16)}) 및 서울 주요
                  119개 상권 POI 실시간 OpenAPI 연동. 새 행사 등록 시 가장 가까운
                  서울 상권의 실시간 유동인구·업종 혼잡도를 즉시 조회합니다.
                </p>
              </div>
              <div className="sourceBlock">
                <a
                  className="link"
                  target="_blank"
                  rel="noreferrer"
                  href={seoulMeta.sales.url}
                >
                  2. {seoulMeta.sales.name} ({seoulMeta.sales.id})
                </a>
                <p>
                  기준 기간: {seoulMeta.sales.quarter} ({seoulMeta.sales.collectedAt.slice(0, 10)}{" "}
                  OpenAPI 수집, 서울 주요 {seoulMeta.sales.districtCount}개 상권).
                  17~21시 대비 21~24시 매출 공백률을 계산해 AI 섭외 우선순위와
                  제안 근거에 활용합니다.
                </p>
              </div>
              <div className="sourceBlock">
                <b>새 행사의 인원을 나누는 방법</b>
                <p>
                  업종이 덜 붐빈 정도와 21~24시 매출 비중이 서울 평균보다 낮은
                  정도를 반반 반영해 여유를 추정하고, 매장 최대 인원과 행사 시간에
                  여는 만큼 곱해 나눕니다. 가게별 빈자리가 아니라 동네·업종 단위
                  추정입니다.
                </p>
              </div>
              <div className="sourceBlock">
                <b>기본 매장(성수 10곳) · 카카오 로컬 API(서울 전역)</b>
                <p>
                  기본 매장은 팀 현장 조사 ‘성수 상상플래닛 근처 맛집’ 8곳
                  (2026.12.18 Google 지도 조회)과 해커톤 자유식권 사용처
                  2곳(RSG 성수·정든식당, 공개된 매장 소개 조회)을 쓰며, 새 행사에
                  서울 다른 장소를 입력하면 카카오 로컬 API로 주변 실제 음식점을 자동
                  조회합니다.
                </p>
              </div>
              <div className="sourceBlock">
                <b>예시 값</b>
                <p>
                  매장별 최대 인원, 제휴 상태와 답변, 식권 사용 기록은 예시
                  값입니다. 실제 매장에 제안을 보내거나 송금하지 않습니다.
                </p>
              </div>
              <small>
                AI는 운영진 우선순위와 사장님 답장 조건 해석에만 쓰이며, 식권
                수량·시간 제한·정산 금액은 서버가 검증하고 계산합니다.
              </small>
            </>
          )}
          {error && <p role="alert">{error}</p>}
        </div>
      </div>
    </dialog>
  );
}
