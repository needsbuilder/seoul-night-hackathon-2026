import { useState } from "react";
import {
  ChevronRight,
  Send,
  Ticket,
  Check,
  QrCode,
  MapPin,
  ReceiptText,
} from "lucide-react";
import {
  accepted,
  amount,
  clock,
  countAt,
  dealFor,
  issued,
  remaining,
  shopsFor,
  slots,
  span,
  status,
  type Deal,
  type Shop,
} from "@/lib/market";
import { fields, useApp } from "./context";
import { Identity, Badge } from "./Host";
import { Night } from "./Art";
export function Details({ shop }: { shop: Shop }) {
  const { e } = useApp();
  const i = shop.info;
  const mapHref = i
    ? i.place.startsWith("http")
      ? i.place
      : "https://www.google.com/maps/search/?api=1&query=" +
        i.lat +
        "," +
        i.lng +
        "&query_place_id=" +
        i.place
    : "";
  return (
    <div className="stack compact">
      <Identity shop={shop} />
      {i && (
        <>
          <p>
            {i.menu}
            <br />
            {i.note}
          </p>
          <small>
            금 {i.fri} · 토 {i.sat}
            <br />
            {e.venue || "KT&G 상상플래닛"}에서 직선 {i.distance}m
          </small>
          <a target="_blank" rel="noreferrer" className="link" href={mapHref}>
            <MapPin />
            {i.address}
          </a>
        </>
      )}
    </div>
  );
}
export function Conditions() {
  const { e } = useApp();
  return (
    <div className="notice">
      <b>식권 한 장 {amount(e.price)}</b> · {span(e.start, e.end)}
      <br />
      {e.payer}에서 {e.due} 지급 예정
      <br />
      QR 사용 기록 기준 정산
    </div>
  );
}
export function Messages({ d }: { d: Deal }) {
  return (
    <div className="messages">
      {d.messages.map((m, i) => (
        <div key={i} className={m.by}>
          <small>
            {m.by === "ai"
              ? "AI 매니저"
              : m.by === "host"
                ? "운영진"
                : "사장님"}
          </small>
          <p>{m.text}</p>
        </div>
      ))}
    </div>
  );
}
function Reply({ d }: { d: Deal }) {
  const { run, busy } = useApp();
  const [text, set] = useState("");
  async function send(value: string) {
    if (await run("chat", { text: value }, "", true)) set("");
  }
  return (
    <div className="stack compact">
      <Messages d={d} />
      <div className="row examples">
        {[
          "정산은 믿어도 되나요?",
          "밤 9시부터 8명까지만 받을게요",
          "밤 9시부터 11시까지 6명만 받을게요",
        ].map((x) => (
          <button
            className="btn"
            type="button"
            key={x}
            disabled={busy}
            onClick={() => send(x)}
          >
            {x}
          </button>
        ))}
      </div>
      <form
        className="row"
        onSubmit={(ev) => {
          ev.preventDefault();
          send(text);
        }}
      >
        <input
          value={text}
          onChange={(ev) => set(ev.target.value)}
          required
          maxLength={240}
          placeholder="조건을 조율하거나 정산에 대해 물어보세요"
        />
        <button
          className="btn primary"
          aria-label="답장 보내기"
          disabled={busy}
        >
          <Send />
        </button>
      </form>
      <small>
        AI가 조건을 정리하면 직접 확인해 주세요. 개인정보는 입력하지 마세요.
      </small>
    </div>
  );
}
function Terms({ d }: { d?: Deal }) {
  const { e, s, run, busy } = useApp(),
    w = slots(e, s)!;
  const [n, setN] = useState(
    d?.draft?.count ?? d?.count ?? Math.min(s.max, remaining(e)),
  );
  const approve = d && n <= d.count;
  return (
    <form
      className="stack"
      onSubmit={(ev) =>
        run(
          "terms",
          fields(ev),
          approve ? "제휴를 확정했어요." : "운영진에게 신청했어요.",
        )
      }
    >
      <h2>{d ? "참여 조건 확인" : "공개 모집에 지원하기"}</h2>
      <small>
        가능 시간 {span(w.from, w.until)} · 최대 {s.max}명
      </small>
      <div className="pair">
        <label>
          시작
          <input
            name="from"
            type="time"
            required
            defaultValue={clock(
              Math.max(w.from, d?.draft?.from ?? d?.from ?? w.from),
            )}
          />
        </label>
        <label>
          종료
          <input
            name="until"
            type="time"
            required
            defaultValue={clock(d?.draft?.until ?? d?.until ?? w.until)}
          />
        </label>
      </div>
      <label>
        최대 인원
        <input
          required
          name="count"
          type="number"
          min="1"
          max={s.max}
          value={n || ""}
          onChange={(ev) => setN(Number(ev.target.value))}
        />
      </label>
      <p>
        모두 사용하면 <b>{amount(e.price * n)}</b> 정산 예정입니다.{" "}
        {d && !approve && "제안 인원을 늘리면 운영진의 승인이 필요해요."}
      </p>
      <div className="row">
        {d && (
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={() => run("decline", {}, "제안을 거절했어요.")}
          >
            거절
          </button>
        )}
        <button className="btn primary full" disabled={busy}>
          {approve ? "이 조건으로 제휴 확정" : "제휴 신청하기"}
        </button>
      </div>
    </form>
  );
}
export function Owner() {
  const { space, e, s, go, open } = useApp(),
    localShops = shopsFor(space, e),
    d = dealFor(e, s.id);
  return (
    <div className="panel inset stack">
      <label>
        내 매장
        <select
          aria-label="내 매장"
          value={s.id}
          onChange={(ev) =>
            go(
              "사장님",
              space.shops.find((x) => x.id === ev.target.value),
            )
          }
        >
          {localShops.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name} ·{" "}
              {dealFor(e, x.id) ? status(e, dealFor(e, x.id)!) : "공개 모집"}
            </option>
          ))}
        </select>
      </label>
      <div className="between">
        <h2>
          {d?.status === "invited"
            ? "도착한 제휴 제안"
            : d
              ? "제휴 현황"
              : "자유식권 가맹점 모집"}
        </h2>
        {d && <Badge value={status(e, d)} />}
      </div>
      <Conditions />
      {d?.status === "accepted" ? (
        <>
          <p>
            {span(d.from, d.until)} · {countAt(e, d.id)}명 사용 / 한도 {d.count}
            명
          </p>
          <strong>{amount(e.price * countAt(e, d.id))}</strong>
          <div className="row">
            <button className="btn primary" onClick={() => open("매장 QR")}>
              <QrCode />
              매장 QR 보기
            </button>
            <button className="btn" onClick={() => open("정산 명세서")}>
              <ReceiptText />
              정산 대조
            </button>
          </div>
          <button className="link" onClick={() => go("참가자")}>
            참가자 화면에서 식권 사용해 보기
            <ChevronRight />
          </button>
          <Messages d={d} />
        </>
      ) : d && status(e, d) === "종료" ? (
        <p>이 행사에서 참여 가능한 시간이 끝났어요.</p>
      ) : d?.status === "applied" ? (
        <p>
          {span(d.from, d.until)} · {d.count}명으로 신청했어요. 운영진이
          승인하면 제휴가 시작돼요.
        </p>
      ) : d?.status === "declined" ? (
        <p>이 행사에 대한 제안이 종료됐어요.</p>
      ) : slots(e, s) && remaining(e) > 0 ? (
        <>
          {d && <Reply key={s.id} d={d} />}
          <Terms d={d} key={s.id + JSON.stringify(d?.draft) + e.now} />
        </>
      ) : (
        <p>지금은 참여할 수 있는 시간이 없거나 식권이 모두 소진됐어요.</p>
      )}
      <button className="link" onClick={() => open("행사 선택")}>
        다른 행사 찾아보기
        <ChevronRight />
      </button>
    </div>
  );
}
export function Guest() {
  const { space, e, ticket, pick, open } = useApp();
  const used = e.uses.find((u) => u.ticket === ticket);
  const available = accepted(e)
    .filter((d) => status(e, d) === "사용 가능")
    .map((d) => ({ d, s: space.shops.find((x) => x.id === d.id)! }))
    .sort((a, b) => a.s.distance - b.s.distance);
  const upcoming = accepted(e)
    .filter((d) => status(e, d) === "시작 예정")
    .map((d) => ({ d, s: space.shops.find((x) => x.id === d.id)! }))
    .sort((a, b) => a.d.from - b.d.from);
  return (
    <div className="stack">
      <section className="panel stat balance voucher">
        <Night />
        <div>
          <Ticket />
          자유식권 #{ticket}
        </div>
        <strong>{amount(e.price)}</strong>
        <span>
          {used
            ? "사용 완료 · " +
              clock(used.time) +
              " " +
              space.shops.find((x) => x.id === used.shop)?.name
            : e.now >= e.end
              ? "사용 종료"
              : span(e.start, e.end) + " 사용 가능"}
        </span>
      </section>
      <label className="row">
        시연 참가자
        <select
          aria-label="시연 참가자"
          value={ticket}
          onChange={(ev) => pick(Number(ev.target.value))}
        >
          {Array.from({ length: issued(e) }, (_, i) => (
            <option key={i} value={i + 1}>
              {i + 1}번 식권 ·{" "}
              {e.uses.some((u) => u.ticket === i + 1) ? "사용 완료" : "미사용"}
            </option>
          ))}
        </select>
      </label>
      {used ? (
        <section className="panel inset stack">
          <h2>
            <Check />
            식권을 사용했어요
          </h2>
          <p>
            {space.shops.find((x) => x.id === used.shop)?.name} ·{" "}
            {amount(e.price)}
            <br />
            식권 #{ticket} · {clock(used.time)}
          </p>
          {remaining(e) > 0 && (
            <button
              className="btn"
              onClick={() =>
                pick(
                  Array.from({ length: issued(e) }, (_, i) => i + 1).find(
                    (n) => !e.uses.some((u) => u.ticket === n),
                  )!,
                )
              }
            >
              다음 참가자로 전환
            </button>
          )}
        </section>
      ) : (
        <>
          <h2>지금 사용 가능한 매장 {available.length}곳</h2>
          {!available.length && (
            <p>
              현재 이용할 수 있는 매장이 없어요. 사용 시간과 제휴 현황을 확인해
              주세요.
            </p>
          )}
          {available.map(({ d, s }) => (
            <section className="panel inset stack" key={s.id}>
              <Details shop={s} />
              <div className="between">
                <b>
                  {clock(d.until)}까지 · {d.count - countAt(e, d.id)}명 남음
                </b>
                <button
                  className="btn primary"
                  onClick={() => open("식권 사용", s)}
                >
                  <QrCode />
                  식권 사용
                </button>
              </div>
            </section>
          ))}
          {upcoming.length > 0 && (
            <>
              <h3>시작 예정 매장 {upcoming.length}곳</h3>
              {upcoming.map(({ d, s }) => (
                <section className="panel inset stack" key={s.id}>
                  <Details shop={s} />
                  <div className="between">
                    <b>
                      {clock(d.from)} ~ {clock(d.until)} · 최대 {d.count}명
                    </b>
                    <Badge value={`${clock(d.from)}부터 사용 가능`} />
                  </div>
                </section>
              ))}
            </>
          )}
        </>
      )}
    </div>
  );
}
