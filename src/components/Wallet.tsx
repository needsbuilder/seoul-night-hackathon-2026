import { useLayoutEffect, useRef, useState } from "react";
import { amount, balance, clock, paid, span, usesOf } from "@/lib/market";
import { useApp } from "./context";
import { Dish } from "./Art";

/** 참가자 지갑. 식권을 쓰면 숫자와 막대가 함께 줄고 방금 쓴 곳이 맨 위에 남는다 */
export function Wallet() {
  const { space, e, ticket } = useApp();
  const uses = usesOf(e, ticket),
    left = balance(e, ticket);
  const box = useRef<HTMLElement>(null),
    before = useRef({ ticket, left });
  const [shown, show] = useState(left);
  useLayoutEffect(() => {
    const was = before.current;
    before.current = { ticket, left };
    const spentNow = was.ticket === ticket && left < was.left;
    if (spentNow) window.scrollTo(0, 0);
    if (
      !spentNow ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      show(left);
      return;
    }
    const enter = (selector: string, y: number, delay: number) =>
      box.current?.querySelector(selector)?.animate(
        [
          { transform: `translateY(${y}px)`, opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        {
          duration: 420,
          delay,
          fill: "backwards",
          easing: "cubic-bezier(.2,.8,.2,1)",
        },
      );
    enter(".walletNow", -44, 0);
    enter(".walletLog li", -14, 900);
    const start = performance.now() + 350;
    let frame = requestAnimationFrame(function tick(now) {
      const x = Math.min(1, Math.max(0, (now - start) / 900));
      const value = left + (was.left - left) * (1 - x) ** 3;
      show(x < 1 ? Math.round(value / 100) * 100 : left);
      if (x < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [ticket, left]);
  let rest = e.price;
  const rows = uses
    .map((u) => ({
      u,
      s: space.shops.find((x) => x.id === u.shop)!,
      rest: (rest -= paid(e, u)),
    }))
    .reverse();
  const last = rows[0],
    over = e.now >= e.end;
  return (
    <section className="panel wallet" ref={box}>
      <div className={"walletNow" + (last ? "" : " off")} role="status">
        {last && <Dish shop={last.s} />}
        <div>
          {last
            ? `${last.s.name}에서 ${amount(paid(e, last.u))} 썼어요`
            : over
              ? "행사가 끝났어요"
              : "아직 쓰지 않았어요"}
          <small>
            {last
              ? `${clock(last.u.time)} · 식권 #${ticket}`
              : `식권 #${ticket} · ${span(e.start, e.end)}`}
          </small>
        </div>
      </div>
      <span className="walletLabel">남은 금액</span>
      <strong aria-label={"남은 금액 " + amount(left)}>{amount(shown)}</strong>
      <div className="walletBar" aria-hidden="true">
        {uses.map((u, i) => (
          <i
            key={i}
            style={{
              width:
                (Math.max(
                  0,
                  paid(e, u) - (i === uses.length - 1 ? shown - left : 0),
                ) /
                  e.price) *
                  100 +
                "%",
            }}
          />
        ))}
        <i className="rest" style={{ width: (shown / e.price) * 100 + "%" }} />
      </div>
      <div className="between walletEnds">
        <span>{amount(e.price - left)} 씀</span>
        <b>
          {amount(e.price)} 중 {amount(left)} 남음
        </b>
      </div>
      {!!rows.length && (
        <>
          <h3>쓴 내역</h3>
          <ul className="walletLog">
            {rows.map(({ u, s, rest }, i) => (
              <li key={rows.length - i}>
                <Dish shop={s} />
                <div>
                  <b>{s.name}</b>
                  <small>
                    {clock(u.time)}
                    {s.info ? " · " + s.info.category : ""}
                  </small>
                </div>
                <div>
                  <b>-{amount(paid(e, u))}</b>
                  <small>남은 금액 {amount(rest)}</small>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
