"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Bot, CheckCircle2, Send, Sparkles, Store as StoreIcon } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { QrCodeBox } from "@/components/QrCodeBox";
import { UiverseLoader, UiverseSpotlightCard } from "@/components/UiverseElements";
import type { AppState } from "@/lib/types";

const QUICK_REPLIES = [
  "22시 이후, 테이블 2개까지만 가능해요",
  "오늘 재료 소진이라 참여 어려워요",
  "지금 만석이라 당분간 못 받아요",
  "좋습니다! 지금 자리 여유 있어요",
];

const CLOSING_BANDS = ["+20% 이상", "+10~20%", "평소와 비슷"];

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  accepted: { label: "2차 추천 중", cls: "bg-emerald-500/20 text-emerald-300" },
  negotiating: { label: "조건 협의 중", cls: "bg-amber-500/25 text-amber-300" },
  standby: { label: "대기 후보", cls: "bg-white/10 text-zinc-300" },
  full: { label: "만석 · 추천 제외", cls: "bg-rose-500/25 text-rose-300" },
  rejected: { label: "거절 · 대체 섭외됨", cls: "bg-zinc-600/40 text-zinc-300" },
};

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
    const id = setInterval(fetchState, 3500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state?.messages.length, storeId]);

  const secondaryStores = state?.stores.filter((s) => s.role === "secondary") || [];
  const store = state?.stores.find((s) => s.id === storeId) || secondaryStores[0];
  const storeMessages = (state?.messages || []).filter((m) => m.storeId === (store?.id || storeId));
  const latestNegotiation = (state?.decisions || []).find(
    (d) => d.phase === "negotiate" && d.affectedStoreIds.includes(store?.id || storeId)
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

  const badge = store ? STATUS_BADGE[store.status] : STATUS_BADGE.negotiating;

  return (
    <div className="flex min-h-screen flex-col bg-[#f2f0ea] text-[#111318]">
      {/* Show TopNav on desktop only; keep mobile 100% immersive like a native messenger */}
      <div className="hidden lg:block">
        <TopNav onReset={fetchState} />
      </div>

      <main className="mx-auto flex w-full max-w-[1060px] flex-1 items-start justify-center gap-8 lg:px-6 lg:py-8">
        {/* Mobile App Frame (Full-bleed on phone, sleek 410px iPhone shell on desktop) */}
        <div className="flex min-h-screen w-full flex-col overflow-hidden bg-white lg:min-h-[740px] lg:max-h-[820px] lg:w-[410px] lg:shrink-0 lg:rounded-[34px] lg:border lg:border-black/10 lg:shadow-2xl">
          {/* App Header */}
          <div className="night-glow px-4 pt-4 pb-3.5 text-white">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Link
                  href="/"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-zinc-200 lg:hidden"
                  aria-label="홈으로"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-amber-500 text-zinc-950 shadow-sm">
                  <StoreIcon className="h-4.5 w-4.5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-[15px] font-extrabold">{store?.name || "미루성수"}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    {store?.ownerName} · 상인회 지원 {store?.benefitCost.toLocaleString()}원/팀
                  </div>
                </div>
              </div>
              <Link
                href="/stage"
                className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-amber-300 hover:bg-white/20"
              >
                큰 화면
              </Link>
            </div>

            {store?.conditions && (
              <div className="mt-2.5 rounded-xl border border-amber-400/30 bg-amber-500/15 px-3 py-1.5 text-[11px] text-amber-100">
                현재 반영 조건: <strong className="text-amber-300">{store.conditions}</strong>
              </div>
            )}
          </div>

          {/* Mobile-only compact store switcher */}
          <div className="flex items-center gap-1.5 overflow-x-auto border-b border-black/[0.06] bg-[#faf9f6] px-3 py-2 lg:hidden">
            {secondaryStores.slice(0, 5).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => router.push(`/owner/${s.id}`)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  s.id === store?.id ? "bg-[#111318] text-white" : "bg-white text-zinc-600 ring-1 ring-black/8"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>

          {/* Chat Thread */}
          <div className="thin-scroll flex-1 space-y-3.5 overflow-y-auto bg-[#f3f1ec] px-4 py-4">
            <div className="mx-auto w-fit rounded-full bg-black/[0.06] px-3 py-1 text-[10.5px] font-semibold text-zinc-600">
              성수 상인회 공식 채널 · 사장님 조건 협상
            </div>

            {storeMessages.length === 0 && (
              <div className="flex items-start gap-2">
                <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#111318] text-amber-400">
                  <Bot className="h-3.5 w-3.5" />
                </div>
                <div className="max-w-[82%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#111318] shadow-2xs">
                  {store?.ownerName} 안녕하세요! 오늘 밤 성수 2차 연결 캠페인 참여 가능하실까요?
                  혜택비({store?.benefitCost.toLocaleString()}원/팀)는 상인회 예산에서 정산해 드립니다.
                  가능한 시간이나 테이블 조건을 편하게 답장해 주세요.
                </div>
              </div>
            )}

            {storeMessages.map((m) => {
              const isOwner = m.sender === "owner";
              return (
                <div key={m.id} className={`animate-fade-up flex flex-col ${isOwner ? "items-end" : "items-start"}`}>
                  <div className={`flex items-end gap-2 ${isOwner ? "flex-row-reverse" : "flex-row"}`}>
                    {!isOwner && (
                      <div className="mb-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#111318] text-amber-400">
                        <Bot className="h-3.5 w-3.5" />
                      </div>
                    )}
                    <div
                      className={`max-w-[275px] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed shadow-2xs ${
                        isOwner
                          ? "rounded-tr-sm bg-[#fee500] font-medium text-zinc-950"
                          : "rounded-tl-sm bg-white text-[#111318]"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{m.text}</p>
                      {!isOwner && m.toolCalls && m.toolCalls.length > 0 && (
                        <div className="mt-2 flex items-center gap-1.5 border-t border-black/[0.06] pt-1.5 text-[11px] font-semibold text-amber-800">
                          <Sparkles className="h-3 w-3 shrink-0 text-amber-600" />
                          <span className="line-clamp-2">{m.toolCalls[0].summary}</span>
                        </div>
                      )}
                    </div>
                    <span className="pb-0.5 text-[10px] text-zinc-400 tabular-nums">{m.timestamp}</span>
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111318] text-amber-400">
                  <Bot className="h-3.5 w-3.5" />
                </div>
                <div className="flex items-center gap-2.5 rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 text-xs font-semibold text-zinc-600 shadow-2xs">
                  <UiverseLoader size={16} color="#f59e0b" />
                  조건을 확인하고 대체 가게·동선을 계산 중...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick-Tap Judge Replies (2x2 clean tactile grid - zero scrollbar!) */}
          <div className="border-t border-black/[0.06] bg-[#faf9f6] px-3.5 py-2.5">
            <div className="mb-1.5 flex items-center justify-between text-[10.5px] font-bold text-zinc-500">
              <span>원터치 답장 (직접 입력 가능)</span>
              {lastModel && <span className="text-amber-700">{lastModel}</span>}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {QUICK_REPLIES.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={sending}
                  onClick={() => sendMessage(q)}
                  className="ui-chip truncate px-2.5 py-1.5 text-left text-[11px] font-semibold text-zinc-800 disabled:opacity-40"
                  title={q}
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
            className="flex items-center gap-2 border-t border-black/[0.06] bg-white px-3 py-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="사장님 입장에서 답장을 입력해 보세요..."
              className="flex-1 rounded-full border border-black/12 bg-[#f7f6f2] px-4 py-2.5 text-[13px] focus:border-amber-500 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#111318] text-amber-400 transition hover:bg-zinc-800 disabled:opacity-35"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

          {/* Compact Closing Sales Input */}
          <div className="border-t border-black/[0.06] bg-[#faf9f6] px-3.5 py-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-zinc-600">마감 매출 구간 입력</span>
              {store?.closingSalesBand && (
                <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" /> {store.closingSalesBand}
                </span>
              )}
            </div>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {CLOSING_BANDS.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => submitClosingBand(b)}
                  className={`rounded-lg border py-1 text-[11px] font-semibold transition ${
                    store?.closingSalesBand === b
                      ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                      : "border-black/8 bg-white text-zinc-600 hover:border-black/20"
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Desktop Companion Panel (Eliminates empty whitespace & explains AI live reaction!) */}
        <aside className="hidden flex-1 space-y-5 lg:block">
          <div className="card-paper rounded-[26px] p-6">
            <span className="text-xs font-bold text-amber-700">사장님 역할 체험 가이드</span>
            <h1 className="font-display mt-1 text-2xl font-extrabold text-[#111318]">
              거절하거나 조건을 달아 보세요
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-zinc-600">
              고정 쿠폰 앱은 사장님이 빠지면 그날 행사가 구멍 납니다. 골목 매니저 AI는 사장님 답장을 읽고
              예산 한도 안에서 <strong>조건을 잠그거나 대기 중인 대체 가게를 즉시 섭외</strong>해 큰 화면 지도를 다시 짭니다.
            </p>

            {/* Store Switcher */}
            <div className="mt-4">
              <div className="text-[11px] font-bold text-zinc-500">다른 2차 가게 사장님으로 전환</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {secondaryStores.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => router.push(`/owner/${s.id}`)}
                    className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                      s.id === store?.id
                        ? "border-[#111318] bg-[#111318] text-white"
                        : "border-black/10 bg-[#f7f6f2] text-zinc-700 hover:border-black/25"
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live AI Decision Reflection Card */}
          {latestNegotiation && (
            <UiverseSpotlightCard className="shadow-xl" innerClassName="p-6 text-white">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-amber-400">방금 실행된 AI 에이전트 조치</span>
                <span className="tabular-nums text-zinc-400">{latestNegotiation.simTime}</span>
              </div>
              <h2 className="font-display mt-2 text-base font-extrabold">{latestNegotiation.title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">{latestNegotiation.reasoning}</p>
              <div className="mt-3 rounded-xl bg-white/8 px-3.5 py-2.5 text-xs font-bold text-amber-300">
                {latestNegotiation.actionTaken}
              </div>
              <Link
                href="/stage"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-white hover:text-amber-300"
              >
                큰 화면 카카오맵에서 바뀐 동선 확인하기 →
              </Link>
            </UiverseSpotlightCard>
          )}

          <QrCodeBox
            path={`/owner/${store?.id || "store-5"}`}
            size={128}
            label="내 휴대폰으로 이 채팅 열기"
            sublabel="카메라로 스캔하면 앱 설치 없이 바로 열립니다"
          />
        </aside>
      </main>
    </div>
  );
}
