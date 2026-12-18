"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  CloudRain,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { DataSourcesFooter } from "@/components/DataSourcesFooter";
import { UiverseLoader, UiverseSpotlightCard } from "@/components/UiverseElements";
import type { AppState } from "@/lib/types";

const GOAL_PRESETS = [
  "오늘 밤 2차 손님 늘리기",
  "21시 이후 한산한 고깃집·와인바 채우기",
  "우천 시 실내 2차 골목 체류 늘리기",
];

const AUTHORITY_META = {
  auto: { text: "AI 단독 실행", cls: "bg-zinc-100 text-zinc-700" },
  chair_approval: { text: "상인회장 승인", cls: "bg-amber-100 text-amber-900" },
  auto_stop: { text: "자동 일시정지", cls: "bg-rose-100 text-rose-800" },
};

const STATUS_DOT = {
  accepted: { text: "참여 확정", dot: "bg-emerald-500", cls: "text-emerald-700 bg-emerald-50" },
  negotiating: { text: "협상 중", dot: "bg-sky-500", cls: "text-sky-700 bg-sky-50" },
  standby: { text: "대기 후보", dot: "bg-zinc-400", cls: "text-zinc-600 bg-zinc-100" },
  full: { text: "만석 제외", dot: "bg-rose-500", cls: "text-rose-700 bg-rose-50" },
  rejected: { text: "거절 제외", dot: "bg-zinc-400", cls: "text-zinc-500 bg-zinc-100 line-through" },
};

