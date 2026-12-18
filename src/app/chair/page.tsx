"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, CloudRain, ShieldAlert, ShieldCheck, Sparkles, Sun } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { DataSourcesFooter } from "@/components/DataSourcesFooter";
import type { AppState } from "@/lib/types";

const AUTHORITY_LABEL = {
  auto: { text: "AI 단독 결정", cls: "bg-zinc-100 text-zinc-700" },
  chair_approval: { text: "상인회장 승인", cls: "bg-amber-100 text-amber-900" },
  auto_stop: { text: "자동 일시정지", cls: "bg-rose-100 text-rose-800" },
};

const STORE_STATUS_LABEL = {
  accepted: { text: "참여 확정", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  negotiating: { text: "협상 중", cls: "bg-sky-50 text-sky-700 border-sky-200" },
  standby: { text: "대기 후보", cls: "bg-zinc-100 text-zinc-600 border-zinc-200" },
  full: { text: "만석 제외", cls: "bg-rose-50 text-rose-700 border-rose-200" },
  rejected: { text: "거절 제외", cls: "bg-zinc-100 text-zinc-500 border-zinc-200 line-through" },
};

export default function ChairPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [goal, setGoal] = useState("오늘 밤 2차 손님 늘리기");
  const [budget, setBudget] = useState(500000);
  const [prohibitions, setProhibitions] = useState("주류 단독 할인 금지, 사전 동의 없는 강제 배정 금지");
  const [weatherMode, setWeatherMode] = useState<"clear" | "rain">("clear");
  const [submitting, setSubmitting] = useState(false);
  const [approving, setApproving] = useState(false);
  const [lastModel, setLastModel] = useState<string | null>(null);

  async function fetchState() {
    const res = await fetch("/api/state", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as AppState;
      setState(data);
    }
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
        body: JSON.stringify({ goal, budgetLimitWon: budget, prohibitions, weatherMode }),
      });
      const data = await res.json();
      if (data.state) setState(data.state);
      if (data.modelUsed) setLastModel(data.modelUsed);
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
  const spentPct = campaign
    ? Math.min(100, Math.round((campaign.budgetSpentWon / Math.max(1, campaign.budgetLimitWon)) * 100))
    : 0;

  return (
    <div className="min-h-screen bg-[#f6f7f9] text-zinc-900">
      <TopNav onReset={fetchState} />

      <main className="mx-auto max-w-[1280px] px-4 py-7 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-amber-700">상인회장 · 사무국 대시보드</p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
              목표와 예산 한도만 맡기고, 승인할 일만 확인합니다
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/stage"
              className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-bold text-zinc-800 hover:bg-zinc-50"
            >
              시연 큰 화면 보기
            </Link>
            <Link
              href="/settlement"
              className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800"
            >
              아침 결산서 생성
            </Link>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Left: Goal & Limit Input + Authority Matrix */}
          <div className="space-y-6 lg:col-span-5">
            <form onSubmit={handleCreatePlan} className="rounded-3xl border border-zinc-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-zinc-900">1. 오늘 밤 목표 · 예산 지시</h2>
                {lastModel && (
                  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600">
                    {lastModel}
                  </span>
                )}
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600">오늘 밤 목표</label>
                  <input
                    type="text"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm font-medium text-zinc-900 focus:border-amber-500 focus:outline-none"
                    placeholder="예: 오늘 밤 2차 손님 늘리기"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600">
                    예산 한도 (상인회 지원 예산)
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    {[300000, 500000, 1000000].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setBudget(v)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-bold tabular-nums ${
                          budget === v
                            ? "border-zinc-900 bg-zinc-900 text-white"
                            : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100"
                        }`}
                      >
                        {(v / 10000).toFixed(0)}만 원
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600">금지 조건</label>
                  <input
                    type="text"
                    value={prohibitions}
                    onChange={(e) => setProhibitions(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600">기상 조건 시뮬레이션</label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setWeatherMode("clear")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold ${
                        weatherMode === "clear"
                          ? "border-amber-500 bg-amber-50 text-amber-900"
                          : "border-zinc-200 bg-white text-zinc-600"
                      }`}
                    >
                      <Sun className="h-3.5 w-3.5" /> 맑음 (실제 성수 기상)
                    </button>
                    <button
                      type="button"
                      onClick={() => setWeatherMode("rain")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold ${
                        weatherMode === "rain"
                          ? "border-amber-500 bg-amber-50 text-amber-900"
                          : "border-zinc-200 bg-white text-zinc-600"
                      }`}
                    >
                      <CloudRain className="h-3.5 w-3.5" /> 비 예보 (실내 집중)
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-zinc-800 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4 text-amber-400" />
                {submitting ? "AI가 서울 열린데이터로 계획 수립 중..." : "AI 에이전트에게 오늘 밤 계획 맡기기"}
              </button>
            </form>

            {/* Authority Table */}
            <div className="rounded-3xl border border-zinc-200 bg-white p-6">
              <h3 className="text-sm font-extrabold text-zinc-900">AI 권한표 (혼자 결정 vs 회장 승인)</h3>
              <dl className="mt-3 divide-y divide-zinc-100 text-xs">
                <div className="py-2.5">
                  <dt className="font-bold text-zinc-800">AI가 혼자 결정</dt>
                  <dd className="mt-1 leading-relaxed text-zinc-600">
                    오늘 열지 말지, 묶을 가게와 동선, 사장님 조건 협상, 대체 섭외, 사장님 동의 범위 안 연장·조기 종료, 결산서 작성
                  </dd>
                </div>
                <div className="py-2.5">
                  <dt className="font-bold text-amber-800">상인회장 승인 필수</dt>
                  <dd className="mt-1 leading-relaxed text-zinc-600">
                    첫 대외 게시, 예산 한도 초과, 금지 조건 변경, 새 캠페인 유형 확정
                  </dd>
                </div>
                <div className="pt-2.5">
                  <dt className="font-bold text-rose-700">스스로 멈춤</dt>
                  <dd className="mt-1 leading-relaxed text-zinc-600">
                    혜택비보다 골목 순증 매출 추정이 적은 캠페인은 자동 일시 정지 후 회장에게 보고
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right: Today's AI Plan + Approval + Store Pool + Decision Log */}
          <div className="space-y-6 lg:col-span-7">
            {/* Active Plan Card */}
            <div className="rounded-3xl bg-[#11151f] p-6 text-white">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-amber-400">
                  2. 오늘의 AI 계획 및 근거 3줄 ({campaign?.areaName || "성수카페거리 · 뚝섬역"})
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    campaign?.requiresChairApproval
                      ? "bg-amber-500 text-zinc-950"
                      : "bg-emerald-500/20 text-emerald-300"
                  }`}
                >
                  {campaign?.requiresChairApproval ? "회장 승인 대기" : "승인 완료 · 집행 중"}
                </span>
              </div>

              <p className="mt-3 text-base font-bold leading-snug text-white">
                {campaign?.planSummary || "계획을 불러오는 중입니다..."}
              </p>

              <ul className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs leading-relaxed text-zinc-300">
                {(campaign?.planReasons || []).map((reason, idx) => (
                  <li key={idx} className="flex gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-bold text-amber-400">
                      {idx + 1}
                    </span>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>

              {/* Budget bar */}
              <div className="mt-5 rounded-2xl bg-white/[0.06] p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">예산 집행 현황 (상인회 지원)</span>
                  <span className="tabular-nums font-bold text-white">
                    {(campaign?.budgetSpentWon ?? 0).toLocaleString()}원 /{" "}
                    {(campaign?.budgetLimitWon ?? 500000).toLocaleString()}원 ({spentPct}%)
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${spentPct}%` }} />
                </div>
              </div>

              {campaign?.requiresChairApproval ? (
                <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-2.5 text-xs text-amber-100">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <div>
                      <div className="font-bold text-amber-300">상인회장 승인이 필요합니다</div>
                      <div className="mt-0.5">{campaign.approvalReason}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleApprove}
                    disabled={approving}
                    className="shrink-0 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-extrabold text-zinc-950 hover:bg-amber-400"
                  >
                    {approving ? "승인 반영 중..." : "첫 게시 승인하기"}
                  </button>
                </div>
              ) : (
                <div className="mt-4 flex items-center gap-2 text-xs text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                  승인 완료됨 · 현재 종료 예정 시각 <strong className="tabular-nums">{campaign?.endTime || "22:00"}</strong>
                </div>
              )}
            </div>

            {/* Participating Stores */}
            <div className="rounded-3xl border border-zinc-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-zinc-900">참여 가게 실시간 협상 현황</h2>
                <Link href="/owner/store-5" className="text-xs font-semibold text-amber-700 hover:underline">
                  사장님 채팅 체험 →
                </Link>
              </div>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200 text-zinc-500">
                      <th className="py-2 pr-3 font-semibold">가게명 (업태)</th>
                      <th className="py-2 pr-3 font-semibold">역할</th>
                      <th className="py-2 pr-3 font-semibold">상태</th>
                      <th className="py-2 font-semibold">조건 · 현황</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {(state?.stores || []).map((s) => {
                      const badge = STORE_STATUS_LABEL[s.status];
                      return (
                        <tr key={s.id} className="hover:bg-zinc-50/80">
                          <td className="py-2.5 pr-3">
                            <Link
                              href={s.role === "secondary" ? `/owner/${s.id}` : `/guest/${s.id}`}
                              className="font-bold text-zinc-900 hover:text-amber-700"
                            >
                              {s.name}
                            </Link>
                            <div className="text-[11px] text-zinc-500">{s.displayCategory}</div>
                          </td>
                          <td className="py-2.5 pr-3 whitespace-nowrap text-zinc-600">
                            {s.role === "primary" ? "1차 거점" : "2차 추천"}
                          </td>
                          <td className="py-2.5 pr-3 whitespace-nowrap">
                            <span className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badge.cls}`}>
                              {badge.text}
                            </span>
                          </td>
                          <td className="py-2.5 text-zinc-600">
                            {s.conditions || (s.role === "secondary" ? `지원 ${s.benefitCost.toLocaleString()}원 · 최대 ${s.maxTables ?? 5}팀` : s.note)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Decision Logs */}
            <div className="rounded-3xl border border-zinc-200 bg-white p-6">
              <h2 className="text-base font-extrabold text-zinc-900">에이전트 판단 기록 (Decision Log)</h2>
              <div className="mt-4 space-y-3">
                {(state?.decisions || []).map((d) => {
                  const auth = AUTHORITY_LABEL[d.authority];
                  return (
                    <article key={d.id} className="rounded-2xl border border-zinc-200 bg-zinc-50/60 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="tabular-nums text-xs font-bold text-zinc-500">{d.simTime}</span>
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${auth.cls}`}>{auth.text}</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {d.toolsUsed.map((t) => (
                            <code key={t} className="rounded bg-white px-1.5 py-0.5 text-[10px] text-zinc-500 ring-1 ring-zinc-200">
                              {t}
                            </code>
                          ))}
                        </div>
                      </div>
                      <h3 className="mt-2 text-sm font-bold text-zinc-900">{d.title}</h3>
                      <p className="mt-1 text-xs text-zinc-600">
                        <strong className="text-zinc-800">상황:</strong> {d.situation}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-700">
                        <strong className="text-zinc-900">판단 이유:</strong> {d.reasoning}
                      </p>
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        {d.actionTaken}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>

      <DataSourcesFooter />
    </div>
  );
}
