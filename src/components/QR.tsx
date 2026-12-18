import { useEffect, useState, useRef } from "react";
import { Camera, Copy } from "lucide-react";
import { amount, balance, clock } from "@/lib/market";
import { useApp } from "./context";
import { Dish } from "./Art";
export function QR({ value }: { value: string }) {
  const [url, set] = useState("");
  useEffect(() => {
    import("qrcode")
      .then((q) => q.toDataURL(value, { width: 420, margin: 3 }))
      .then(set);
  }, [value]);
  return url ? (
    <img className="qr" width={210} height={210} alt="QR 코드" src={url} />
  ) : null;
}
export function Share() {
  const { space, e, s, page } = useApp();
  const [role, setRole] = useState(
    page === "사장님" ? "owner" : page === "참가자" ? "guest" : "host",
  );
  const [copied, set] = useState(false);
  const url =
    location.origin +
    "/?" +
    new URLSearchParams({ space: space.id, event: e.id, role, shop: s.id });
  return (
    <>
      <p>
        링크로 들어온 사람은 역할을 바꾸고 같은 시연 데이터를 수정할 수 있어요.
      </p>
      <select
        aria-label="공유할 화면"
        value={role}
        onChange={(ev) => {
          setRole(ev.target.value);
          set(false);
        }}
      >
        <option value="host">운영진</option>
        <option value="owner">사장님 · {s.name}</option>
        <option value="guest">참가자</option>
      </select>
      <QR value={url} />
      <input
        readOnly
        aria-label="공유 링크"
        onFocus={(ev) => ev.target.select()}
        value={url}
      />
      <button
        className="btn primary"
        onClick={() =>
          navigator.clipboard
            ?.writeText(url)
            .then(() => set(true))
            .catch(() => set(false))
        }
      >
        <Copy />
        {copied ? "복사했어요" : "링크 복사"}
      </button>
      {["localhost", "127.0.0.1"].includes(location.hostname) && (
        <small>
          현재 주소는 이 컴퓨터에서만 열려요. 같은 네트워크에서 공유하려면 로컬
          IP 주소로 접속하세요.
        </small>
      )}
    </>
  );
}
export function codeFor(id: string, event: string, shop: string, code: string) {
  return ["alley", id, event, shop, code].join("/");
}
/** 금액을 넣고 매장 직원에게 보여주면 직원이 눌러 확인한다. 매장 QR 스캔도 같은 확인이다 */
export function Redeem() {
  const { s, space, e, ticket, busy, run } = useApp();
  const left = balance(e, ticket);
  const [sum, setSum] = useState(0),
    [showing, show] = useState(false),
    [ready, setReady] = useState(false),
    [stamped, stamp] = useState(false),
    [scan, start] = useState(false),
    [hint, warn] = useState("");
  const video = useRef<HTMLVideoElement>(null),
    locked = useRef(false);
  // 도장이 찍히는 동안 화면이 새로 고쳐져도 최신 상태로 보낸다
  const latest = useRef(run);
  useEffect(() => {
    latest.current = run;
  });
  // 금액 화면에서 두 번 눌러도 확인까지 이어지지 않게 잠시 막는다
  useEffect(() => {
    if (!showing) return;
    const timer = setTimeout(() => setReady(true), 450);
    return () => {
      clearTimeout(timer);
      setReady(false);
    };
  }, [showing]);
  async function confirm() {
    if (locked.current) return;
    locked.current = true;
    start(false);
    stamp(true);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      await new Promise((done) => setTimeout(done, 900));
    const ok = await latest.current("use", {
      ticket: String(ticket),
      code: s.code,
      amount: String(sum),
    });
    if (ok) return;
    locked.current = false;
    stamp(false);
  }
  const scanned = useRef(confirm);
  useEffect(() => {
    scanned.current = confirm;
  });
  useEffect(() => {
    if (!scan) return;
    let active = true,
      stream: MediaStream | undefined,
      timer = 0;
    async function camera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const v = video.current!;
        v.srcObject = stream;
        await v.play();
        const { default: jsqr } = await import("jsqr");
        if (!active) return;
        const canvas = document.createElement("canvas");
        canvas.width = 540;
        canvas.height = Math.round((540 * v.videoHeight) / v.videoWidth);
        const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        timer = window.setInterval(() => {
          const { width: w, height: h } = canvas;
          ctx.drawImage(v, 0, 0, w, h);
          const result = jsqr(ctx.getImageData(0, 0, w, h).data, w, h);
          if (!result) return;
          if (result.data === codeFor(space.id, e.id, s.id, s.code)) {
            warn("");
            scanned.current();
          } else warn("다른 QR이에요. 이 행사와 매장의 QR을 비춰 주세요.");
        }, 220);
      } catch {
        if (active) {
          warn("카메라를 열 수 없어요. 직원 확인을 받아 주세요.");
          start(false);
        }
      }
    }
    camera();
    return () => {
      active = false;
      clearInterval(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [scan, space.id, e.id, s.id, s.code]);
  if (showing)
    return (
      <>
        <div className="checkLive">직원분께 이 화면을 보여 주세요</div>
        <div className={"checkCard" + (stamped ? " stamped" : "")}>
          <div className="row">
            <Dish shop={s} />
            <b>{s.name}</b>
          </div>
          <strong>{amount(sum)}</strong>
          <div className="between">
            <span>
              식권 #{ticket} · {clock(e.now)}
            </span>
            <span>쓰고 나면 {amount(left - sum)} 남음</span>
          </div>
          {stamped && (
            <i className="checkStamp" role="status">
              직원
              <br />
              확인
            </i>
          )}
        </div>
        {scan && <video muted playsInline ref={video} />}
        {hint && <small>{hint}</small>}
        <button
          className="btn primary checkButton"
          disabled={!ready || stamped || busy}
          onClick={confirm}
        >
          직원 확인
        </button>
        <small className="checkNote">
          매장 직원이 누르는 버튼이에요. 확인하면 취소할 수 없어요.
        </small>
        <div className="between">
          <button
            className="link"
            disabled={stamped}
            onClick={() => {
              start(false);
              show(false);
            }}
          >
            금액 고치기
          </button>
          <button
            className="link"
            disabled={stamped}
            onClick={() => start(!scan)}
          >
            <Camera />
            {scan ? "스캔 중지" : "매장 QR로 확인"}
          </button>
        </div>
      </>
    );
  return (
    <form
      className="stack"
      onSubmit={(ev) => {
        ev.preventDefault();
        show(true);
      }}
    >
      <div className="between">
        <h3>{s.name}</h3>
        <b>남은 금액 {amount(left)}</b>
      </div>
      <label>
        쓸 금액
        <input
          name="amount"
          inputMode="numeric"
          autoComplete="off"
          placeholder="매장에서 안내받은 금액"
          value={sum ? sum.toLocaleString("ko-KR") : ""}
          onChange={(ev) =>
            setSum(Number(ev.target.value.replace(/\D/g, "").slice(0, 7)))
          }
        />
      </label>
      <div className="row examples">
        {[5000, 10000]
          .filter((x) => x < left)
          .map((x) => (
            <button
              type="button"
              className="btn"
              key={x}
              onClick={() => setSum(x)}
            >
              {amount(x)}
            </button>
          ))}
        <button type="button" className="btn" onClick={() => setSum(left)}>
          남은 금액 모두
        </button>
      </div>
      <p>
        {sum > left
          ? `남은 금액보다 ${amount(sum - left)} 많아요. 넘는 금액은 매장에서 직접 결제해 주세요.`
          : sum
            ? `쓰고 나면 ${amount(left - sum)} 남아요.`
            : "금액을 넣고 매장 직원에게 보여 주세요."}
      </p>
      <button className="btn primary" disabled={!sum || sum > left}>
        직원에게 보여주기
      </button>
    </form>
  );
}