export default function ChairPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [goal, setGoal] = useState("오늘 밤 2차 손님 늘리기");
  const [budget, setBudget] = useState(500000);
  const [prohibitions, setProhibitions] = useState("주류 단독 할인 금지, 사전 동의 없는 강제 배정 금지");
  const [weatherMode, setWeatherMode] = useState<"clear" | "rain">("clear");
  const [submitting, setSubmitting] = useState(false);
  const [approving, setApproving] = useState(false);
  const [activeTab, setActiveTab] = useState<"stores" | "logs" | "authority">("stores");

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
        body: JSON.stringify({ goal, budgetLimitWon: budget, prohibitions, weatherMode }),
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
  const spentPct = campaign
    ? Math.min(100, Math.round((campaign.budgetSpentWon / Math.max(1, campaign.budgetLimitWon)) * 100))
    : 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f6f2] text-[#111318]">
      <TopNav onReset={fetchState} />

      <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-7 sm:px-6">
        {/* Clean Editorial Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold text-amber-700">상인회장 · 사무국 운영 콘솔</p>
            <h1 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-[#111318] sm:text-3xl">
              목표와 한도만 맡기면, AI가 오늘 밤을 설계합니다
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/stage"
              className="inline-flex items-center gap-1.5 rounded-full border border-black/12 bg-white px-4 py-2 text-xs font-bold text-[#111318] hover:border-black/25"
            >
              큰 화면 관제 <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/settlement"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111318] px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800"
            >
              다음 날 결산서
            </Link>
          </div>
        </div>

        {/* Top 2-Column Main Grid */}
        <section className="mt-6 grid gap-5 lg:grid-cols-12">
          {/* Left: Goal & Budget Input Card (5 cols) */}
          <form onSubmit={handleCreatePlan} className="card-paper flex flex-col justify-between rounded-[26px] p-6 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-zinc-400">STEP 01</span>
                <span className="text-xs font-semibold text-zinc-500">성수카페거리 · 뚝섬역</span>
              </div>
              <h2 className="font-display text-lg font-extrabold text-[#111318]">목표 · 예산 한도 지시</h2>

              {/* 1-Click Presets */}
              <div className="flex flex-wrap gap-1.5">
                {GOAL_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setGoal(preset);
                      if (preset.includes("우천")) setWeatherMode("rain");
                    }}
                    className={`ui-chip px-2.5 py-1 text-[11px] font-semibold ${
                      goal === preset
                        ? "!border-amber-500 !bg-amber-50 text-amber-900"
                        : "text-zinc-600"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-600">오늘 밤 목표</label>
                <input
                  type="text"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-black/12 bg-[#faf9f6] px-4 py-3 text-sm font-semibold text-[#111318] focus:border-amber-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-zinc-600">예산 한도 (상인회 지원)</label>
                  <span className="font-display tabular-nums text-base font-extrabold text-amber-700">
                    {(budget / 10000).toFixed(0)}만 원
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[300000, 500000, 1000000].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setBudget(v)}
                      className={`rounded-xl border py-2 text-xs font-bold tabular-nums transition ${
                        budget === v
                          ? "border-[#111318] bg-[#111318] text-white"
                          : "border-black/10 bg-white text-zinc-700 hover:border-black/25"
                      }`}
                    >
                      {(v / 10000).toFixed(0)}만 원
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-600">금지 조건</label>
                <input
                  type="text"
                  value={prohibitions}
                  onChange={(e) => setProhibitions(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-black/12 bg-[#faf9f6] px-4 py-2.5 text-xs font-medium text-zinc-800 focus:border-amber-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setWeatherMode("clear")}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${
                    weatherMode === "clear"
                      ? "border-amber-500 bg-amber-50 text-amber-900"
                      : "border-black/10 bg-white text-zinc-500"
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" /> 맑음 (실측)
                </button>
                <button
                  type="button"
                  onClick={() => setWeatherMode("rain")}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${
                    weatherMode === "rain"
                      ? "border-amber-500 bg-amber-50 text-amber-900"
                      : "border-black/10 bg-white text-zinc-500"
                  }`}
                >
                  <CloudRain className="h-3.5 w-3.5" /> 비 예보 전환
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="ui-shimmer-btn ui-shimmer-btn--obsidian mt-5 w-full px-4 py-3.5 text-sm disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <UiverseLoader size={16} color="#f59e0b" />
                  AI가 서울 데이터로 계획 작성 중...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  AI 에이전트에게 오늘 밤 계획 맡기기
                </>
              )}
            </button>
          </form>

          {/* Right: Uiverse Rotating Ambient Spotlight AI Plan Anchor (7 cols) */}
          <UiverseSpotlightCard
            className="shadow-xl lg:col-span-7"
            innerClassName="flex flex-col justify-between p-6 text-white sm:p-7"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-amber-400">STEP 02 · 오늘의 AI 계획 및 근거 3줄</span>
                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${
                    campaign?.requiresChairApproval
                      ? "bg-amber-500 text-zinc-950"
                      : "bg-emerald-500/20 text-emerald-300"
                  }`}
                >
                  {campaign?.requiresChairApproval ? "회장 승인 대기" : "승인 완료 · 집행 중"}
                </span>
              </div>

              <p className="font-display mt-4 text-xl font-bold leading-snug text-white sm:text-[22px]">
                {campaign?.planSummary || "계획을 불러오는 중입니다..."}
              </p>

              <div className="mt-5 space-y-2.5">
                {(campaign?.planReasons || []).map((reason, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-2xl border border-white/8 bg-white/[0.04] px-4 py-3 text-xs leading-relaxed text-zinc-200"
                  >
                    <span className="font-display mt-0.5 text-sm font-extrabold text-amber-400">0{idx + 1}</span>
                    <span>{reason}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {/* Budget Progress */}
              <div className="rounded-2xl border border-white/8 bg-white/[0.04] p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">예산 집행률 (종료 예정 {campaign?.endTime || "22:00"})</span>
                  <span className="tabular-nums font-extrabold text-white">
                    {(campaign?.budgetSpentWon ?? 0).toLocaleString()}원
                    <span className="font-normal text-zinc-400">
                      {" "}
                      / {(campaign?.budgetLimitWon ?? 500000).toLocaleString()}원 ({spentPct}%)
                    </span>
                  </span>
                </div>
                <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-500"
                    style={{ width: `${Math.max(4, spentPct)}%` }}
                  />
                </div>
              </div>

              {campaign?.requiresChairApproval ? (
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-400/50 bg-amber-500/15 p-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-2.5 text-xs text-amber-100">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <div>
                      <div className="font-extrabold text-amber-300">첫 대외 게시 승인이 필요합니다</div>
                      <div className="mt-0.5 text-amber-100/80">{campaign.approvalReason}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleApprove}
                    disabled={approving}
                    className="ui-shimmer-btn ui-shimmer-btn--amber shrink-0 px-6 py-3 text-xs"
                  >
                    {approving ? "승인 중..." : "계획 승인하고 시작하기"}
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
                  <span className="flex items-center gap-2 font-semibold">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    회장 승인 완료 · 예산 한도 안의 사장님 협상·동선 조정은 AI가 자율 처리합니다
                  </span>
                </div>
              )}
            </div>
          </UiverseSpotlightCard>
        </section>

        {/* Bottom Tabbed Operations Card (Clean, Zero Scroll Bloat) */}
        <section className="card-paper mt-6 rounded-[26px] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] pb-4">
            <div className="flex items-center gap-1 rounded-full bg-[#f7f6f2] p-1">
              {[
                { id: "stores" as const, label: `참여 가게 현황 (${state?.stores.length ?? 10})` },
                { id: "logs" as const, label: `AI 판단 기록 (${state?.decisions.length ?? 0})` },
                { id: "authority" as const, label: "AI 권한표" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    activeTab === t.id ? "bg-[#111318] text-white" : "text-zinc-600 hover:text-[#111318]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <Link href="/owner/store-5" className="text-xs font-bold text-amber-700 hover:underline">
              사장님 협상 채팅으로 이동 →
            </Link>
          </div>

          {activeTab === "stores" && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(state?.stores || []).map((s) => {
                const st = STATUS_DOT[s.status];
                return (
                  <Link
                    key={s.id}
                    href={s.role === "secondary" ? `/owner/${s.id}` : `/guest/${s.id}`}
                    className="ui-lift-card group flex flex-col justify-between rounded-2xl p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-zinc-400">
                          {s.role === "primary" ? "1차 거점" : `2차 추천 · 도보 ${s.walkMinFromHub}분`}
                        </span>
                        <h3 className="mt-0.5 text-sm font-extrabold text-[#111318] group-hover:text-amber-700">
                          {s.name}
                        </h3>
                        <p className="text-[11px] text-zinc-500">{s.displayCategory}</p>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${st.cls}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                        {st.text}
                      </span>
                    </div>
                    <p className="mt-3 line-clamp-2 border-t border-black/[0.05] pt-2.5 text-[11.5px] text-zinc-600">
                      {s.conditions || (s.role === "secondary" ? s.defaultBenefit : s.note)}
                    </p>
                  </Link>
                );
              })}
            </div>
          )}

          {activeTab === "logs" && (
            <div className="mt-4 space-y-3">
              {(state?.decisions || []).map((d) => {
                const auth = AUTHORITY_META[d.authority];
                return (
                  <article key={d.id} className="rounded-2xl border border-black/[0.07] bg-[#faf9f6] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="tabular-nums text-xs font-extrabold text-zinc-400">{d.simTime}</span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${auth.cls}`}>
                          {auth.text}
                        </span>
                      </div>
                      <span className="text-[11px] text-zinc-400">{d.toolsUsed.join(" · ")}</span>
                    </div>
                    <h3 className="mt-2 text-sm font-extrabold text-[#111318]">{d.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-600">{d.reasoning}</p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-amber-800">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      {d.actionTaken}
                    </p>
                  </article>
                );
              })}
            </div>
          )}

          {activeTab === "authority" && (
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-black/[0.07] bg-[#faf9f6] p-5">
                <div className="text-xs font-extrabold text-zinc-900">AI가 혼자 결정</div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                  오늘 열지 말지, 묶을 가게와 동선, 사장님 조건 협상, 대체 섭외, 사장님 동의 범위 안의 연장·조기 종료, 결산서 작성
                </p>
              </div>
              <div className="rounded-2xl border border-amber-300 bg-amber-50/60 p-5">
                <div className="text-xs font-extrabold text-amber-900">상인회장 승인 필수</div>
                <p className="mt-2 text-xs leading-relaxed text-amber-950/80">
                  첫 대외 게시, 예산 한도 초과, 금지 조건 변경, 새 캠페인 유형, 일시 정지한 캠페인의 종료 확정
                </p>
              </div>
              <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-5">
                <div className="text-xs font-extrabold text-rose-800">스스로 멈춤 (안전장치)</div>
                <p className="mt-2 text-xs leading-relaxed text-rose-950/80">
                  혜택비보다 골목 순증 매출 추정이 적은 캠페인은 2주 안에 자동 일시 정지하고 상인회장에게 즉시 보고
                </p>
              </div>
            </div>
          )}
        </section>
      </main>

      <DataSourcesFooter />
    </div>
  );
}
