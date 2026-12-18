import { NextResponse } from "next/server";
import { runPlanCampaign } from "@/lib/agent";
import { getState, saveState } from "@/lib/store";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const state = await getState();

    if (body.action === "approve") {
      const next = {
        ...state,
        campaign: {
          ...state.campaign,
          status: "active" as const,
          requiresChairApproval: false,
          approvalReason: null,
        },
        decisions: [
          {
            id: `dec-approve-${Date.now()}`,
            timestamp: new Date().toISOString(),
            simTime: state.campaign.simulatedTime,
            phase: "plan" as const,
            authority: "chair_approval" as const,
            title: "상인회장 캠페인 게시 승인 완료",
            situation: `목표 "${state.campaign.goal}", 예산 한도 ${state.campaign.budgetLimitWon.toLocaleString()}원`,
            reasoning:
              "권한표상 첫 대외 게시 승인 절차를 완료했습니다. 이제부터 예산 한도 안의 사장님 협상과 동선 조정은 에이전트가 자율 집행합니다.",
            actionTaken: "1차·2차 QR 추천 활성화 및 큰 화면 실시간 관제 연동 완료",
            toolsUsed: ["propose_terms"],
            affectedStoreIds: state.stores.filter((s) => s.status === "accepted").map((s) => s.id),
          },
          ...state.decisions,
        ],
      };
      const saved = await saveState(next);
      return NextResponse.json({ ok: true, state: saved });
    }

    const goal = String(body.goal || "오늘 밤 2차 손님 늘리기").trim();
    const budgetLimitWon = Math.max(50000, Number(body.budgetLimitWon || 500000));
    const prohibitions = String(body.prohibitions || "주류 단독 할인 금지").trim();
    const weatherMode = body.weatherMode === "rain" ? "rain" : "clear";

    const { state: planned, modelUsed } = await runPlanCampaign(state, {
      goal,
      budgetLimitWon,
      prohibitions,
      weatherMode,
    });
    const saved = await saveState(planned);
    return NextResponse.json({ ok: true, state: saved, modelUsed });
  } catch (err) {
    console.error("/api/chair/plan error:", err);
    return NextResponse.json({ ok: false, error: "계획 수립 중 오류가 발생했습니다." }, { status: 500 });
  }
}
