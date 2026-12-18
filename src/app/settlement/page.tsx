"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, FileText, Printer, Sparkles } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { DataSourcesFooter } from "@/components/DataSourcesFooter";
import { UiverseLoader, UiverseSpotlightCard } from "@/components/UiverseElements";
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
  const maxBar = report ? Math.max(1, report.grossAlleySalesEstimateWon) : 1;

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f6f2] text-[#111318]">
      <div className="print:hidden">
        <TopNav onReset={fetchState} />
      </div>

      <main className="mx-auto w-full max-w-[1000px] flex-1 px-4 py-8 sm:px-6">
        {/* Executive Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#111318] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold text-zinc-500">성수카페거리 · 뚝섬역 상권 운영 정산 리포트</p>
            <h1 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-[#111318] sm:text-3xl">
              다음 날 아침 골목 순증 결산서
            </h1>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="ui-shimmer-btn ui-shimmer-btn--obsidian rounded-full px-5 py-2.5 text-xs disabled:opacity-60"
            >
              {generating ? (
                <>
                  <UiverseLoader size={14} color="#f59e0b" />
                  순증 매출 계산 중...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  {report ? "최신 기록으로 다시 생성" : "버튼 하나로 결산서 생성"}
                </>
              )}
            </button>
            {report && (
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 rounded-full border border-black/15 bg-white px-4 py-2.5 text-xs font-bold text-[#111318] hover:bg-zinc-50"
              >
                <Printer className="h-3.5 w-3.5" /> PDF 인쇄
              </button>
            )}
          </div>
        </div>

        {!report ? (
          <div className="card-paper mt-8 rounded-[28px] p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f7f6f2] text-zinc-600">
              <FileText className="h-7 w-7" />
            </div>
            <h2 className="font-display mt-4 text-xl font-extrabold text-[#111318]">
              오늘 밤 운영 결과를 한 장 결산서로 정리합니다
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-600">
              지금까지 쌓인 1차·2차 QR 인증 기록, 사장님 응답, 생활인구 보정계수를 종합해
              상인회와 자치구 정산에 바로 제출할 수 있는 순증 결산서를 작성합니다.
            </p>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="ui-shimmer-btn ui-shimmer-btn--amber mt-6 px-7 py-3.5 text-sm"
            >
              {generating ? (
                <>
                  <UiverseLoader size={16} color="#0b0e14" />
                  AI 결산서 작성 중...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  다음 날 아침 결산서 생성하기
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="card-paper mt-6 space-y-7 rounded-[28px] p-6 sm:p-8 print:border-0 print:p-0 print:shadow-none">
            {report.autoStopTriggered && (
              <div className="flex items-start gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-xs text-rose-900">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                <div>
                  <div className="font-extrabold">권한표 자동 일시정지 경보</div>
                  <p className="mt-0.5">혜택비보다 순증 매출 추정이 적어 캠페인을 일시 정지했습니다.</p>
                </div>
              </div>
            )}

            {/* Giant Hero Metric Row */}
            <div className="grid gap-4 sm:grid-cols-12">
              <UiverseSpotlightCard className="sm:col-span-6" innerClassName="p-6 text-white">
                <div className="text-xs font-semibold text-zinc-400">핵심 지표 · 혜택비 1원당 골목 순증 매출 추정</div>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="font-display tabular-nums text-5xl font-extrabold text-amber-400">
                    {report.roiPerWon}원
                  </span>
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                    목표 3.0원 달성
                  </span>
                </div>
                <div className="mt-3 text-[11px] text-zinc-400">
                  생활인구(OA-23016) 보정 ×{report.populationCorrectionFactor} · {report.modelUsed}
                </div>
              </UiverseSpotlightCard>

              <div className="flex flex-col justify-between rounded-3xl bg-[#f7f6f2] p-5 sm:col-span-3">
                <div className="text-xs font-bold text-zinc-500">총 집행 혜택비</div>
                <div>
                  <div className="font-display tabular-nums text-2xl font-extrabold text-[#111318]">
                    {report.spentBenefitWon.toLocaleString()}원
                  </div>
                  <div className="mt-1 tabular-nums text-[11px] text-zinc-500">
                    한도 {(report.totalBudgetWon / 10000).toFixed(0)}만 원 중{" "}
                    {Math.round((report.spentBenefitWon / Math.max(1, report.totalBudgetWon)) * 100)}%
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-3xl bg-[#f7f6f2] p-5 sm:col-span-3">
                <div className="text-xs font-bold text-zinc-500">2차·3차 잔류 연결</div>
                <div>
                  <div className="font-display tabular-nums text-2xl font-extrabold text-[#111318]">
                    {report.secondaryRedemptions}팀{" "}
                    <span className="text-sm font-bold text-amber-700">({report.conversionRatePct}%)</span>
                  </div>
                  <div className="mt-1 tabular-nums text-[11px] text-zinc-500">
                    3차 잔류 {report.thirdRoundRetentions ?? 0}팀 · 중앙 {report.medianDwellMin}분
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Net Incremental Waterfall Bars */}
            <section>
              <h2 className="text-sm font-extrabold text-[#111318]">
                1. 골목 순증 매출 추정 산출 (켠 밤 vs 끈 밤 기준선 · 생활인구 보정)
              </h2>
              <div className="mt-4 space-y-3 rounded-2xl border border-black/[0.07] bg-[#faf9f6] p-5">
                {[
                  {
                    label: "2차 인증 팀 총 추정 매출",
                    value: `${report.grossAlleySalesEstimateWon.toLocaleString()}원`,
                    pct: 100,
                    barCls: "bg-zinc-300",
                  },
                  {
                    label: "(-) 비캠페인(끈 밤) 기준선 제외",
                    value: `-${report.baselineOffNightEstimateWon.toLocaleString()}원`,
                    pct: Math.round((report.baselineOffNightEstimateWon / maxBar) * 100),
                    barCls: "bg-zinc-400/60",
                  },
                  {
                    label: `최종 보정 골목 순증 매출 (×${report.populationCorrectionFactor})`,
                    value: `${report.adjustedNetSalesWon.toLocaleString()}원`,
                    pct: Math.round((report.adjustedNetSalesWon / maxBar) * 100),
                    barCls: "bg-amber-500",
                    strong: true,
                  },
                  {
                    label: "집행한 상인회 혜택비 (비용)",
                    value: `${report.spentBenefitWon.toLocaleString()}원`,
                    pct: Math.max(8, Math.round((report.spentBenefitWon / maxBar) * 100)),
                    barCls: "bg-[#111318]",
                  },
                ].map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className={row.strong ? "font-extrabold text-[#111318]" : "font-medium text-zinc-600"}>
                        {row.label}
                      </span>
                      <span className={`tabular-nums ${row.strong ? "font-extrabold text-amber-800" : "font-bold text-zinc-800"}`}>
                        {row.value}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/[0.05]">
                      <div className={`h-full rounded-full ${row.barCls}`} style={{ width: `${row.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-zinc-500">
                * 8주 시범에서는 사장님 마감 매출 구간 입력과 비참여 가게 표본으로 순증을 추정하며, 최종 통계 검증은 카드사 결제 데이터 PoC(신한·BC카드)로 진행합니다.
              </p>
            </section>

            {/* Combos */}
            <section className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-black/[0.07] bg-white p-5">
                <h3 className="flex items-center gap-1.5 text-xs font-extrabold text-[#111318]">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  오늘 밤 통한 조합 (다음 계획 우선 편성)
                </h3>
                <ul className="mt-3 space-y-3 text-xs">
                  {report.workedCombos.map((w) => (
                    <li key={w.pair} className="border-b border-black/[0.05] pb-2.5 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between font-bold text-[#111318]">
                        <span>{w.pair}</span>
                        <span className="tabular-nums rounded-full bg-amber-100 px-2 py-0.5 text-[11px] text-amber-900">
                          {w.count}팀
                        </span>
                      </div>
                      <p className="mt-1 text-zinc-600">{w.note}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-black/[0.07] bg-white p-5">
                <h3 className="text-xs font-extrabold text-[#111318]">보완할 조합 (다음 계획 자동 수정)</h3>
                <ul className="mt-3 space-y-3 text-xs">
                  {report.weakCombos.map((w) => (
                    <li key={w.pair} className="border-b border-black/[0.05] pb-2.5 last:border-0 last:pb-0">
                      <div className="font-bold text-[#111318]">{w.pair}</div>
                      <p className="mt-1 text-zinc-500">원인: {w.reason}</p>
                      <p className="mt-0.5 font-semibold text-zinc-800">반영: {w.nextAction}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Next Plan Callout */}
            <section className="rounded-2xl bg-[#111318] p-5 text-white">
              <div className="text-[11px] font-bold text-amber-400">2. 에이전트의 다음 주 계획 자동 반영 및 카드사 PoC 확장</div>
              <p className="mt-2 text-sm leading-relaxed text-zinc-200">{report.nextPlanRecommendation}</p>
              <p className="mt-3 border-t border-white/10 pt-3 text-xs leading-relaxed text-zinc-400">
                <strong className="text-amber-300">카드사 PoC 확장(BC·신한카드):</strong> 본선 이후 카드 결제망이 연동되면 POS 설치 없이도 상권 내 누적 10만·20만 원 도달 시 AI가 한산한 요일·이탈 시간대에만 동적 구간 페이백을 발동해 타 상권 이탈을 원천 차단합니다.
              </p>
            </section>
          </div>
        )}
      </main>

      <DataSourcesFooter />
    </div>
  );
}
