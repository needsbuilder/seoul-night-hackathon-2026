"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2, ShieldCheck, Sparkles, PauseCircle } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { DataSourcesFooter } from "@/components/DataSourcesFooter";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ActivityTimeline } from "@/components/ui/activity-timeline";
import { StatusDot } from "@/components/ui/status-dot";
import { decisionGroups } from "@/lib/decision-meta";
import { btn, field } from "@/lib/ui";
import { cn } from "@/lib/cn";
import type { AppState } from "@/lib/types";

const GOAL_PRESETS = ["오늘 밤 2차 손님 늘리기", "21시 이후 한산한 고깃집·와인바 채우기", "비 오는 밤 실내 2차 늘리기"];

type Budget = "300000" | "500000" | "1000000";
type Weather = "clear" | "rain";
type Tab = "stores" | "logs" | "authority";

export default function ChairPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [goal, setGoal] = useState(GOAL_PRESETS[0]);
  const [budget, setBudget] = useState<Budget>("500000");
  const [prohibitions, setProhibitions] = useState("주류 단독 할인 금지, 사전 동의 없는 강제 배정 금지");
  const [weatherMode, setWeatherMode] = useState<Weather>("clear");
  const [submitting, setSubmitting] = useState(false);
  const [approving, setApproving] = useState(false);
  const [tab, setTab] = useState<Tab>("stores");

  async function fetchState() {
    const res = await fetch("/api/state", { cache: "no-store" });
    if (res.ok) setState(await res.json());
  }

  useEffect(() => {
    fetchState();
    const id = setInterval(fetchState, 3500);
    return () => clearInterval(id);
  }, []);

  async function handleCreatePlan(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/chair/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal, budgetLimitWon: Number(budget), prohibitions, weatherMode }),
      });
      const data = await res.json();
      if (data.state) setState(data.state);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleApprove() {
    setApproving(true);
    try {
      const res = await fetch("/api/chair/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "approve" }),
      });
      const data = await res.json();
      if (data.state) setState(data.state);
    } finally {
      setApproving(false);
    }
  }

  const campaign = state?.campaign;
  const spent = campaign?.budgetSpentWon ?? 0;
  const limit = campaign?.budgetLimitWon ?? 500000;
  const pct = Math.min(100, Math.round((spent / Math.max(1, limit)) * 100));

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <TopNav onReset={fetchState} />

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-5 py-10 sm:px-10">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
              <Sparkles className="size-3.5" aria-hidden="true" />
              상인회장 · 사무국 · {campaign?.areaName ?? "성수카페거리 · 뚝섬역 일대"}
            </span>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">오늘 밤 골목 운영</h1>
            <p className="mt-2 text-sm text-ink-3">목표와 예산 한도만 정하면 에이전트가 계획 수립과 사장님 협상을 진행합니다.</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/stage" className={btn.secondary}>
              관제 화면
            </Link>
            <Link href="/settlement" className={btn.primary}>
              다음 날 결산
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <section className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl bg-sunken p-3 lg:col-span-5">
            <form
              onSubmit={handleCreatePlan}
              className="flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-[0_8px_28px_rgba(17,24,39,0.06)]"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-ink">목표와 예산 한도</h2>
                <span className="rounded-full bg-sunken px-2.5 py-0.5 text-xs font-medium text-ink-3">1단계 지시</span>
              </div>
              <p className="mt-1 text-sm text-ink-3">이 두 가지만 정하면 서울 열린데이터로 계획을 세웁니다.</p>

              <div className="mt-6 flex-1 space-y-5">
                <div>
                  <label htmlFor="goal" className="text-sm font-medium text-ink">
                    오늘 밤 목표
                  </label>
                  <input id="goal" value={goal} onChange={(e) => setGoal(e.target.value)} className={`mt-2 ${field}`} />
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {GOAL_PRESETS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => {
                          setGoal(p);
                          if (p.includes("비")) setWeatherMode("rain");
                        }}
                        className={cn(
                          "rounded-full px-3 py-1 text-xs transition-colors",
                          goal === p
                            ? "bg-accent-pill font-medium text-accent"
                            : "bg-sunken text-ink-2 hover:bg-accent-soft hover:text-accent"
                        )}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-sm font-medium text-ink">예산 한도 (상인회 지원금)</span>
                  <SegmentedControl<Budget>
                    className="mt-2"
                    fullWidth
                    ariaLabel="예산 한도"
                    value={budget}
                    onChange={setBudget}
                    options={[
                      { value: "300000", label: "30만 원" },
                      { value: "500000", label: "50만 원" },
                      { value: "1000000", label: "100만 원" },
                    ]}
                  />
                </div>

                <div>
                  <label htmlFor="prohibitions" className="text-sm font-medium text-ink">
                    금지 조건
                  </label>
                  <input
                    id="prohibitions"
                    value={prohibitions}
                    onChange={(e) => setProhibitions(e.target.value)}
                    className={`mt-2 ${field}`}
                  />
                </div>

                <div>
                  <span className="text-sm font-medium text-ink">날씨 시나리오</span>
                  <SegmentedControl<Weather>
                    className="mt-2"
                    fullWidth
                    ariaLabel="날씨"
                    value={weatherMode}
                    onChange={setWeatherMode}
                    options={[
                      { value: "clear", label: "맑음 (성수 실측)" },
                      { value: "rain", label: "비 예보로 가정" },
                    ]}
                  />
                </div>
              </div>

              <button type="submit" disabled={submitting} className={`mt-6 w-full py-3 ${btn.primary}`}>
                {submitting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                {submitting ? "서울 데이터로 계획 세우는 중" : "AI에게 오늘 밤 계획 맡기기"}
              </button>
            </form>
          </div>

          <div className="rounded-3xl bg-sunken p-3 lg:col-span-7">
            <div className="flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-[0_8px_28px_rgba(17,24,39,0.06)] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-ink">AI가 세운 오늘 밤 계획</h2>
                {campaign?.requiresChairApproval ? (
                  <StatusDot status="negotiating" label="승인 대기" />
                ) : (
                  <StatusDot status="accepted" label={`집행 중 · ${campaign?.endTime ?? "22:00"} 종료`} />
                )}
              </div>

              <p className="mt-4 text-xl font-semibold leading-snug tracking-tight text-ink">
                {campaign?.planSummary ?? "계획을 불러오는 중입니다."}
              </p>

              <ol className="mt-5 space-y-2.5">
                {(campaign?.planReasons ?? []).map((reason, i) => (
                  <li key={i} className="flex items-start gap-3.5 rounded-2xl bg-sunken px-4 py-3.5">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-pill text-xs font-semibold text-accent tabular-nums">
                      {i + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-ink-2">{reason}</p>
                  </li>
                ))}
              </ol>

              <div className="mt-6 rounded-2xl border border-line bg-[#fafbfe] p-4">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-medium text-ink-2">예산 집행 현황</span>
                  <span className="font-semibold tabular-nums text-ink">
                    {spent.toLocaleString()}원{" "}
                    <span className="font-normal text-ink-3">/ {limit.toLocaleString()}원 ({pct}%)</span>
                  </span>
                </div>
                <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full bg-accent transition-[width] duration-500"
                    style={{ width: `${Math.max(3, pct)}%` }}
                  />
                </div>
              </div>

              <div className="mt-auto pt-6">
                {campaign?.requiresChairApproval ? (
                  <div className="ai-iridescent-card-light flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm leading-relaxed text-ink-2">
                      첫 대외 게시이므로 상인회장 승인이 필요합니다. 승인 뒤에는 예산 한도 안에서 AI가 협상과 동선을
                      조정합니다.
                    </p>
                    <button type="button" onClick={handleApprove} disabled={approving} className={`shrink-0 ${btn.primary}`}>
                      {approving && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                      승인하고 시작
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5 rounded-2xl bg-ok-soft px-4 py-3 text-sm text-[#007a45]">
                    <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                    <span>
                      승인 완료. 예산 한도 안의 사장님 협상과 동선 조정은 AI가 처리하고 판단 기록에 근거를 남깁니다.
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10 rounded-3xl bg-sunken p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="rounded-full bg-white p-1.5 shadow-[0_4px_20px_rgba(17,24,39,0.08)]">
              <SegmentedControl<Tab>
                ariaLabel="운영 정보"
                value={tab}
                onChange={setTab}
                className="border-0 bg-transparent p-0"
                options={[
                  { value: "stores", label: `참여 가게 ${state?.stores.length ?? 0}` },
                  { value: "logs", label: `판단 기록 ${state?.decisions.length ?? 0}` },
                  { value: "authority", label: "AI 권한표" },
                ]}
              />
            </div>
            <p className="text-xs text-ink-3">가게 이름을 누르면 사장님 협상 또는 손님 체험 화면으로 바로 이동합니다.</p>
          </div>

          <div className="mt-5 rounded-2xl border border-line bg-white p-6 shadow-[0_8px_24px_rgba(17,24,39,0.05)]">
            {tab === "stores" && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-line text-xs text-ink-3">
                      <th className="py-3 pr-4 font-medium">가게</th>
                      <th className="py-3 pr-4 font-medium">역할</th>
                      <th className="py-3 pr-4 font-medium">상태</th>
                      <th className="py-3 font-medium">조건 · 혜택</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(state?.stores ?? []).map((s) => (
                      <tr key={s.id} className="border-b border-line transition-colors last:border-0 hover:bg-[#fafbfe]">
                        <td className="py-3.5 pr-4">
                          <Link
                            href={s.role === "secondary" ? `/owner/${s.id}` : `/guest/${s.id}`}
                            className="font-semibold text-ink hover:text-accent hover:underline"
                          >
                            {s.name}
                          </Link>
                          <div className="mt-0.5 text-xs text-ink-3">{s.displayCategory}</div>
                        </td>
                        <td className="py-3.5 pr-4 whitespace-nowrap text-ink-2">
                          <span className="rounded-full bg-sunken px-2.5 py-1 text-xs font-medium text-ink-2">
                            {s.role === "primary" ? "1차 거점" : `2차 · 도보 ${s.walkMinFromHub}분`}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4">
                          <StatusDot
                            status={s.role === "primary" ? "accepted" : s.status}
                            label={s.role === "primary" ? "거점" : undefined}
                          />
                        </td>
                        <td className="py-3.5 text-ink-2">
                          {s.conditions || (s.role === "secondary" ? s.defaultBenefit : s.note)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === "logs" && (
              <ActivityTimeline groups={decisionGroups(state?.decisions ?? [], { withBody: true, emphasizeFirst: true })} />
            )}

            {tab === "authority" && (
              <dl className="grid gap-5 sm:grid-cols-3">
                <div className="rounded-2xl bg-sunken p-5">
                  <Sparkles className="size-5 text-accent" aria-hidden="true" />
                  <dt className="mt-3 text-base font-semibold text-ink">AI가 혼자 결정</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-ink-2">
                    오늘 열지 말지, 묶을 가게와 동선, 사장님과의 조건 협상, 대체 섭외, 사장님이 동의한 범위 안의 연장과 조기
                    종료, 결산서 작성
                  </dd>
                </div>
                <div className="rounded-2xl bg-sunken p-5">
                  <ShieldCheck className="size-5 text-accent" aria-hidden="true" />
                  <dt className="mt-3 text-base font-semibold text-ink">상인회장 승인</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-ink-2">
                    첫 대외 게시, 예산 한도 초과, 금지 조건 변경, 새 캠페인 유형, 일시 정지한 캠페인의 종료 확정
                  </dd>
                </div>
                <div className="rounded-2xl bg-sunken p-5">
                  <PauseCircle className="size-5 text-accent" aria-hidden="true" />
                  <dt className="mt-3 text-base font-semibold text-ink">스스로 멈춤</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-ink-2">
                    혜택비보다 순증 매출 추정이 적은 캠페인은 2주 안에 일시 정지하고 회장에게 보고
                  </dd>
                </div>
              </dl>
            )}
          </div>
        </section>
      </main>

      <DataSourcesFooter />
    </div>
  );
}
