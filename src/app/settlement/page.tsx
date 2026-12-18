"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, FileText, Printer, Sparkles } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { DataSourcesFooter } from "@/components/DataSourcesFooter";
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

  return (
    <div className="min-h-screen bg-[#f6f7f9] text-zinc-900">
      <div className="print:hidden">
        <TopNav onReset={fetchState} />
      </div>

      <main className="mx-auto max-w-[960px] px-4 py-8 sm:px-6">
        {/* Action Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-zinc-900 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-zinc-500">
              성수카페거리 · 뚝섬역 상권 운영 정산 증빙 (골목 매니저 AI)
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
              다음 날 아침 골목 순증 결산서
            </h1>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="flex items-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 text-xs font-bold text-white hover:bg-zinc-800 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4 text-amber-400" />
              {generating ? "결산서 생성 중..." : report ? "최신 데이터로 결산서 다시 생성" : "버튼 하나로 다음 날 결산서 생성"}
            </button>
            {report && (
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-xs font-bold text-zinc-800 hover:bg-zinc-50"
              >
                <Printer className="h-4 w-4" /> PDF 인쇄
              </button>
            )}
          </div>
        </div>

        {!report ? (
          <div className="mt-8 rounded-3xl border border-zinc-200 bg-white p-10 text-center">
            <FileText className="mx-auto h-10 w-10 text-zinc-400" />
            <h2 className="mt-3 text-lg font-extrabold text-zinc-900">아직 결산서가 생성되지 않았습니다</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600">
              지금까지 쌓인 1차·2차 QR 인증 기록, 사장님 협상·마감 입력, 생활인구 보정계수를 종합해
              상인회와 자치구에 제출할 수 있는 순증 결산서를 즉시 작성합니다.
            </p>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-extrabold text-zinc-950 hover:bg-amber-400"
            >
              <Sparkles className="h-4 w-4" />
              {generating ? "결산서 계산 중..." : "다음 날 아침 결산서 생성하기"}
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-6 rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 print:border-0 print:p-0">
            {/* Auto-stop Warning if ROI < 1 */}
            {report.autoStopTriggered && (
              <div className="flex items-start gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-xs text-rose-900">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                <div>
                  <div className="font-extrabold">권한표 자동 정지 경보</div>
                  <p className="mt-0.5">
                    혜택비보다 골목 순증 매출 추정이 적어 캠페인을 일시 정지하고 상인회장 확인을 요청했습니다.
                  </p>
                </div>
              </div>
            )}

            {/* Hero Metric Strip */}
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="rounded-2xl bg-zinc-950 p-5 text-white sm:col-span-2">
                <div className="text-xs font-medium text-zinc-400">핵심 지표 · 혜택비 1원당 골목 순증 매출 추정</div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="tabular-nums text-4xl font-extrabold text-amber-400">{report.roiPerWon}원</span>
                  <span className="text-xs font-semibold text-emerald-400">목표(3.0원) 대비 달성</span>
                </div>
                <div className="mt-2 text-[11px] text-zinc-400">
                  생활인구(OA-23016) 보정계수 ×{report.populationCorrectionFactor} 반영 · 엔진 {report.modelUsed}
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
                <div className="text-xs font-semibold text-zinc-500">총 집행 혜택비</div>
                <div className="mt-2 tabular-nums text-2xl font-extrabold text-zinc-950">
                  {report.spentBenefitWon.toLocaleString()}원
                </div>
                <div className="mt-1 tabular-nums text-[11px] text-zinc-500">
                  한도 {report.totalBudgetWon.toLocaleString()}원 중{" "}
                  {Math.round((report.spentBenefitWon / Math.max(1, report.totalBudgetWon)) * 100)}%
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
                <div className="text-xs font-semibold text-zinc-500">2차 연결 · 체류시간</div>
                <div className="mt-2 tabular-nums text-2xl font-extrabold text-zinc-950">
                  {report.secondaryRedemptions}팀
                  <span className="ml-1.5 text-sm font-bold text-amber-700">({report.conversionRatePct}%)</span>
                </div>
                <div className="mt-1 tabular-nums text-[11px] text-zinc-500">
                  1차→2차 인증 간격 중앙값 {report.medianDwellMin}분
                </div>
              </div>
            </div>

            {/* Transparent Net Incremental Calculation Table */}
            <section>
              <h2 className="border-b border-zinc-900 pb-2 text-sm font-extrabold text-zinc-950">
                1. 골목 순증 매출 추정 산출 내역 (켠 밤 vs 끈 밤 비교 + 유동인구 보정)
              </h2>
              <table className="mt-2 w-full text-sm">
                <tbody className="divide-y divide-zinc-200">
                  <tr>
                    <td className="py-2.5 text-zinc-600">2차 QR 인증 완료 팀 총 추정 매출 (업태 평균 객단가 기준)</td>
                    <td className="py-2.5 text-right tabular-nums font-bold text-zinc-900">
                      {report.grossAlleySalesEstimateWon.toLocaleString()}원
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 text-zinc-600">(-) 비캠페인(끈 밤) 동일 요일·동일 가게 기준선 추정</td>
                    <td className="py-2.5 text-right tabular-nums font-medium text-zinc-600">
                      -{report.baselineOffNightEstimateWon.toLocaleString()}원
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 text-zinc-600">보정 전 골목 순증 매출 추정</td>
                    <td className="py-2.5 text-right tabular-nums font-semibold text-zinc-800">
                      {report.rawNetIncrementalSalesWon.toLocaleString()}원
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 text-zinc-600">
                      (×) 행정동별 생활인구(OA-23016) 동일 요일 유동인구 보정계수
                    </td>
                    <td className="py-2.5 text-right tabular-nums font-semibold text-zinc-800">
                      × {report.populationCorrectionFactor}
                    </td>
                  </tr>
                  <tr className="bg-zinc-50">
                    <td className="py-3 font-extrabold text-zinc-950">최종 보정 골목 순증 매출 추정</td>
                    <td className="py-3 text-right tabular-nums text-base font-extrabold text-zinc-950">
                      {report.adjustedNetSalesWon.toLocaleString()}원
                    </td>
                  </tr>
                </tbody>
              </table>
              <p className="mt-2 text-xs text-zinc-500">
                * 시범 운영에서는 사장님 마감 매출 구간 입력과 비참여 가게 표본으로 순증을 추정하며, 통계적 최종 검증은 카드사 결제 데이터 PoC(신한·BC카드)에서 수행합니다.
              </p>
            </section>

            {/* Worked vs Weak Combos */}
            <section className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-zinc-200 p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-extrabold text-zinc-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  오늘 밤 통한 조합 (다음 계획 가중치 상향)
                </h3>
                <ul className="mt-3 space-y-2.5 text-xs">
                  {report.workedCombos.map((w) => (
                    <li key={w.pair} className="border-b border-zinc-100 pb-2 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between font-bold text-zinc-900">
                        <span>{w.pair}</span>
                        <span className="tabular-nums text-amber-700">{w.count}팀</span>
                      </div>
                      <p className="mt-0.5 text-zinc-600">{w.note}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-zinc-200 p-4">
                <h3 className="text-xs font-extrabold text-zinc-900">보완이 필요한 조합 (다음 계획 자동 수정)</h3>
                <ul className="mt-3 space-y-2.5 text-xs">
                  {report.weakCombos.map((w) => (
                    <li key={w.pair} className="border-b border-zinc-100 pb-2 last:border-0 last:pb-0">
                      <div className="font-bold text-zinc-900">{w.pair}</div>
                      <p className="mt-0.5 text-zinc-600">원인: {w.reason}</p>
                      <p className="mt-0.5 font-semibold text-zinc-800">반영: {w.nextAction}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Next Plan Recommendation */}
            <section className="rounded-2xl border border-zinc-900 bg-zinc-50 p-5">
              <h3 className="text-xs font-extrabold text-zinc-950">2. 에이전트의 다음 주 계획 자동 반영 제안</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-800">{report.nextPlanRecommendation}</p>
            </section>
          </div>
        )}
      </main>

      <DataSourcesFooter />
    </div>
  );
}
