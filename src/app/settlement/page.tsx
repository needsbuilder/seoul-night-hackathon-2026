"use client";

import { useEffect, useState } from "react";
import { Loader2, Printer, Sparkles } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { DataSourcesFooter } from "@/components/DataSourcesFooter";
import { btn } from "@/lib/ui";
import { cn } from "@/lib/cn";
import type { AppState } from "@/lib/types";

export default function SettlementPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [generating, setGenerating] = useState(false);

  async function fetchState() {
    const res = await fetch("/api/state", { cache: "no-store" });
    if (res.ok) setState(await res.json());
  }

  useEffect(() => {
    fetchState();
  }, []);

  async function handleGenerate() {
    if (generating) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/settlement/generate", { method: "POST" });
      const data = await res.json();
      if (data.state) setState(data.state);
    } finally {
      setGenerating(false);
    }
  }

  const report = state?.settlement;
  const max = report ? Math.max(1, report.grossAlleySalesEstimateWon) : 1;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <div className="print:hidden">
        <TopNav onReset={fetchState} />
      </div>

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
              <Sparkles className="size-3.5" aria-hidden="true" />
              성수카페거리 · 뚝섬역 상권 운영 정산
            </span>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">다음 날 아침 결산서</h1>
          </div>
          <div className="flex gap-2.5 print:hidden">
            <button type="button" onClick={handleGenerate} disabled={generating} className={btn.primary}>
              {generating && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              {report ? "최신 기록으로 다시 만들기" : "결산서 만들기"}
            </button>
            {report && (
              <button type="button" onClick={() => window.print()} className={btn.secondary}>
                <Printer className="size-4" aria-hidden="true" />
                PDF 인쇄
              </button>
            )}
          </div>
        </div>

        {!report ? (
          <div className="mt-10 rounded-3xl bg-sunken p-10 text-center sm:p-16">
            <div className="mx-auto max-w-md rounded-2xl border border-line bg-white p-8 shadow-[0_12px_32px_rgba(17,24,39,0.06)]">
              <h2 className="text-xl font-semibold text-ink">오늘 밤 운영 결과를 한 장으로 정리합니다</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-2">
                1차·2차·3차 QR 인증 기록, 사장님 응답, 생활인구 보정을 합쳐 상인회와 자치구 정산에 낼 수 있는 결산서를
                만듭니다.
              </p>
              <button type="button" onClick={handleGenerate} disabled={generating} className={`mt-6 ${btn.primary}`}>
                {generating && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                {generating ? "계산하는 중" : "다음 날 결산서 만들기"}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            {report.autoStopTriggered && (
              <p className="rounded-2xl border border-bad/40 bg-bad-soft p-4 text-sm font-medium text-bad">
                혜택비보다 순증 매출 추정이 적어 권한표에 따라 캠페인을 일시 정지하고 회장님께 보고했습니다.
              </p>
            )}

            <section className="grid gap-5 sm:grid-cols-12">
              <div className="flex flex-col justify-between rounded-3xl bg-ink p-7 text-white sm:col-span-6">
                <span className="inline-flex w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-[#d9d7ff]">
                  혜택비 1원당 골목 순증 매출 추정
                </span>
                <div className="mt-6">
                  <p className="text-6xl font-semibold tracking-tight tabular-nums text-white">
                    {report.roiPerWon}
                    <span className="ml-1.5 text-2xl font-medium text-[#fe81e4]">원</span>
                  </p>
                  <p className="mt-3 text-sm text-white/75">
                    목표 3.0원 {report.roiPerWon >= 3 ? "달성" : "미달"} · 생활인구 보정 ×{report.populationCorrectionFactor}
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-3 rounded-3xl bg-sunken p-3 sm:col-span-6">
                <div className="rounded-2xl bg-white p-4 shadow-xs">
                  <dt className="text-xs text-ink-3">집행 혜택비</dt>
                  <dd className="mt-1.5 text-xl font-semibold tabular-nums text-ink">{report.spentBenefitWon.toLocaleString()}원</dd>
                  <dd className="mt-0.5 text-xs tabular-nums text-ink-3">한도 {(report.totalBudgetWon / 10000).toFixed(0)}만 원</dd>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-xs">
                  <dt className="text-xs text-ink-3">2차 이상 연결</dt>
                  <dd className="mt-1.5 text-xl font-semibold tabular-nums text-accent">{report.secondaryRedemptions}팀</dd>
                  <dd className="mt-0.5 text-xs tabular-nums text-ink-3">전환율 {report.conversionRatePct}%</dd>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-xs">
                  <dt className="text-xs text-ink-3">3차까지 잔류</dt>
                  <dd className="mt-1.5 text-xl font-semibold tabular-nums text-ok">{report.thirdRoundRetentions ?? 0}팀</dd>
                  <dd className="mt-0.5 text-xs text-ink-3">타 상권 이탈 방지</dd>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-xs">
                  <dt className="text-xs text-ink-3">인증 사이 시간</dt>
                  <dd className="mt-1.5 text-xl font-semibold tabular-nums text-ink">{report.medianDwellMin}분</dd>
                  <dd className="mt-0.5 text-xs text-ink-3">중앙값</dd>
                </div>
              </dl>
            </section>

            <section className="rounded-3xl border border-line bg-white p-6 shadow-[0_8px_24px_rgba(17,24,39,0.05)] sm:p-7">
              <h2 className="text-lg font-semibold text-ink">순증 매출 계산</h2>
              <p className="mt-1 text-sm text-ink-3">켠 밤과 끈 밤을 같은 요일, 같은 가게끼리 비교하고 생활인구로 보정합니다.</p>
              <div className="mt-6 space-y-4">
                {[
                  { label: "2차 이상 인증 팀의 추정 매출", value: report.grossAlleySalesEstimateWon, bar: "bg-accent" },
                  { label: "캠페인 없는 밤 기준선 (제외)", value: -report.baselineOffNightEstimateWon, bar: "bg-line-strong" },
                  { label: "보정 후 골목 순증 매출", value: report.adjustedNetSalesWon, bar: "bg-ok", strong: true },
                  { label: "집행한 혜택비", value: report.spentBenefitWon, bar: "bg-warn" },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className={row.strong ? "font-semibold text-ink" : "text-ink-2"}>{row.label}</span>
                      <span className={cn("tabular-nums", row.strong ? "font-semibold text-ink" : "text-ink-2")}>
                        {row.value.toLocaleString()}원
                      </span>
                    </div>
                    <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-sunken">
                      <div
                        className={cn("h-full rounded-full", row.bar)}
                        style={{ width: `${Math.max(4, Math.round((Math.abs(row.value) / max) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-5 rounded-xl bg-sunken px-4 py-3 text-xs leading-relaxed text-ink-2">
                시범 운영에서는 사장님이 입력한 마감 매출 구간과 비참여 가게 표본으로 순증을 추정하고, 통계 검증은 카드사 결제
                데이터 PoC에서 합니다.
              </p>
            </section>

            <section className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-3xl bg-sunken p-6">
                <span className="inline-flex rounded-full bg-ok px-3 py-1 text-xs font-medium text-white">통한 조합</span>
                <ul className="mt-4 space-y-3">
                  {report.workedCombos.map((w) => (
                    <li key={w.pair} className="rounded-2xl bg-white p-4 shadow-xs">
                      <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="font-semibold text-ink">{w.pair}</span>
                        <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold tabular-nums text-accent">
                          {w.count}팀
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-ink-2">{w.note}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl bg-sunken p-6">
                <span className="inline-flex rounded-full bg-warn px-3 py-1 text-xs font-medium text-white">고칠 조합</span>
                <ul className="mt-4 space-y-3">
                  {report.weakCombos.map((w) => (
                    <li key={w.pair} className="rounded-2xl bg-white p-4 shadow-xs">
                      <p className="text-sm font-semibold text-ink">{w.pair}</p>
                      <p className="mt-1 text-sm text-ink-2">{w.reason}</p>
                      <p className="mt-1.5 text-xs font-medium text-accent">다음 계획: {w.nextAction}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="rounded-3xl border border-line bg-white p-6 shadow-[0_8px_24px_rgba(17,24,39,0.05)] sm:p-7">
              <h3 className="text-base font-semibold text-ink">다음 주 계획에 반영할 내용</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{report.nextPlanRecommendation}</p>
              <h3 className="mt-6 text-base font-semibold text-ink">카드사 PoC로 확장할 때</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                카드 결제망과 연동되면 가게마다 POS를 붙이지 않아도 상권 안 누적 결제액을 알 수 있습니다. 그때는 10만 원,
                20만 원 같은 구간 페이백을 한산한 요일과 이탈이 많은 시간대에만 AI가 켜서, 손님이 다른 상권으로 옮겨 가지 않게
                붙잡습니다.
              </p>
              <p className="mt-5 text-xs text-ink-3">판단 엔진 {report.modelUsed}</p>
            </section>
          </div>
        )}
      </main>

      <DataSourcesFooter />
    </div>
  );
}
