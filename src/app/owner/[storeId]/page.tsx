"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Send, Sparkles } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { QrCodeBox } from "@/components/QrCodeBox";
import { ActivityTimeline } from "@/components/ui/activity-timeline";
import { StatusDot } from "@/components/ui/status-dot";
import { decisionGroups } from "@/lib/decision-meta";
import { field } from "@/lib/ui";
import { cn } from "@/lib/cn";
import type { AppState } from "@/lib/types";

const QUICK_REPLIES = [
  "22시 이후, 테이블 2개까지만 가능해요",
  "오늘 재료 소진이라 참여 어려워요",
  "지금 만석이라 당분간 못 받아요",
  "좋습니다, 지금 자리 여유 있어요",
];

const CLOSING_BANDS = ["+20% 이상", "+10~20%", "평소와 비슷"];

export default function OwnerChatPage() {
  const params = useParams<{ storeId: string }>();
  const router = useRouter();
  const storeId = params?.storeId || "store-5";

  const [state, setState] = useState<AppState | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  async function fetchState() {
    const res = await fetch("/api/state", { cache: "no-store" });
    if (res.ok) setState(await res.json());
  }

  useEffect(() => {
    fetchState();
    const id = setInterval(fetchState, 3500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [state?.messages.length, storeId, sending]);

  const secondaryStores = state?.stores.filter((s) => s.role === "secondary") ?? [];
  const store = state?.stores.find((s) => s.id === storeId) ?? secondaryStores[0];
  const messages = (state?.messages ?? []).filter((m) => m.storeId === (store?.id ?? storeId));
  const relatedDecisions = (state?.decisions ?? []).filter(
    (d) => d.phase === "negotiate" && d.affectedStoreIds.includes(store?.id ?? storeId)
  );

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending || !store) return;
    setSending(true);
    setInput("");
    try {
      const res = await fetch("/api/owner/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeId: store.id, message: trimmed }),
      });
      const data = await res.json();
      if (data.state) setState(data.state);
    } finally {
      setSending(false);
    }
  }

  async function submitClosingBand(band: string) {
    if (!store) return;
    const res = await fetch("/api/owner/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ storeId: store.id, action: "closing_sales", band }),
    });
    const data = await res.json();
    if (data.state) setState(data.state);
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <div className="hidden lg:block">
        <TopNav onReset={fetchState} />
      </div>

      <main className="mx-auto flex w-full max-w-[1180px] flex-1 items-start justify-center gap-10 lg:px-10 lg:py-8">
        {/* Phone: full-bleed on mobile, 9:19.5 frame on desktop */}
        <div className="flex h-dvh w-full flex-col overflow-hidden bg-white lg:aspect-[9/19.5] lg:h-auto lg:max-h-[calc(100dvh-7.5rem)] lg:w-[404px] lg:shrink-0 lg:rounded-[2.25rem] lg:border lg:border-line lg:shadow-[0_20px_50px_rgba(17,24,39,0.12)]">
          <header className="flex items-center gap-3 border-b border-line bg-white px-4 py-3.5">
            <Link href="/" className="text-ink-3 hover:text-ink lg:hidden" aria-label="처음 화면으로">
              <ArrowLeft className="size-5" />
            </Link>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-semibold text-ink">{store?.name ?? "미루성수"}</p>
              <p className="truncate text-xs text-ink-3">
                {store?.ownerName} · 상인회 지원 {store?.benefitCost.toLocaleString()}원/팀
              </p>
            </div>
            {store && <StatusDot status={store.status} />}
          </header>

          {store?.conditions && (
            <p className="border-b border-line bg-accent-soft px-4 py-2 text-xs text-ink-2">
              반영된 조건: <span className="font-semibold text-accent">{store.conditions}</span>
            </p>
          )}

          <div className="flex gap-1.5 overflow-x-auto border-b border-line px-3 py-2 lg:hidden">
            {secondaryStores.slice(0, 6).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => router.push(`/owner/${s.id}`)}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1 text-xs font-medium",
                  s.id === store?.id ? "bg-accent text-white" : "bg-sunken text-ink-2"
                )}
              >
                {s.name}
              </button>
            ))}
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto bg-[#fafbfe] px-4 py-4">
            <p className="mx-auto w-fit rounded-full bg-white px-3 py-1 text-center text-2xs text-ink-3 shadow-2xs">
              성수 상인회 채널 · 골목 매니저 AI
            </p>

            {messages.length === 0 && store && (
              <div className="max-w-[85%] rounded-2xl rounded-tl-md border border-line bg-white px-4 py-3 text-sm leading-relaxed text-ink shadow-2xs">
                {store.ownerName} 안녕하세요. 오늘 밤 2차 손님 연결에 참여하실 수 있을까요? 혜택비(
                {store.benefitCost.toLocaleString()}원/팀)는 상인회 예산에서 정산합니다. 가능한 시간이나 테이블 수를 편하게
                알려 주세요.
              </div>
            )}

            {messages.map((m) => {
              const mine = m.sender === "owner";
              return (
                <div key={m.id} className={cn("animate-fade-in flex flex-col", mine ? "items-end" : "items-start")}>
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                      mine
                        ? "rounded-tr-md bg-accent text-white shadow-xs"
                        : "rounded-tl-md border border-line bg-white text-ink shadow-2xs"
                    )}
                  >
                    <p className="whitespace-pre-wrap">{m.text}</p>
                  </div>
                  <div className="mt-1 flex max-w-[85%] items-center gap-2 px-1 text-2xs text-ink-3">
                    <span className="tabular-nums">{m.timestamp}</span>
                    {!mine && m.toolCalls?.[0] && (
                      <span className="truncate rounded-full bg-accent-soft px-2 py-0.5 font-medium text-accent">
                        AI 처리: {m.toolCalls[0].summary}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-accent">
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                조건을 확인하고 대체 가게를 찾는 중
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-line bg-white px-3 pt-2.5">
            <p className="px-1 text-2xs font-medium text-ink-3">눌러서 바로 답장</p>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {QUICK_REPLIES.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={sending}
                  onClick={() => sendMessage(q)}
                  title={q}
                  className="truncate rounded-full border border-line bg-sunken px-3 py-1.5 text-left text-xs text-ink-2 transition-colors hover:border-accent/40 hover:bg-accent-soft hover:text-accent disabled:opacity-40"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 bg-white px-3 py-2.5"
          >
            <label htmlFor="owner-input" className="sr-only">
              답장 입력
            </label>
            <input
              id="owner-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="사장님 입장에서 직접 답장해 보세요"
              className={field}
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="보내기"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-white transition-colors hover:bg-accent-hover disabled:opacity-30"
            >
              <Send className="size-4" />
            </button>
          </form>

          <div className="border-t border-line bg-sunken/70 px-4 py-2.5">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-medium text-ink-2">오늘 마감 매출 (결산에 사용)</span>
              {store?.closingSalesBand && <span className="font-semibold text-accent">{store.closingSalesBand} 입력됨</span>}
            </div>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {CLOSING_BANDS.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => submitClosingBand(b)}
                  className={cn(
                    "rounded-full border py-1 text-xs font-medium transition-colors",
                    store?.closingSalesBand === b
                      ? "border-accent bg-accent text-white"
                      : "border-line bg-white text-ink-2 hover:bg-accent-soft hover:text-accent"
                  )}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
        </div>

        <aside className="hidden flex-1 space-y-6 lg:block">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
              <Sparkles className="size-3.5" aria-hidden="true" />
              사장님 역할 체험 · QR 웹 채팅
            </span>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink">거절하거나 조건을 달아 보세요</h1>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-2">
              고정 쿠폰은 가게 한 곳이 빠지면 그날 동선에 구멍이 납니다. 골목 매니저는 답장을 읽고 예산 안에서 조건을
              맞추거나, 대기 중인 다른 가게를 바로 섭외해 지도를 다시 짭니다.
            </p>
          </div>

          <div className="rounded-3xl bg-sunken p-5">
            <p className="text-xs font-semibold text-ink-3">다른 가게 사장님으로 바꾸기</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {secondaryStores.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => router.push(`/owner/${s.id}`)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-sm transition-colors",
                    s.id === store?.id
                      ? "bg-accent font-medium text-white shadow-xs"
                      : "bg-white text-ink-2 hover:bg-accent-soft hover:text-accent"
                  )}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-white p-6 shadow-[0_8px_24px_rgba(17,24,39,0.05)]">
            <h2 className="text-base font-semibold text-ink">이 가게에 대해 AI가 한 일</h2>
            <div className="mt-4">
              <ActivityTimeline
                groups={decisionGroups(relatedDecisions, { withBody: true, limit: 3, emphasizeFirst: true })}
                emptyText="아직 이 가게와 주고받은 협상이 없습니다. 왼쪽에서 답장을 보내 보세요."
              />
            </div>
          </div>

          <div className="w-60">
            <QrCodeBox
              path={`/owner/${store?.id ?? "store-5"}`}
              size={120}
              label="내 휴대폰으로 열기"
              sublabel="앱 설치 없이 바로 열립니다"
            />
          </div>
        </aside>
      </main>
    </div>
  );
}
