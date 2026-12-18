"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Bot, CheckCircle2, Send, Store as StoreIcon, Wrench } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import type { AppState } from "@/lib/types";

const QUICK_REPLIES = [
  "22시 이후, 테이블 2개까지만 가능해요",
  "오늘 재료 소진이라 참여 어려워요",
  "지금 만석이라 당분간 못 받아요",
  "좋습니다! 지금 바로 자리 여유 있어요",
];

const CLOSING_BANDS = ["+20% 이상 증가", "+10~20% 증가", "평소와 비슷"];

export default function OwnerChatPage() {
  const params = useParams<{ storeId: string }>();
  const router = useRouter();
  const storeId = params?.storeId || "store-5";

  const [state, setState] = useState<AppState | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [lastModel, setLastModel] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  async function fetchState() {
    const res = await fetch("/api/state", { cache: "no-store" });
    if (res.ok) setState(await res.json());
  }

  useEffect(() => {
    fetchState();
    const id = setInterval(fetchState, 4000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state?.messages.length, storeId]);

  const secondaryStores = state?.stores.filter((s) => s.role === "secondary") || [];
  const store = state?.stores.find((s) => s.id === storeId) || secondaryStores[0];
  const storeMessages = (state?.messages || []).filter((m) => m.storeId === (store?.id || storeId));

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
      if (data.modelUsed) setLastModel(data.modelUsed);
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

  const statusText: Record<string, string> = {
    accepted: "2차 추천 활성",
    negotiating: "조건 협의 중",
    standby: "대기 후보",
    full: "만석 (추천 제외)",
    rejected: "거절 (대체 섭외됨)",
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f1f3f6] text-zinc-900">
      <TopNav onReset={fetchState} />

      <main className="mx-auto flex w-full max-w-[540px] flex-1 flex-col px-3 py-4 sm:px-4">
        {/* Store Switcher for Demo / Judges */}
        <div className="mb-3 flex items-center gap-1.5 overflow-x-auto pb-1">
          {secondaryStores.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => router.push(`/owner/${s.id}`)}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                s.id === store?.id
                  ? "border-zinc-900 bg-zinc-900 text-white"
                  : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>

        {/* Mobile Chat Frame */}
        <div className="flex flex-1 flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
          {/* Chat Header */}
          <div className="border-b border-zinc-200 bg-[#11151f] px-4 py-3.5 text-white">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-zinc-950">
                  <StoreIcon className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-extrabold">
                    <span>{store?.name || "미루성수"}</span>
                    <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                      {store ? statusText[store.status] : "협의 중"}
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    {store?.ownerName} · {store?.displayCategory} · 상인회 지원 {store?.benefitCost.toLocaleString()}원/팀
                  </div>
                </div>
              </div>
              <Link
                href="/stage"
                className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-white/20"
              >
                큰 화면
              </Link>
            </div>
            {store?.conditions && (
              <div className="mt-2 rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] text-amber-200">
                반영된 조건: <strong>{store.conditions}</strong>
              </div>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#e9edf2] p-4" style={{ minHeight: "360px", maxHeight: "56vh" }}>
            <div className="mx-auto w-fit rounded-full bg-black/10 px-3 py-1 text-[11px] font-medium text-zinc-700">
              성수 상인회 공식 채널 · 사장님 조건 협상 채팅
            </div>

            {storeMessages.length === 0 && (
              <div className="rounded-2xl bg-white p-4 text-xs leading-relaxed text-zinc-700 shadow-xs">
                <div className="mb-1 flex items-center gap-1.5 font-bold text-zinc-900">
                  <Bot className="h-3.5 w-3.5 text-amber-600" />
                  골목 매니저 AI
                </div>
                {store?.ownerName} 안녕하세요! 오늘 밤 성수 2차 연결 캠페인에 참여 가능하실까요?
                상인회 지원 예산({store?.benefitCost.toLocaleString()}원/팀)으로 혜택비를 정산해 드립니다.
                가능한 시간이나 테이블 조건을 편하게 답장해 주세요.
              </div>
            )}

            {storeMessages.map((m) => {
              const isOwner = m.sender === "owner";
              return (
                <div key={m.id} className={`flex flex-col ${isOwner ? "items-end" : "items-start"}`}>
                  {!isOwner && (
                    <span className="mb-1 ml-1 text-[11px] font-semibold text-zinc-600">골목 매니저 AI</span>
                  )}
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed shadow-xs ${
                      isOwner
                        ? "rounded-tr-sm bg-[#fee500] text-zinc-950"
                        : "rounded-tl-sm bg-white text-zinc-900"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{m.text}</p>
                    {m.toolCalls && m.toolCalls.length > 0 && (
                      <div className="mt-2 space-y-1 border-t border-zinc-100 pt-2">
                        {m.toolCalls.map((tc, i) => (
                          <div key={i} className="flex items-start gap-1.5 text-[11px] text-amber-800">
                            <Wrench className="mt-0.5 h-3 w-3 shrink-0" />
                            <span>
                              <code className="mr-1 rounded bg-amber-50 px-1 font-semibold">{tc.tool}</code>
                              {tc.summary}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="mt-1 px-1 text-[10px] text-zinc-500 tabular-nums">{m.timestamp}</span>
                </div>
              );
            })}

            {sending && (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-tl-sm bg-white px-4 py-2.5 text-xs font-medium text-zinc-500 shadow-xs">
                  에이전트가 조건을 검토하고 대체 가게·동선을 계산 중입니다...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Judge Quick-Tap Scenarios */}
          <div className="border-t border-zinc-200 bg-zinc-50 px-3 py-2.5">
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-zinc-500">
              <span>심사위원·청중 원터치 시나리오 (직접 입력도 가능)</span>
              {lastModel && <span className="text-zinc-400">{lastModel}</span>}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_REPLIES.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={sending}
                  onClick={() => sendMessage(q)}
                  className="rounded-full border border-zinc-300 bg-white px-2.5 py-1 text-[11.5px] font-medium text-zinc-800 hover:border-amber-500 hover:bg-amber-50 disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-zinc-200 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="사장님 입장에서 조건이나 거절을 입력해 보세요..."
              className="flex-1 rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white hover:bg-zinc-800 disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Closing Sales Band Quick Input (for next-morning settlement) */}
        <div className="mt-3 rounded-2xl border border-zinc-200 bg-white p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-zinc-800">마감 매출 구간 한 번 입력 (결산서 반영)</span>
            {store?.closingSalesBand && (
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" /> {store.closingSalesBand}
              </span>
            )}
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {CLOSING_BANDS.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => submitClosingBand(b)}
                className={`rounded-lg border py-1.5 text-[11px] font-semibold ${
                  store?.closingSalesBand === b
                    ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                    : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100"
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
