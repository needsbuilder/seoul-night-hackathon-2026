"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Clock,
  FastForward,
  Play,
  QrCode,
  Sparkles,
  X,
} from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { KakaoAlleyMap } from "@/components/KakaoAlleyMap";
import { QrCodeBox } from "@/components/QrCodeBox";
import { UiverseLoader, UiverseSpotlightCard } from "@/components/UiverseElements";
import type { AppState, SeoulLivePayload, Store } from "@/lib/types";

export default function StagePage() {
  const [state, setState] = useState<AppState | null>(null);
  const [live, setLive] = useState<SeoulLivePayload | null>(null);
  const [dataMode, setDataMode] = useState<"live" | "replay">("live");
  const [replayIdx, setReplayIdx] = useState(0);
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [jumping, setJumping] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [rightTab, setRightTab] = useState<"trips" | "logs" | "stores">("trips");

  const loadState = useCallback(async () => {
    const res = await fetch("/api/state", { cache: "no-store" });
    if (res.ok) setState(await res.json());
  }, []);

  const loadSeoul = useCallback(async (mode: "live" | "replay", idx: number) => {
    const res = await fetch(`/api/seoul-live?mode=${mode}&index=${idx}`, { cache: "no-store" });
    if (res.ok) setLive(await res.json());
  }, []);

  useEffect(() => {
    loadState();
    const id = setInterval(loadState, 2200);
    return () => clearInterval(id);
  }, [loadState]);

  useEffect(() => {
    loadSeoul(dataMode, replayIdx);
  }, [dataMode, replayIdx, loadSeoul]);

  async function handleTimeJump21h() {
    if (jumping) return;
    setJumping(true);
    try {
      const res = await fetch("/api/stage/timejump", { method: "POST" });
      const data = await res.json();
      if (data.state) setState(data.state);
    } finally {
      setJumping(false);
    }
  }

  const latestDecision = state?.decisions?.[0];
  const redeemedTrips = (state?.trips || []).filter(
    (t) => t.stage === "redeemed_2nd" || t.stage === "redeemed_3rd"
  );
  const acceptedCount = (state?.stores || []).filter((s) => s.role === "secondary" && s.status === "accepted").length;
  const seongsuPop = live?.seongsu?.population;
  const ttukseomPop = live?.ttukseom?.population;
  const replayFrames = live?.replayFrames || [];
  const quietCats =
    live?.seongsu?.commercial?.categories
      ?.filter((c) => c.level === "한산한")
      .map((c) => c.mid)
      .slice(0, 2)
      .join("·") || "한식·일식";

  return (
    <div className="night-glow flex min-h-screen flex-col text-white">
      <TopNav dark onReset={loadState} />

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-3.5 px-4 py-3.5 sm:px-6">
        {/* Compact Top Command Bar */}
        <section className="card-night flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-400">
              <span className="ui-radar-dot" />
              성수 LIVE 관제
            </span>
            <div className="flex items-center gap-2 text-xs text-zinc-300 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-zinc-400" />
              <span>
                현재 <strong className="text-white">{state?.campaign.simulatedTime || "19:30"}</strong>
              </span>
              <span className="text-white/20">·</span>
              <span>
                종료 <strong className="text-amber-400">{state?.campaign.endTime || "22:00"}</strong>
              </span>
              {state?.campaign.retentionRelayActive && (
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-300">
                  3차 이탈방지 릴레이 ON
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Live / Friday-night Replay Pill */}
            <div className="flex rounded-full border border-white/10 bg-black/35 p-0.5 text-[11.5px]">
              <button
                type="button"
                onClick={() => setDataMode("live")}
                className={`rounded-full px-3 py-1 font-bold transition ${
                  dataMode === "live" ? "bg-white text-zinc-950" : "text-zinc-400 hover:text-white"
                }`}
              >
                실시간
              </button>
              <button
                type="button"
                onClick={() => {
                  setDataMode("replay");
                  setReplayIdx(Math.max(0, replayFrames.length - 1));
                }}
                className={`flex items-center gap-1 rounded-full px-3 py-1 font-bold transition ${
                  dataMode === "replay" ? "bg-amber-500 text-zinc-950" : "text-zinc-400 hover:text-white"
                }`}
              >
                <Play className="h-3 w-3" /> 12/18 금 밤 재생
              </button>
            </div>

            <button
              type="button"
              onClick={handleTimeJump21h}
              disabled={jumping}
              className="ui-shimmer-btn ui-shimmer-btn--amber rounded-full px-4 py-1.5 text-xs disabled:opacity-60"
            >
              {jumping ? (
                <>
                  <UiverseLoader size={14} color="#0b0e14" />
                  21시 AI 판단 중...
                </>
              ) : (
                <>
                  <FastForward className="h-3.5 w-3.5" />
                  21시 타임점프
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowQrModal(true)}
              className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white/12"
            >
              <QrCode className="h-3.5 w-3.5 text-amber-400" />
              체험 QR
            </button>

            <Link
              href="/settlement"
              className="flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-bold text-zinc-200 hover:bg-white/12"
            >
              결산서 <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* Replay Scrubber (only visible in replay mode) */}
        {dataMode === "replay" && replayFrames.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/12 px-4 py-2 text-xs">
            <span className="font-bold text-amber-300">
              2026.12.18(금) 성수·뚝섬 실데이터 재생: <strong className="tabular-nums text-white">{live?.fetchedAt}</strong>
            </span>
            <div className="flex flex-1 items-center gap-3 max-w-sm">
              <input
                type="range"
                min={0}
                max={Math.max(0, replayFrames.length - 1)}
                value={replayIdx}
                onChange={(e) => setReplayIdx(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
              <span className="tabular-nums text-amber-200">
                #{replayIdx + 1}/{replayFrames.length}
              </span>
            </div>
          </div>
        )}

        {/* Viewport-Locked 16:9 Stage Grid (Fits 100% cleanly inside 1440x900!) */}
        <section className="grid flex-1 gap-4 lg:grid-cols-12">
          {/* Left Map Canvas (8 / 12 cols) with Floating Live Telemetry HUD */}
          <div className="relative h-[460px] lg:col-span-7 lg:h-[calc(100vh-142px)] lg:min-h-[560px] xl:col-span-8">
            <KakaoAlleyMap
              stores={state?.stores || []}
              trips={state?.trips || []}
              highlightStoreIds={latestDecision?.affectedStoreIds || []}
              onSelectStore={setSelectedStore}
            />

            {/* Floating Bottom Glass Telemetry Bar (Zero cut-off below fold!) */}
            <div className="pointer-events-none absolute right-3.5 bottom-3.5 left-3.5 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#0a0d14]/84 px-4 py-2.5 text-xs backdrop-blur-md">
              <div className="flex flex-wrap items-center gap-4">
                <div>
                  <span className="text-[10px] font-semibold text-zinc-400">성수카페거리 (POI068)</span>
                  <div className="font-bold text-white">
                    {seongsuPop?.congestLevel || "약간 붐빔"}{" "}
                    <span className="tabular-nums text-amber-400">
                      {seongsuPop ? `${(seongsuPop.min / 1000).toFixed(0)}~${(seongsuPop.max / 1000).toFixed(0)}천명` : "38~40천명"}
                    </span>
                  </div>
                </div>
                <div className="hidden h-6 w-px bg-white/12 sm:block" />
                <div className="hidden sm:block">
                  <span className="text-[10px] font-semibold text-zinc-400">뚝섬역 (POI025)</span>
                  <div className="font-bold text-white">
                    {ttukseomPop?.congestLevel || "보통"}{" "}
                    <span className="tabular-nums text-zinc-300">
                      {ttukseomPop ? `${(ttukseomPop.min / 1000).toFixed(0)}~${(ttukseomPop.max / 1000).toFixed(0)}천명` : "10~12천명"}
                    </span>
                  </div>
                </div>
                <div className="hidden h-6 w-px bg-white/12 md:block" />
                <div className="hidden md:block">
                  <span className="text-[10px] font-semibold text-zinc-400">실시간 한산 업종</span>
                  <div className="font-bold text-amber-300">{quietCats}</div>
                </div>
              </div>
              <span className="tabular-nums text-[10.5px] text-zinc-400">
                서울 열린데이터 OA-21285 · {live?.fetchedAt || "5분 캐시"}
              </span>
            </div>

            {/* Store Inspector Popover */}
            {selectedStore && (
              <div className="absolute right-4 bottom-20 z-30 w-72 rounded-2xl border border-white/15 bg-[#0a0d14]/95 p-4 text-xs shadow-2xl backdrop-blur-md">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-display text-sm font-extrabold text-white">{selectedStore.name}</div>
                    <div className="text-zinc-400">
                      {selectedStore.displayCategory} · 도보 {selectedStore.walkMinFromHub}분
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedStore(null)}
                    className="rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-2 leading-relaxed text-zinc-300">{selectedStore.defaultBenefit}</p>
                {selectedStore.conditions && (
                  <p className="mt-2 rounded-xl bg-amber-500/15 px-2.5 py-1.5 text-amber-300">
                    {selectedStore.conditions}
                  </p>
                )}
                <Link
                  href={selectedStore.role === "secondary" ? `/owner/${selectedStore.id}` : `/guest/${selectedStore.id}`}
                  className="mt-3 block rounded-xl bg-amber-500 py-2 text-center font-extrabold text-zinc-950 hover:bg-amber-400"
                >
                  {selectedStore.role === "secondary" ? "사장님 채팅 열기" : "손님 1차 QR 열기"}
                </Link>
              </div>
            )}
          </div>

          {/* Right Intelligence Column (4.5 / 12 cols) */}
          <div className="flex flex-col gap-3.5 lg:col-span-5 xl:col-span-4">
            {/* Crisp 3-Metric Strip */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="card-night rounded-2xl px-3.5 py-3">
                <div className="text-[11px] font-medium text-zinc-400">2차 연결</div>
                <div className="font-display mt-0.5 tabular-nums text-2xl font-extrabold text-amber-400">
                  {redeemedTrips.length}팀
                </div>
              </div>
              <div className="card-night rounded-2xl px-3.5 py-3">
                <div className="text-[11px] font-medium text-zinc-400">예산 집행</div>
                <div className="font-display mt-0.5 tabular-nums text-xl font-extrabold text-white">
                  {((state?.campaign.budgetSpentWon ?? 0) / 10000).toFixed(1)}만
                  <span className="text-[11px] font-medium text-zinc-400">
                    /{((state?.campaign.budgetLimitWon ?? 500000) / 10000).toFixed(0)}만
                  </span>
                </div>
              </div>
              <div className="card-night rounded-2xl px-3.5 py-3">
                <div className="text-[11px] font-medium text-zinc-400">2차 활성</div>
                <div className="font-display mt-0.5 tabular-nums text-2xl font-extrabold text-emerald-400">
                  {acceptedCount}곳
                </div>
              </div>
            </div>

            {/* Hero Spotlight: #1 Latest Agent Decision with Uiverse Orbital Glow Border */}
            {latestDecision && (
              <UiverseSpotlightCard className="animate-fade-up shadow-xl" innerClassName="p-4.5 sm:p-5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-extrabold text-amber-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    최신 AI 판단 · {latestDecision.simTime}
                  </span>
                  <span className="rounded-full bg-white/12 px-2.5 py-0.5 text-[10.5px] font-bold text-white">
                    {latestDecision.authority === "auto"
                      ? "AI 단독 실행"
                      : latestDecision.authority === "chair_approval"
                        ? "상인회장 승인"
                        : "자동 정지"}
                  </span>
                </div>
                <h2 className="font-display mt-2 text-[16.5px] font-extrabold leading-snug text-white">
                  {latestDecision.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-200">{latestDecision.reasoning}</p>
                <div className="mt-2.5 rounded-xl bg-white/[0.06] px-3 py-2 text-xs font-bold text-amber-300">
                  조치: {latestDecision.actionTaken}
                </div>
              </UiverseSpotlightCard>
            )}

            {/* Tabbed Secondary Feed (Zero Clutter) */}
            <div className="card-night flex flex-1 flex-col overflow-hidden rounded-[22px] p-4">
              <div className="flex items-center gap-1 rounded-full bg-white/[0.06] p-1 text-xs">
                {[
                  { id: "trips" as const, label: `실시간 이동 (${redeemedTrips.length})` },
                  { id: "logs" as const, label: `전체 판단 (${state?.decisions.length ?? 0})` },
                  { id: "stores" as const, label: "가게 상태" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setRightTab(t.id)}
                    className={`flex-1 rounded-full py-1.5 text-[11.5px] font-bold transition ${
                      rightTab === t.id ? "bg-white text-zinc-950" : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="thin-scroll mt-3 flex-1 space-y-2 overflow-y-auto pr-1" style={{ maxHeight: "260px" }}>
                {rightTab === "trips" &&
                  redeemedTrips.slice(0, 10).map((t, idx) => (
                    <div
                      key={t.id}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs ${
                        idx === 0
                          ? "border border-emerald-400/35 bg-emerald-500/12 text-emerald-100"
                          : "bg-white/[0.04] text-zinc-300"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <Activity className={`h-3.5 w-3.5 shrink-0 ${idx === 0 ? "text-emerald-400" : "text-zinc-500"}`} />
                        <span className="font-extrabold text-amber-400">{t.guestCode}</span>
                        <span className="truncate">
                          {t.fromStoreName} → <strong className="text-white">{t.toStoreName}</strong>
                          {t.stage === "redeemed_3rd" && t.thirdStoreName && (
                            <>
                              {" "}
                              → <strong className="text-emerald-300">{t.thirdStoreName}</strong>
                            </>
                          )}
                        </span>
                      </div>
                      <span className="ml-2 shrink-0 tabular-nums text-[11px] text-zinc-400">
                        {t.stage === "redeemed_3rd" ? `3차 · ${t.thirdRedeemedAt}` : t.redeemedAt}
                      </span>
                    </div>
                  ))}

                {rightTab === "logs" &&
                  (state?.decisions || []).map((d) => (
                    <div key={d.id} className="rounded-xl bg-white/[0.04] p-3 text-xs">
                      <div className="flex items-center justify-between text-[10.5px] text-zinc-400">
                        <span className="tabular-nums font-bold text-amber-400">{d.simTime}</span>
                        <span>{d.toolsUsed.join(" · ")}</span>
                      </div>
                      <div className="mt-1 font-bold text-white">{d.title}</div>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-zinc-400">{d.actionTaken}</p>
                    </div>
                  ))}

                {rightTab === "stores" &&
                  (state?.stores || [])
                    .filter((s) => s.role === "secondary")
                    .map((s) => (
                      <Link
                        key={s.id}
                        href={`/owner/${s.id}`}
                        className="flex items-center justify-between rounded-xl bg-white/[0.04] px-3.5 py-2.5 text-xs hover:bg-white/[0.08]"
                      >
                        <div>
                          <div className="font-bold text-white">{s.name}</div>
                          <div className="text-[10.5px] text-zinc-400">{s.conditions || s.displayCategory}</div>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                            s.status === "accepted"
                              ? "bg-amber-500/20 text-amber-300"
                              : s.status === "full"
                                ? "bg-rose-500/20 text-rose-300"
                                : s.status === "negotiating"
                                  ? "bg-sky-500/20 text-sky-300"
                                  : "bg-white/10 text-zinc-400"
                          }`}
                        >
                          {s.status === "accepted"
                            ? "추천중"
                            : s.status === "full"
                              ? "만석"
                              : s.status === "negotiating"
                                ? "협상중"
                                : s.status === "rejected"
                                  ? "거절"
                                  : "대기"}
                        </span>
                      </Link>
                    ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Big-Screen QR Participation Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="card-night w-full max-w-2xl rounded-[28px] p-7 text-white shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-extrabold">지금 휴대폰으로 직접 참여해 보세요</h2>
                <p className="mt-1 text-xs text-zinc-400">
                  QR 스캔 후 입력하신 조건·거절이나 2차 인증이 이 성수 카카오맵에 바로 반영됩니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="rounded-full bg-white/10 p-2 text-zinc-300 hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <QrCodeBox
                dark
                size={185}
                path="/owner/store-5"
                label="사장님 채팅 체험 (미루성수)"
                sublabel="거절 또는 '22시 이후, 테이블 2개만' 입력"
              />
              <QrCodeBox
                dark
                size={185}
                path="/guest/store-1"
                label="손님 2차 패스 (1차 제주한잔)"
                sublabel="2차 추천·막차 확인 후 QR 인증"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
