"use client";
import { useState, useEffect, useRef } from "react";
import {
  CalendarDays,
  ChevronDown,
  MapPin,
  Plus,
  Share2,
  BriefcaseBusiness,
  Store,
  Ticket,
  HelpCircle,
  LayoutDashboard,
  Wallet,
  Search,
  X,
} from "lucide-react";
import {
  balance,
  issued,
  shopsFor,
  status,
  type Space,
  type Shop,
} from "@/lib/market";
import { Context, type Modal, type Page } from "@/components/context";
import { Dashboard, Directory, Ledger } from "@/components/Host";
import { Owner, Guest } from "@/components/People";
import { Sheet } from "@/components/Sheet";
const roles = ["운영진", "사장님", "참가자"] as const;
const pages = ["운영 현황", "매장 찾기", "정산 관리"] as const;
async function api(body?: object, id = "", v = 0) {
  const r = await fetch(
    body ? "/api/event" : "/api/event?id=" + id + "&v=" + v,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  if (r.status === 204) return;
  const data = await r.json();
  if (!r.ok) throw Error(data.error);
  return data as Space;
}
export default function Home() {
  const [space, setSpace] = useState<Space>(),
    [eid, setEvent] = useState(""),
    [sid, setShop] = useState("");
  const [page, setPage] = useState<Page>("운영 현황"),
    [modal, setModal] = useState<Modal>("");
  const [ticket, pick] = useState(0),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [toast, say] = useState(""),
    [finding, find] = useState("");
  const started = useRef(false);
  function accept(data?: Space) {
    if (data)
      setSpace((old) => (!old || old.version < data.version ? data : old));
  }
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const q = new URLSearchParams(location.search);
    const id = q.get("space") || localStorage.getItem("voucher-space-v5");
    const init = id ? api(undefined, id) : api({ action: "start" });
    init
      .then((data) => {
        if (!data) return;
        localStorage.setItem("voucher-space-v5", data.id);
        const event =
          data.events.find(
            (x) =>
              x.id ===
              (q.get("event") || sessionStorage.getItem("event:" + data.id)),
          ) || data.events[0];
        const last = Number(sessionStorage.getItem("ticket:" + event.id));
        if (last > 0 && last <= issued(event)) pick(last);
        setEvent(event.id);
        setShop(
          q.get("shop") ||
            event.deals.find((d) => d.status === "invited")?.id ||
            "",
        );
        if (q.get("role") === "guest") setPage("참가자");
        if (q.get("role") === "owner") setPage("사장님");
        accept(data);
      })
      .catch(() =>
        setError(
          "공간을 열 수 없어요. 서버 연결이나 공유 링크를 확인해 주세요.",
        ),
      );
  }, []);
  useEffect(() => {
    if (!space) return;
    const refresh = () => {
      if (!document.hidden)
        api(undefined, space.id, space.version)
          .then(accept)
          .catch(() => setError("동기화가 끊겼어요. 연결을 확인해 주세요."));
    };
    const timer = setInterval(refresh, 3500);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [space]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => say(""), 3200);
      return () => clearTimeout(t);
    }
  }, [toast]);
  useEffect(() => {
    if (!space || !eid) return;
    sessionStorage.setItem("event:" + space.id, eid);
    if (ticket) sessionStorage.setItem("ticket:" + eid, String(ticket));
  }, [eid, space?.id, ticket]);
  if (!space)
    return (
      <div className="loading">
        {error ? (
          <>
            {error}
            <button
              className="btn"
              onClick={() => {
                localStorage.removeItem("voucher-space-v5");
                location.href = "/";
              }}
            >
              새 시연 열기
            </button>
          </>
        ) : (
          "골목매니저를 여는 중…"
        )}
      </div>
    );
  const e = space.events.find((x) => x.id === eid) || space.events[0];
  const eventShops = shopsFor(space, e);
  const s =
    eventShops.find((x) => x.id === sid) ||
    space.shops.find((x) => x.id === sid && e.deals.some((d) => d.id === sid)) ||
    eventShops.find((x) =>
      e.deals.some((d) => d.id === x.id && d.status === "invited"),
    ) ||
    eventShops[0] ||
    space.shops[0];
  const actual =
    ticket ||
    (e.sample && balance(e, e.sample) > 0 ? e.sample : 0) ||
    Array.from({ length: issued(e) }, (_, i) => i + 1).find(
      (n) => !e.uses.some((u) => u.ticket === n),
    ) ||
    1;
  const host = page !== "사장님" && page !== "참가자";
  const role = host ? "운영진" : page;
  const invitedCount = e.deals.filter(
    (d) => status(e, d) === "답변 대기",
  ).length;
  function open(m: Modal, shop?: Shop) {
    setError("");
    setModal(m);
    if (shop) setShop(shop.id);
  }
  function go(p: Page, shop?: Shop) {
    open("", shop);
    find("");
    setPage(p);
    if (p === "참가자") pick(actual);
    window.scrollTo(0, 0);
  }
  function select(id: string) {
    setEvent(id);
    pick(Number(sessionStorage.getItem("ticket:" + id)) || 0);
    open("");
  }
  async function run(
    action: string,
    values: Record<string, unknown> = {},
    message = "",
    stay = false,
  ) {
    if (busy || !space) return false;
    setBusy(true);
    setError("");
    try {
      const data = await api({
        id: space.id,
        version: space.version,
        action,
        event: e.id,
        shop: s.id,
        ...values,
      });
      if (!data) return false;
      accept(data);
      if (action === "use") pick(actual);
      if (action === "create") {
        select(data.events[0].id);
        go("매장 찾기");
        find(data.events[0].id);
      }
      if (action === "register") go("사장님", data.shops[0]);
      if (!stay) setModal("");
      say(message);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "다시 시도해 주세요.");
      api(undefined, space.id, space.version)
        .then(accept)
        .catch(() => {});
      return false;
    } finally {
      setBusy(false);
    }
  }
  return (
    <Context.Provider
      value={{
        space,
        e,
        s,
        page,
        modal,
        busy,
        finding,
        find,
        go,
        open,
        select,
        ticket: actual,
        pick,
        run,
      }}
    >
      <header>
        <div className="wrap bar">
          <button className="brand" onClick={() => go("운영 현황")}>
            <img src="/icon.svg" width={34} height={34} alt="" />
            골목매니저
          </button>
          {host && (
            <nav>
              {pages.map((p, i) => {
                const Icon = [LayoutDashboard, Search, Wallet][i];
                return (
                  <button
                    key={p}
                    aria-current={page === p ? "page" : undefined}
                    onClick={() => go(p)}
                  >
                    <Icon />
                    {p}
                  </button>
                );
              })}
            </nav>
          )}
          <div className="tools">
            <button
              className="icon"
              title="시연 안내"
              aria-label="시연 안내"
              onClick={() => open("시연 안내")}
            >
              <HelpCircle />
            </button>
            <button
              className="icon"
              title="공유하기"
              aria-label="공유하기"
              onClick={() => open("공유하기")}
            >
              <Share2 />
            </button>
            <div className="roleSeg" role="group" aria-label="화면 역할 선택">
              {roles.map((r) => {
                const Icon =
                  r === "운영진"
                    ? BriefcaseBusiness
                    : r === "사장님"
                      ? Store
                      : Ticket;
                return (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={role === r}
                    onClick={() =>
                      go(r === "운영진" ? "운영 현황" : (r as Page))
                    }
                  >
                    <Icon />
                    {r}
                    {r === "사장님" && invitedCount > 0 && (
                      <em className="dotCount">{invitedCount}</em>
                    )}
                  </button>
                );
              })}
            </div>
            <label className="role">
              {host ? (
                <BriefcaseBusiness />
              ) : role === "참가자" ? (
                <Ticket />
              ) : (
                <Store />
              )}
              {role}
              <ChevronDown />
              <select
                value={role}
                aria-label="역할 전환"
                onChange={(ev) =>
                  go(
                    ev.target.value === "운영진"
                      ? "운영 현황"
                      : (ev.target.value as Page),
                  )
                }
              >
                {roles.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </header>
      <main className={"wrap " + (host ? "" : "narrow")} key={page + e.id}>
        <div className="heading">
          <div>
            <h1>
              <button onClick={() => open("행사 선택")}>
                {e.name}
                <ChevronDown />
              </button>
            </h1>
            <div className="meta">
              <span>
                <CalendarDays />
                {e.date.replaceAll("-", ". ")} (
                {"일월화수목금토"[new Date(e.date).getUTCDay()]})
              </span>
              <span>
                <MapPin />
                {e.venue || "KT&G 상상플래닛"}
                {e.area ? ` · ${e.area}` : ""}
              </span>
            </div>
          </div>
          <div className="row">
            {host ? (
              <button
                className="primary btn"
                onClick={() => open("새 행사 등록")}
              >
                <Plus />새 행사 등록
              </button>
            ) : page === "사장님" ? (
              <button className="btn primary" onClick={() => open("매장 등록")}>
                <Plus />
                매장 등록
              </button>
            ) : null}
          </div>
        </div>
        {page === "운영 현황" ? (
          <Dashboard />
        ) : page === "매장 찾기" ? (
          <Directory />
        ) : page === "정산 관리" ? (
          <Ledger />
        ) : page === "사장님" ? (
          <Owner />
        ) : (
          <Guest />
        )}
        <footer>
          시연용 공간입니다. 실제 제휴나 송금이 이루어지지 않습니다.{" "}
          <button onClick={() => open("데이터 출처")}>데이터 출처</button>
        </footer>
      </main>
      {modal && <Sheet key={modal + s.id} error={error} />}
      {!modal && (error || toast || busy) && (
        <button
          role="status"
          className="toast"
          onClick={() => {
            setError("");
            say("");
          }}
        >
          {error || (busy ? "처리하고 있어요…" : toast)}
          <X />
        </button>
      )}
    </Context.Provider>
  );
}
