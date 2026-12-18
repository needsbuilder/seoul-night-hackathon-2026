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
  Radio,
  Sparkles,
  X,
} from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { KakaoAlleyMap } from "@/components/KakaoAlleyMap";
import { QrCodeBox } from "@/components/QrCodeBox";
import { DataSourcesFooter } from "@/components/DataSourcesFooter";
import type { AppState, SeoulLivePayload, Store } from "@/lib/types";

export default function StagePage() {
  const [state, setState] = useState<AppState | null>(null);
  const [live, setLive] = useState<SeoulLivePayload | null>(null);
  const [dataMode, setDataMode] = useState<"live" | "replay">("live");
  const [replayIdx, setReplayIdx] = useState(0);
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [jumping, setJumping] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  const loadState = useCallback(async () => {
    const res = await fetch("/api/state", { cache: "no-store" });
    if (res.ok) setState(await res.json());
  }, []);

  const loadSeoul = useCallback(async (mode: "live" | "replay", idx: number) => {
    const res = await fetch(`/api/seoul-live?mode=${mode}&index=${idx}`, { cache: "no-store" });
    if (res.ok) {
      const payload = (await res.json()) as SeoulLivePayload;
      setLive(payload);
    }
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
  const redeemedTrips = (state?.trips || []).filter((t) => t.stage === "redeemed_2nd");
  const seongsuPop = live?.seongsu?.population;
  const ttukseomPop = live?.ttukseom?.population;
  const replayFrames = live?.replayFrames || [];

  return (
    <div className="flex min-h-screen flex-col bg-[#0b0e14] text-white">
      <TopNav dark onReset={loadState} />

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-4 px-4 py-4 sm:px-6">
        {/* Top Control HUD */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#131722] px-4 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-400">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              성수카페거리 · 뚝섬역 실시간 관제
            </span>
            <div className="flex items-center gap-1.5 text-xs text-zinc-300 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-zinc-400" />
              시뮬레이션 시각: <strong className="text-white">{state?.campaign.simulatedTime || "19:30"}</strong>
              <span className="text-zinc-500">|</span>
              종료 예정: <strong className="text-amber-400">{state?.campaign.endTime || "22:00"}</strong>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Live vs Friday-Night Replay Toggle */}
            <div className="flex rounded-xl border border-white/10 bg-black/30 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setDataMode("live")}
                className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                  dataMode === "live" ? "bg-white text-zinc-950" : "text-zinc-400 hover:text-white"
                }`}
              >
                실시간 (5분 캐시)
              </button>
              <button
                type="button"
                onClick={() => {
                  setDataMode("replay");
                  setReplayIdx(Math.max(0, replayFrames.length - 1));
                }}
                className={`flex items-center gap-1 rounded-lg px-3 py-1.5 font-semibold transition ${
                  dataMode === "replay" ? "bg-amber-500 text-zinc-950" : "text-zinc-400 hover:text-white"
                }`}
              >
                <Play className="h-3 w-3" /> 12/18 금 밤 재생 ({replayFrames.length})
              </button>
            </div>

            {/* 21:00 Time Jump Button */}
            <button
              type="button"
              onClick={handleTimeJump21h}
              disabled={jumping}
              className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-zinc-950 shadow-sm transition hover:bg-amber-400 disabled:opacity-50"
            >
              <FastForward className="h-3.5 w-3.5" />
              {jumping ? "21시 상황 AI 판단 중..." : "21시 상황 타임점프 (자율 동선 조정)"}
            </button>

            {/* Audience QR Modal Trigger */}
            <button
              type="button"
              onClick={() => setShowQrModal(true)}
              className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/10"
            >
              <QrCode className="h-3.5 w-3.5 text-amber-400" />
              현장 체험 QR 띄우기
            </button>

            <Link
              href="/settlement"
              className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-zinc-200 hover:bg-white/10"
            >
              결산서 <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* Replay Scrubber Bar (when Replay mode active) */}
        {dataMode === "replay" && replayFrames.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs">
            <div className="font-semibold text-amber-300">
              2026.12.18(금) 수집 스냅샷 재생 중: <span className="tabular-nums text-white">{live?.fetchedAt}</span>
            </div>
            <div className="flex flex-1 items-center gap-3 max-w-md">
              <input
                type="range"
                min={0}
                max={Math.max(0, replayFrames.length - 1)}
                value={replayIdx}
                onChange={(e) => setReplayIdx(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
              <span className="tabular-nums text-amber-200">
                #{replayIdx + 1} / {replayFrames.length}
              </span>
            </div>
          </div>
        )}

        {/* Main 12-Column Stage Grid */}
        <section className="grid flex-1 gap-4 lg:grid-cols-12">
          {/* Left 7 cols: KakaoMap + Live Seoul Data Telemetry Strip */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            <div className="relative h-[460px] lg:h-[580px]">
              <KakaoAlleyMap
                stores={state?.stores || []}
                trips={state?.trips || []}
                highlightStoreIds={latestDecision?.affectedStoreIds || []}
                onSelectStore={setSelectedStore}
              />

              {/* Selected store quick popover */}
              {selectedStore && (
                <div className="absolute right-3 bottom-3 z-30 w-72 rounded-2xl border border-white/15 bg-[#0b0e14]/95 p-4 text-xs shadow-xl backdrop-blur-md">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-extrabold text-white">{selectedStore.name}</div>
                      <div className="text-zinc-400">
                        {selectedStore.displayCategory} · {selectedStore.address}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedStore(null)}
                      className="text-zinc-400 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-2 text-zinc-300">{selectedStore.defaultBenefit}</p>
                  {selectedStore.conditions && (
                    <p className="mt-1.5 rounded-lg bg-amber-500/15 px-2.5 py-1 text-amber-300">
                      조건: {selectedStore.conditions}
                    </p>
                  )}
                  <div className="mt-3 flex gap-2">
                    <Link
                      href={selectedStore.role === "secondary" ? `/owner/${selectedStore.id}` : `/guest/${selectedStore.id}`}
                      className="flex-1 rounded-lg bg-amber-500 py-1.5 text-center font-bold text-zinc-950"
                    >
                      {selectedStore.role === "secondary" ? "사장님 채팅 열기" : "손님 1차 QR 열기"}
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Live Seoul Open Data Strip */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-[#131722] p-4">
                <div className="text-[11px] font-semibold text-zinc-400">성수카페거리 실시간 인구 (POI068)</div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-lg font-extrabold text-white">{seongsuPop?.congestLevel || "약간 붐빔"}</span>
                  <span className="tabular-nums text-xs text-amber-400">
                    {seongsuPop ? `${seongsuPop.min.toLocaleString()}~${seongsuPop.max.toLocaleString()}명` : "3.8~4.0만명"}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-zinc-400">
                  20·30대 비중 {seongsuPop ? `${(seongsuPop.rate20s + seongsuPop.rate30s).toFixed(1)}%` : "61.4%"}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#131722] p-4">
                <div className="text-[11px] font-semibold text-zinc-400">뚝섬역 실시간 인구 (POI025)</div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-lg font-extrabold text-white">{ttukseomPop?.congestLevel || "보통"}</span>
                  <span className="tabular-nums text-xs text-zinc-300">
                    {ttukseomPop ? `${ttukseomPop.min.toLocaleString()}~${ttukseomPop.max.toLocaleString()}명` : "1.0~1.2만명"}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-zinc-400">
                  상권 수준: {live?.ttukseom?.commercial?.level || "분주한"}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#131722] p-4">
                <div className="text-[11px] font-semibold text-zinc-400">성수 실시간 한산 업종 (OA-22385)</div>
                <div className="mt-1 truncate text-sm font-extrabold text-amber-400">
                  {live?.seongsu?.commercial?.categories
                    ?.filter((c) => c.level === "한산한")
                    .map((c) => c.mid)
                    .slice(0, 3)
                    .join(" · ") || "한식 · 일식/중식/양식"}
                </div>
                <div className="mt-1 text-[11px] text-zinc-400">
                  기온 {live?.seongsu?.weather?.temp ?? 1.8}°C · 강수 {live?.seongsu?.weather?.precptType || "없음"}
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 cols: Real-time KPI + Agent Decision Feed + Guest Movement Stream */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            {/* KPI Bar */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-white/10 bg-[#131722] p-3.5">
                <div className="text-[11px] text-zinc-400">2차 연결 완료</div>
                <div className="mt-1 tabular-nums text-2xl font-extrabold text-amber-400">
                  {redeemedTrips.length}팀
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#131722] p-3.5">
                <div className="text-[11px] text-zinc-400">예산 집행</div>
                <div className="mt-1 tabular-nums text-lg font-extrabold text-white">
                  {((state?.campaign.budgetSpentWon ?? 0) / 10000).toFixed(1)}만
                  <span className="text-xs font-normal text-zinc-400">
                    /{((state?.campaign.budgetLimitWon ?? 500000) / 10000).toFixed(0)}만
                  </span>
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#131722] p-3.5">
                <div className="text-[11px] text-zinc-400">2차 활성 가게</div>
                <div className="mt-1 tabular-nums text-2xl font-extrabold text-emerald-400">
                  {(state?.stores || []).filter((s) => s.role === "secondary" && s.status === "accepted").length}곳
                </div>
              </div>
            </div>

            {/* Agent Live Reasoning Feed */}
            <div className="flex flex-1 flex-col rounded-2xl border border-white/10 bg-[#131722] p-4">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-white">
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  에이전트 실시간 판단 이유 (GPT-6.3 Astra)
                </h2>
                <span className="text-[11px] text-zinc-400">자동 동기화 2초</span>
              </div>

              <div className="mt-3 max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
                {(state?.decisions || []).map((d, idx) => (
                  <article
                    key={d.id}
                    className={`rounded-xl border p-3.5 transition ${
                      idx === 0
                        ? "border-amber-500/60 bg-amber-500/10"
                        : "border-white/10 bg-white/[0.03]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="tabular-nums font-bold text-amber-400">{d.simTime}</span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-zinc-200">
                        {d.authority === "auto"
                          ? "AI 단독 실행"
                          : d.authority === "chair_approval"
                            ? "상인회장 승인"
                            : "자동 정지"}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-[13px] font-extrabold text-white">{d.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-300">{d.reasoning}</p>
                    <div className="mt-2 border-t border-white/10 pt-1.5 text-[11px] font-semibold text-amber-300">
                      조치: {d.actionTaken}
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Live Guest Movement Feed */}
            <div className="rounded-2xl border border-white/10 bg-[#131722] p-4">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-white">
                  <Activity className="h-4 w-4 text-emerald-400" />
                  실시간 손님 1차 → 2차 이동 동선
                </h2>
                <span className="tabular-nums text-[11px] text-zinc-400">최근 {redeemedTrips.length}건</span>
              </div>
              <div className="mt-2.5 max-h-[160px] space-y-1.5 overflow-y-auto pr-1 text-xs">
                {redeemedTrips.slice(0, 8).map((t, idx) => (
                  <div
                    key={t.id}
                    className={`flex items-center justify-between rounded-lg px-3 py-2 ${
                      idx === 0 ? "bg-emerald-500/15 text-emerald-100" : "bg-white/[0.04] text-zinc-300"
                    }`}
                  >
                    <div className="truncate">
                      <span className="mr-1.5 font-bold text-amber-400">{t.guestCode}</span>
                      <span>{t.fromStoreName}</span>
                      <span className="mx-1.5 text-zinc-500">→</span>
                      <strong className="text-white">{t.toStoreName}</strong>
                    </div>
                    <span className="ml-2 shrink-0 tabular-nums text-[11px] text-zinc-400">
                      {t.redeemedAt} · +{t.benefitCostWon.toLocaleString()}원
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Big-Screen QR Participation Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-3xl border border-white/15 bg-[#131722] p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold">지금 휴대폰으로 직접 참여해 보세요</h2>
                <p className="mt-1 text-xs text-zinc-400">
                  QR 스캔 후 입력하신 조건·거절이나 2차 인증이 이 큰 화면 지도에 바로 반영됩니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="rounded-lg bg-white/10 p-2 text-zinc-300 hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <QrCodeBox
                dark
                size={180}
                path="/owner/store-5"
                label="사장님 역할 체험 (미루성수)"
                sublabel="거절 또는 '22시 이후, 테이블 2개만' 입력"
              />
              <QrCodeBox
                dark
                size={180}
                path="/guest/store-1"
                label="손님 역할 체험 (1차 제주한잔)"
                sublabel="2차 추천·막차 확인 후 2차 QR 인증"
              />
            </div>
          </div>
        </div>
      )}

      <DataSourcesFooter dark fetchedAt={live?.fetchedAt} />
    </div>
  );
}
