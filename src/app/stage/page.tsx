"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Sparkles, X } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { KakaoAlleyMap } from "@/components/KakaoAlleyMap";
import { QrCodeBox } from "@/components/QrCodeBox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ActivityTimeline } from "@/components/ui/activity-timeline";
import { LiveDot, StatusDot } from "@/components/ui/status-dot";
import { AUTHORITY_TEXT, decisionGroups, tripGroups } from "@/lib/decision-meta";
import { btn } from "@/lib/ui";
import type { AppState, SeoulLivePayload, Store } from "@/lib/types";

type DataMode = "live" | "replay";
type Tab = "trips" | "logs" | "stores";

export default function StagePage() {
  const [state, setState] = useState<AppState | null>(null);
  const [live, setLive] = useState<SeoulLivePayload | null>(null);
  const [dataMode, setDataMode] = useState<DataMode>("live");
  const [replayIdx, setReplayIdx] = useState(0);
  const [selected, setSelected] = useState<Store | null>(null);
  const [jumping, setJumping] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [tab, setTab] = useState<Tab>("trips");

  const loadState = useCallback(async () => {
    const res = await fetch("/api/state", { cache: "no-store" });
    if (res.ok) setState(await res.json());
  }, []);

  const loadSeoul = useCallback(async (mode: DataMode, idx: number) => {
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

  async function handleTimeJump() {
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

  const latest = state?.decisions?.[0];
  const done = (state?.trips ?? []).filter((t) => t.stage === "redeemed_2nd" || t.stage === "redeemed_3rd");
  const third = done.filter((t) => t.stage === "redeemed_3rd").length;
  const pop = live?.seongsu?.population;
  const tPop = live?.ttukseom?.population;
  const frames = live?.replayFrames ?? [];
  const quiet =
    live?.seongsu?.commercial?.categories
      ?.filter((c) => c.level === "한산한")
      .map((c) => c.mid)
      .slice(0, 2)
      .join(", ") || "-";

  return (
    <div className="flex min-h-screen flex-col bg-night text-night-ink">
      <TopNav dark onReset={loadState} />

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 px-5 py-5 sm:px-10">
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-night-line bg-night-2 px-5 py-4">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-white">성수 골목 관제</h1>
            <span className="rounded-full bg-night-3 px-3 py-1 text-xs font-medium tabular-nums text-night-ink-2">
              지금 {state?.campaign.simulatedTime ?? "19:30"} · 종료 {state?.campaign.endTime ?? "22:00"}
            </span>
            {state?.campaign.retentionRelayActive && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#f7bd2f]/18 px-3 py-1 text-xs font-semibold text-[#f7bd2f] ring-1 ring-[#f7bd2f]/35">
                <Sparkles className="size-3" aria-hidden="true" />
                3차 잔류 보너스 켜짐
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl<DataMode>
              tone="night"
              ariaLabel="데이터"
              value={dataMode}
              onChange={(m) => {
                setDataMode(m);
                if (m === "replay") setReplayIdx(Math.max(0, frames.length - 1));
              }}
              options={[
                { value: "live", label: "실시간" },
                { value: "replay", label: "12/18 금요일 밤 재생" },
              ]}
            />
            <button type="button" onClick={handleTimeJump} disabled={jumping} className={btn.nightPrimary}>
              {jumping && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              {jumping ? "21시 상황 판단 중" : "21시로 이동"}
            </button>
            <button type="button" onClick={() => setShowQr(true)} className={btn.nightSecondary}>
              체험 QR
            </button>
            <Link href="/settlement" className={btn.nightSecondary}>
              결산서
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {dataMode === "replay" && frames.length > 0 && (
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-night-line bg-night-2 px-5 py-3 text-sm">
            <span className="text-night-ink-2">
              수집한 실데이터 재생 <span className="font-semibold tabular-nums text-white">{live?.fetchedAt}</span>
            </span>
            <input
              type="range"
              min={0}
              max={Math.max(0, frames.length - 1)}
              value={replayIdx}
              onChange={(e) => setReplayIdx(Number(e.target.value))}
              className="max-w-xs flex-1 accent-accent"
              aria-label="재생 시점"
            />
            <span className="tabular-nums text-night-ink-3">
              {replayIdx + 1} / {frames.length}
            </span>
          </div>
        )}

        <section className="grid flex-1 gap-5 lg:grid-cols-12">
          <div className="relative h-[460px] lg:col-span-8 lg:h-[calc(100vh-180px)] lg:min-h-[560px]">
            <KakaoAlleyMap
              stores={state?.stores ?? []}
              trips={state?.trips ?? []}
              highlightStoreIds={latest?.affectedStoreIds ?? []}
              onSelectStore={setSelected}
            />

            <dl className="pointer-events-none absolute right-3.5 bottom-3.5 left-3.5 z-20 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-night-line bg-night/90 px-4 py-3 text-sm backdrop-blur-md">
              <div>
                <dt className="text-xs text-night-ink-3">성수카페거리</dt>
                <dd className="font-medium tabular-nums text-white">
                  {pop?.congestLevel ?? "-"}{" "}
                  <span className="font-normal text-night-ink-2">
                    {pop ? `${pop.min.toLocaleString()}~${pop.max.toLocaleString()}명` : ""}
                  </span>
                </dd>
              </div>
              <div className="hidden sm:block">
                <dt className="text-xs text-night-ink-3">뚝섬역</dt>
                <dd className="font-medium tabular-nums text-white">
                  {tPop?.congestLevel ?? "-"}{" "}
                  <span className="font-normal text-night-ink-2">
                    {tPop ? `${tPop.min.toLocaleString()}~${tPop.max.toLocaleString()}명` : ""}
                  </span>
                </dd>
              </div>
              <div className="hidden md:block">
                <dt className="text-xs text-night-ink-3">한산한 업종</dt>
                <dd className="font-medium text-white">{quiet}</dd>
              </div>
              <div className="ml-auto">
                <LiveDot tone="night" label={`OA-21285 · ${live?.fetchedAt ?? ""}`} />
              </div>
            </dl>

            {selected && (
              <div className="absolute right-3.5 bottom-22 z-30 w-72 rounded-2xl border border-night-line bg-night-2 p-4 text-sm shadow-2xl">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">{selected.name}</p>
                    <p className="text-xs text-night-ink-3">
                      {selected.displayCategory} · 도보 {selected.walkMinFromHub}분
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="rounded-full p-1 text-night-ink-3 hover:bg-night-3 hover:text-night-ink"
                    aria-label="닫기"
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <div className="mt-2.5">
                  <StatusDot tone="night" status={selected.status} />
                </div>
                <p className="mt-2.5 text-night-ink-2">{selected.conditions || selected.defaultBenefit}</p>
                <Link
                  href={selected.role === "secondary" ? `/owner/${selected.id}` : `/guest/${selected.id}`}
                  className={`mt-3 w-full ${btn.nightPrimary}`}
                >
                  {selected.role === "secondary" ? "사장님 채팅 열기" : "손님 화면 열기"}
                </Link>
              </div>
            )}
          </div>

          <div className="flex min-h-0 flex-col gap-4 lg:col-span-4">
            <dl className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl border border-night-line bg-night-2 p-4">
                <dt className="text-xs text-night-ink-3">2차 이상 연결</dt>
                <dd className="mt-1.5 text-2xl font-semibold tabular-nums text-white">
                  {done.length}
                  <span className="ml-0.5 text-sm font-normal text-night-ink-2">팀</span>
                </dd>
              </div>
              <div className="rounded-2xl border border-night-line bg-night-2 p-4">
                <dt className="text-xs text-night-ink-3">3차 잔류</dt>
                <dd className="mt-1.5 text-2xl font-semibold tabular-nums text-[#f7bd2f]">
                  {third}
                  <span className="ml-0.5 text-sm font-normal text-night-ink-2">팀</span>
                </dd>
              </div>
              <div className="rounded-2xl border border-night-line bg-night-2 p-4">
                <dt className="text-xs text-night-ink-3">예산 집행</dt>
                <dd className="mt-1.5 text-2xl font-semibold tabular-nums text-white">
                  {((state?.campaign.budgetSpentWon ?? 0) / 10000).toFixed(1)}
                  <span className="ml-0.5 text-xs font-normal text-night-ink-3">
                    /{((state?.campaign.budgetLimitWon ?? 500000) / 10000).toFixed(0)}만
                  </span>
                </dd>
              </div>
            </dl>

            {latest && (
              <section key={latest.id} className="ai-iridescent-card animate-fade-in rounded-2xl p-4">
                <p className="text-xs text-night-ink-3">
                  가장 최근 판단 · {latest.simTime} · {AUTHORITY_TEXT[latest.authority]}
                </p>
                <h2 className="mt-1.5 text-base font-semibold leading-snug text-white">{latest.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-night-ink-2">{latest.reasoning}</p>
                <p className="mt-2.5 text-xs font-semibold text-[#f7bd2f]">{latest.actionTaken}</p>
              </section>
            )}

            <div className="flex min-h-0 flex-1 flex-col rounded-3xl border border-night-line bg-night-2 p-4">
              <SegmentedControl<Tab>
                tone="night"
                fullWidth
                ariaLabel="기록"
                value={tab}
                onChange={setTab}
                options={[
                  { value: "trips", label: `손님 이동 ${done.length}` },
                  { value: "logs", label: `판단 기록 ${state?.decisions.length ?? 0}` },
                  { value: "stores", label: "가게 상태" },
                ]}
              />
              <div className="thin-scroll mt-4 max-h-80 flex-1 overflow-y-auto pr-1 lg:max-h-none">
                {tab === "trips" && <ActivityTimeline tone="night" groups={tripGroups(state?.trips ?? [])} />}
                {tab === "logs" && <ActivityTimeline tone="night" groups={decisionGroups(state?.decisions ?? [])} />}
                {tab === "stores" && (
                  <ul className="divide-y divide-night-line">
                    {(state?.stores ?? [])
                      .filter((s) => s.role === "secondary")
                      .map((s) => (
                        <li key={s.id}>
                          <Link
                            href={`/owner/${s.id}`}
                            className="flex items-center justify-between gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-night-3"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-white">{s.name}</p>
                              <p className="truncate text-xs text-night-ink-3">{s.conditions || s.displayCategory}</p>
                            </div>
                            <StatusDot tone="night" status={s.status} />
                          </Link>
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {showQr && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="체험 QR"
          onClick={() => setShowQr(false)}
        >
          <div
            className="w-full max-w-xl rounded-3xl border border-night-line bg-night-2 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-white">휴대폰으로 참여해 보세요</h2>
                <p className="mt-1 text-sm text-night-ink-2">
                  답장이나 QR 인증을 하면 이 관제 지도에 2초 안에 반영됩니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowQr(false)}
                className="rounded-full p-1.5 text-night-ink-3 hover:bg-night-3 hover:text-night-ink"
                aria-label="닫기"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <QrCodeBox dark size={180} path="/owner/store-5" label="사장님 역할 (미루성수)" sublabel="거절하거나 조건 달기" />
              <QrCodeBox dark size={180} path="/guest/store-1" label="손님 역할 (1차 제주한잔)" sublabel="2차·3차 가게 인증" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
