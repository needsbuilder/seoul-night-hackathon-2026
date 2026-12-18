import { plan, waiting, unassigned } from "@/lib/planner";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Download,
  Sparkles,
  Store,
  Ticket,
  Wallet,
  Search,
  Send,
  ReceiptText,
} from "lucide-react";
import {
  accepted,
  amount,
  clock,
  countAt,
  dealFor,
  gap,
  issued,
  mismatch,
  rank,
  relativeTime,
  remaining,
  settlement,
  shopsFor,
  slots,
  status,
  type Shop,
} from "@/lib/market";
import { useApp } from "./context";
import { Dish, Night } from "./Art";
import { AlleyMap } from "./SeoulData";
import { Finder } from "./Finder";

export function Identity({ shop }: { shop: Shop }) {
  return (
    <span className="identity">
      <Dish shop={shop} />
      <span>
        <b>{shop.name}</b>
        <small>
          {shop.info?.category || shop.kind} · {shop.distance}m
        </small>
      </span>
    </span>
  );
}
export function Badge({ value }: { value: string }) {
  return (
    <span className="badge" data-state={value}>
      {value}
    </span>
  );
}
export function Timeline({ all = false }: { all?: boolean }) {
  const { e } = useApp();
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="timeline">
      {e.logs.slice(0, all ? undefined : 4).map(({ time, at, text }, i) => (
        <div key={i}>
          <time>{relativeTime(at, time, nowMs)}</time>
          <span>{text}</span>
        </div>
      ))}
    </div>
  );
}
function Assistant() {
  const { e, space, open, go } = useApp();
  const need = gap(e),
    c = plan(space, e)[0],
    problem = accepted(e).find((d) => mismatch(e, d));
  const name = space.shops.find((s) => s.id === problem?.id)?.name;
  const applied = e.deals.find(
    (d) => d.status === "applied" && d.until > e.now,
  );
  const show = need > 0 && c;
  return (
    <section className="panel assistant">
      <h2>
        <Sparkles />
        AI 매니저
      </h2>
      {problem ? (
        <>
          <h3>{name} 정산을 확인해 주세요</h3>
          <p>
            {problem.expected === countAt(e, problem.id) ? (
              "추가 사용으로 건수가 일치해요. 매장 재확인을 기다리고 있어요."
            ) : (
              <>
                매장 기록과 QR 사용량이{" "}
                {Math.abs(problem.expected! - countAt(e, problem.id))}건 달라요.
                매장 의견을 확인해 주세요.
              </>
            )}
          </p>
        </>
      ) : e.now >= e.end ? (
        <>
          <h3>행사가 끝났어요</h3>
          <p>매장별 사용 기록을 대조하고 정산 예정액을 확인해 주세요.</p>
        </>
      ) : need ? (
        <>
          <h3>
            <em>{need}명</em>이 갈 매장이 더 필요해요
          </h3>
          <p>
            식권이 {remaining(e)}장 남았고, 확정 매장에 {remaining(e) - need}
            명이 더 갈 수 있어요.{" "}
            {waiting(e) > 0 && waiting(e) + "명분을 협의 중이에요. "}{" "}
            {c ? (
              <>
                <b>{c.s.name}</b>에 {c.count}명 제휴를 제안해 보세요.
              </>
            ) : waiting(e) ? (
              "대기 중인 제안과 신청을 확인해 주세요."
            ) : (
              "지금은 추가로 제안할 매장이 없어요."
            )}
          </p>
        </>
      ) : (
        <>
          <h3>남은 식권을 모두 받을 수 있어요</h3>
          <p>매장별 마감 시간과 잔여 인원을 반영해 사용처를 안내하고 있어요.</p>
        </>
      )}
      <button
        className="btn soft full"
        onClick={() =>
          problem || e.now >= e.end
            ? go("정산 관리")
            : show
              ? open("섭외 계획")
              : applied
                ? open(
                    "매장 상세",
                    space.shops.find((x) => x.id === applied.id),
                  )
                : go("매장 찾기")
        }
      >
        {problem || e.now >= e.end
          ? "정산 내역 확인"
          : show
            ? "추천 섭외안 보기"
            : applied
              ? "지원 매장 보기"
              : "주변 매장 보기"}
        <ArrowRight />
      </button>
      <small className="aiBasis">
        {e.area || "성수카페거리"} 실시간 상권(OA-21285)·야간 매출(OA-15572)
        반영
      </small>
    </section>
  );
}
export function Auto() {
  const { e, run, busy } = useApp();
  return (
    <button
      className="switch"
      role="switch"
      aria-checked={e.auto}
      disabled={busy}
      onClick={() =>
        run(
          "auto",
          {},
          e.auto
            ? "자동 섭외를 껐어요."
            : "부족한 인원만큼 앱 안에서 제안을 보냅니다.",
        )
      }
    >
      자동 섭외
      <i />
    </button>
  );
}
export function Dashboard() {
  const { space, e, open, go } = useApp();
  const [filter, setFilter] = useState("전체");
  const n = e.uses.length,
    total = issued(e),
    pct = Math.floor((n / total) * 100);
  const rows = e.deals.filter(
    (d) =>
      filter === "전체" ||
      (filter === "확정"
        ? d.status === "accepted"
        : ["답변 대기", "승인 대기"].includes(status(e, d))),
  );
  return (
    <>
      <div className="stats">
        <section className="panel stat balance">
          <Night />
          <div>
            <Wallet />
            남은 예산
          </div>
          <strong>{amount(e.budget - n * e.price)}</strong>
          <span>전체 예산 {amount(e.budget)}</span>
        </section>
        <section className="panel stat">
          <div>
            <Ticket />
            식권 사용<em>{pct}%</em>
          </div>
          <strong>
            {n}장 <small>/ {total}장</small>
          </strong>
          <div className="track">
            <i style={{ width: pct + "%" }} />
          </div>
        </section>
        <section className="panel stat">
          <div>
            <Store />
            제휴 매장
            <button
              aria-label="제휴 매장 둘러보기"
              onClick={() => go("매장 찾기")}
            >
              <ArrowUpRight />
            </button>
          </div>
          <strong>{accepted(e).length}곳</strong>
          <span>
            답변 대기{" "}
            <b>{e.deals.filter((d) => status(e, d) === "답변 대기").length}</b>
            곳　 승인 대기{" "}
            <b>{e.deals.filter((d) => status(e, d) === "승인 대기").length}</b>
            곳
          </span>
        </section>
      </div>
      <div className="columns">
        <section className="panel table">
          <div className="between sectionTitle">
            <h2>매장별 현황</h2>
            <Auto />
          </div>
          <div className="tabs">
            {["전체", "확정", "협의 중"].map((t) => (
              <button
                key={t}
                aria-pressed={filter === t}
                onClick={() => setFilter(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="tr th">
            <span>매장명</span>
            <span>제휴 상태</span>
            <span>사용 시간</span>
            <span>사용 / 한도</span>
          </div>
          {rows.map((d) => {
            const s = space.shops.find((x) => x.id === d.id)!;
            return (
              <button
                className="tr"
                key={s.id}
                onClick={() => open("매장 상세", s)}
              >
                <Identity shop={s} />
                <Badge value={status(e, d)} />
                <span>
                  {clock(d.from)} ~ {clock(d.until)}
                </span>
                <span>
                  <b>{d.status === "accepted" ? countAt(e, d.id) : "-"}</b> /{" "}
                  {d.count}명
                </span>
                <ChevronRight />
              </button>
            );
          })}
          {!rows.length && <p className="empty">해당하는 매장이 없어요.</p>}
          <button className="more" onClick={() => go("매장 찾기")}>
            <Search />
            주변 매장 찾기
          </button>
        </section>
        <aside>
          <Assistant />
          <section className="panel inset activityPanel">
            <div className="between">
              <h2>최근 활동</h2>
              <button className="link" onClick={() => open("활동 기록")}>
                전체 보기
                <ChevronRight />
              </button>
            </div>
            <Timeline />
          </section>
        </aside>
      </div>
    </>
  );
}
export function Directory() {
  const { space, e, open, finding } = useApp();
  const [q, setQ] = useState(""),
    [only, setOnly] = useState(false);
  const localShops = shopsFor(space, e);
  // 첫 배정에는 나눈 결과를, 사용이 시작되거나 우선순위를 정한 뒤에는 제휴 상태를 보여준다.
  const first =
    !e.uses.length &&
    (e.preference?.criterion || "기본 추천") === "기본 추천";
  const planned = first ? plan(space, e) : [];
  const assigned = new Set(planned.map((c) => c.s.id));
  const candidates = [
    ...planned,
    ...rank(space, e).filter((c) => !assigned.has(c.s.id)),
  ];
  const rows = [
    ...candidates.map((c) => c.s),
    ...localShops.filter((s) => !candidates.some((c) => c.s === s) && !only),
  ].filter((s) =>
    [s.name, s.info?.menu, s.info?.category, s.kind]
      .join(" ")
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );
  const list = (
    <section className="panel inset stack">
      <div className="between">
        <h2>주변 매장 {localShops.length}곳</h2>
        <Auto />
      </div>
      {first ? (
        <p>
          배정한 인원이 많은 순서예요. 매장을 누르면 제안 조건을 확인하고 한
          곳씩 제안할 수 있어요.
        </p>
      ) : (
        <p>
          {e.venue || "KT&G 상상플래닛"}({e.area || "성수카페거리"}) 기준으로
          가까우면서 행사 시간에 영업하고, 인원을 많이 받을 수 있는 매장을 먼저
          보여줘요. 서울시 실시간 상권(OA-21285)과 21~24시 매출
          공백(OA-15572)을 함께 반영해요.
        </p>
      )}
      {!first && <AlleyMap />}
      <button className="btn soft" onClick={() => open("섭외 계획")}>
        <Sparkles />
        조건에 맞춰 섭외 계획 세우기
      </button>
      <div className="row search">
        <input
          type="search"
          value={q}
          onChange={(ev) => setQ(ev.target.value)}
          placeholder="매장명, 메뉴, 업종 검색"
        />
        <label>
          <input
            type="checkbox"
            checked={only}
            onChange={(ev) => setOnly(ev.target.checked)}
          />
          제안 가능만
        </label>
      </div>
      <div className="grid">
        {rows.map((s) => {
          const c = candidates.find((x) => x.s === s),
            d = dealFor(e, s.id);
          return (
            <button
              key={s.id}
              className="result"
              onClick={() => open("매장 상세", s)}
            >
              <div className="between">
                <Identity shop={s} />
                {d ? (
                  <Badge value={status(e, d)} />
                ) : c ? (
                  <span className="link">
                    <Send />
                    제안하기
                  </span>
                ) : (
                  <small>{slots(e, s) ? "모집 종료" : "시간 외"}</small>
                )}
              </div>
              <p>{s.info?.menu || s.kind}</p>
              <small>
                {c
                  ? c.reason +
                    (assigned.has(s.id) ? " · " : " · 최대 ") +
                    c.count +
                    "명" +
                    (assigned.has(s.id) ? " 배정" : "")
                  : s.info?.address || s.area}
              </small>
            </button>
          );
        })}
      </div>
      {!rows.length && <p>검색 결과가 없어요.</p>}
      <small>
        실제 매장 정보에 시연용 수용 인원과 제휴 상태를 적용했습니다. 거리는
        직선 기준입니다.
      </small>
    </section>
  );
  return first ? (
    <div className="stack">
      <Finder />
      {finding !== e.id && list}
    </div>
  ) : (
    list
  );
}
export function Ledger() {
  const { e, space, open } = useApp();
  const rows = accepted(e)
    .map((d) => ({
      d,
      s: space.shops.find((x) => x.id === d.id)!,
      n: countAt(e, d.id),
    }))
    .sort((a, b) => Number(mismatch(e, b.d)) - Number(mismatch(e, a.d)));
  function download() {
    const csv = [
      [
        "매장",
        "QR 사용 건수",
        "단가",
        "정산 예정액",
        "매장 기록",
        "대조 상태",
        "지급 주체",
        "정산 예정일",
      ],
      ...rows.map(({ s, d, n }) => [
        s.name,
        n,
        e.price,
        n * e.price,
        d.expected ?? "",
        settlement(e, d),
        e.payer,
        e.due,
      ]),
    ]
      .map((r) =>
        r
          .map(
            (v) =>
              '"' +
              String(v)
                .replace(/^([\s]*[=+@-])/, "'$1")
                .replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }),
    );
    a.download = e.name + " 정산대조.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  return (
    <section className="panel inset stack">
      <div className="between">
        <h2>
          <ReceiptText />
          정산 예정액
        </h2>
        <button className="btn" onClick={download}>
          <Download />
          CSV 저장
        </button>
      </div>
      <strong>{amount(e.uses.length * e.price)}</strong>
      <p>
        {e.payer} · {e.due} 지급 예정
        <br />
        {amount(e.price)} × {e.uses.length}건 · 잔여 예산{" "}
        {amount(e.budget - e.uses.length * e.price)}
      </p>
      <div className="notice">
        {rows.some((r) => mismatch(e, r.d))
          ? "기록이 다른 매장을 위에 모았어요. 명세서에서 차이와 매장 의견을 확인하세요."
          : "매장별 QR 기록과 사장님이 입력한 건수를 대조합니다."}
      </div>
      <div>
        {rows.map(({ d, s, n }) => (
          <button
            className="tr ledger"
            key={s.id}
            onClick={() => open("정산 명세서", s)}
          >
            <Identity shop={s} />
            <Badge value={settlement(e, d)} />
            <span>{n}건</span>
            <b>{amount(e.price * n)}</b>
            <ChevronRight />
          </button>
        ))}
        {!rows.length && <p>확정된 매장이 없어요.</p>}
      </div>
    </section>
  );
}

export function Plan() {
  const { space, e, open, busy, run } = useApp();
  const candidates = plan(space, e);
  const [text, set] = useState(e.preference?.text || "");
  const missing = unassigned(e) - candidates.reduce((n, c) => n + c.count, 0);
  return (
    <>
      <p>
        추가로 {gap(e)}명이 필요하고 {waiting(e)}명분을 협의 중이에요. 우선{" "}
        {unassigned(e)}명을 받을 매장을 찾습니다.
      </p>
      <form
        className="stack compact"
        onSubmit={(ev) => {
          ev.preventDefault();
          run("plan", { text }, "", true);
        }}
      >
        <label>
          어떤 매장을 먼저 찾을까요?
          <input
            required
            maxLength={160}
            value={text}
            onChange={(ev) => set(ev.target.value)}
            placeholder="예시) 혼밥하기 좋은 곳부터 찾아줘"
          />
        </label>
        <div className="row examples">
          {[
            "야간 매출 공백 큰 곳부터 찾아줘",
            "혼밥하기 좋은 곳부터 찾아줘",
            "밤늦게까지 여는 곳 우선",
            "빨리 먹고 나올 수 있는 곳",
          ].map((preset) => (
            <button
              type="button"
              key={preset}
              className="btn"
              disabled={busy}
              onClick={() => {
                set(preset);
                run("plan", { text: preset }, "", true);
              }}
            >
              {preset}
            </button>
          ))}
        </div>
        <button className="btn soft" disabled={busy}>
          <Sparkles />
          {busy ? "확인 중…" : "조건 반영하기"}
        </button>
        <small>
          입력한 조건만 AI로 해석합니다. 연결되지 않으면 기본 규칙을 사용합니다.
        </small>
      </form>
      <h3>
        {e.preference?.criterion || "기본 추천"} · {candidates.length}곳
      </h3>
      {e.preference && (
        <small>
          {e.preference.mode} · {e.preference.text}
        </small>
      )}
      {candidates.map((c) => (
        <button
          className="result"
          key={c.s.id}
          onClick={() => open("매장 상세", c.s)}
        >
          <div className="between">
            <Identity shop={c.s} />
            <b>{c.count}명 〉</b>
          </div>
          <small>
            {c.why} · {c.reason}
            <br />
            {clock(c.from)} ~ {clock(c.until)} · 최대{" "}
            {amount(e.price * c.count)}
          </small>
        </button>
      ))}
      {missing > 0 && (
        <small>
          이 조건에서는 {missing}명을 더 받을 매장이 부족해요. 공개 모집에서
          지원을 받거나 조건을 바꿔 보세요.
        </small>
      )}
      {candidates.length ? (
        <button
          className="btn primary"
          disabled={busy || text !== (e.preference?.text || "")}
          onClick={() =>
            run("sendPlan", {}, "시연 공간 안에서만 제안을 보냈어요.")
          }
        >
          {candidates.length}곳에 제안 보내기
        </button>
      ) : (
        <small>새로 제안할 매장이 없어요.</small>
      )}
      <small>
        매장을 눌러 제안 조건을 확인할 수 있어요. 실제 매장에 연락하지 않습니다.
      </small>
    </>
  );
}
