import { NextResponse } from "next/server";
import { getState, saveState } from "@/lib/store";

export const dynamic = "force-dynamic";

function nowHHMM(): string {
  const kst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return `${String(kst.getUTCHours()).padStart(2, "0")}:${String(kst.getUTCMinutes()).padStart(2, "0")}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const state = await getState();
    const timeStr = nowHHMM();

    if (body.action === "checkin_1st") {
      const fromStore = state.stores.find((s) => s.id === body.fromStoreId) || state.stores[0];
      const nextNum = state.trips.length + 1;
      const trip = {
        id: `trip-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        guestCode: `팀 #${String(nextNum).padStart(2, "0")}`,
        fromStoreId: fromStore.id,
        fromStoreName: fromStore.name,
        stage: "checked_in_1st" as const,
        benefitCostWon: 0,
        estimatedSpendWon: 0,
        checkedInAt: timeStr,
      };
      const saved = await saveState({
        ...state,
        trips: [trip, ...state.trips],
      });
      return NextResponse.json({ ok: true, trip, state: saved });
    }

    if (body.action === "redeem_2nd") {
      const fromStore = state.stores.find((s) => s.id === body.fromStoreId) || state.stores[0];
      const toStore = state.stores.find((s) => s.id === body.toStoreId);
      if (!toStore) {
        return NextResponse.json({ ok: false, error: "2차 가게를 찾을 수 없습니다." }, { status: 404 });
      }

      const benefitCost = toStore.benefitCost || 6000;
      if (state.campaign.budgetSpentWon + benefitCost > state.campaign.budgetLimitWon) {
        return NextResponse.json(
          { ok: false, error: "오늘 밤 상인회 지원 예산 한도에 도달해 캠페인이 자동 종료되었습니다." },
          { status: 400 }
        );
      }

      const nextStores = state.stores.map((s) => {
        if (s.id !== toStore.id) return s;
        const nextUsed = s.usedTables + 1;
        const nextOcc = Math.min(s.capacity, s.occupancy + 1);
        const hitLimit = (s.maxTables !== null && nextUsed >= s.maxTables) || nextOcc >= s.capacity;
        return {
          ...s,
          usedTables: nextUsed,
          occupancy: nextOcc,
          status: hitLimit ? ("full" as const) : s.status,
        };
      });

      const updatedToStore = nextStores.find((s) => s.id === toStore.id)!;
      const existingTripIdx = body.tripId ? state.trips.findIndex((t) => t.id === body.tripId) : -1;
      const dwellMinutes = 24 + Math.floor(Math.random() * 19); // 24~42 min realistic transit+stay proxy

      const nextTrips = [...state.trips];
      let completedTrip;
      if (existingTripIdx >= 0) {
        completedTrip = {
          ...nextTrips[existingTripIdx],
          toStoreId: toStore.id,
          toStoreName: toStore.name,
          stage: "redeemed_2nd" as const,
          benefitText: toStore.defaultBenefit,
          benefitCostWon: benefitCost,
          estimatedSpendWon: toStore.avgTicket,
          redeemedAt: timeStr,
          dwellMinutes,
        };
        nextTrips[existingTripIdx] = completedTrip;
      } else {
        const nextNum = state.trips.length + 1;
        completedTrip = {
          id: `trip-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          guestCode: `팀 #${String(nextNum).padStart(2, "0")}`,
          fromStoreId: fromStore.id,
          fromStoreName: fromStore.name,
          toStoreId: toStore.id,
          toStoreName: toStore.name,
          stage: "redeemed_2nd" as const,
          benefitText: toStore.defaultBenefit,
          benefitCostWon: benefitCost,
          estimatedSpendWon: toStore.avgTicket,
          checkedInAt: state.campaign.simulatedTime,
          redeemedAt: timeStr,
          dwellMinutes,
        };
        nextTrips.unshift(completedTrip);
      }

      const nextDecisions = [...state.decisions];
      if (updatedToStore.status === "full") {
        // Auto-activate standby if available
        const standby = nextStores.find((s) => s.role === "secondary" && s.status === "standby");
        if (standby) {
          standby.status = "accepted";
          standby.conditions = `${toStore.name} 슬롯 마감 자동 대체`;
        }
        nextDecisions.unshift({
          id: `dec-slot-${Date.now()}`,
          timestamp: new Date().toISOString(),
          simTime: timeStr,
          phase: "execute",
          authority: "auto",
          title: `${toStore.name} 약속 슬롯 마감 -> 자동 추천 제외${standby ? ` · ${standby.name} 투입` : ""}`,
          situation: `${toStore.name}이 사장님 허용 테이블(${toStore.maxTables || toStore.capacity}팀)에 도달했습니다.`,
          reasoning: "약속한 수용 한도를 넘겨 손님을 보내지 않도록 즉시 추천에서 내리고 대체 가게를 올립니다.",
          actionTaken: `${toStore.name} 만석 전환${standby ? ` 및 ${standby.name} 활성화` : ""}`,
          toolsUsed: ["adjust_campaign"],
          affectedStoreIds: [toStore.id, ...(standby ? [standby.id] : [])],
        });
      }

      const saved = await saveState({
        ...state,
        campaign: {
          ...state.campaign,
          budgetSpentWon: state.campaign.budgetSpentWon + benefitCost,
        },
        stores: nextStores,
        trips: nextTrips,
        decisions: nextDecisions,
      });

      return NextResponse.json({ ok: true, trip: completedTrip, state: saved });
    }

    if (body.action === "redeem_3rd") {
      const toStore = state.stores.find((s) => s.id === body.toStoreId);
      if (!toStore) {
        return NextResponse.json({ ok: false, error: "3차 가게를 찾을 수 없습니다." }, { status: 404 });
      }
      const bonusCost = 5000;
      if (state.campaign.budgetSpentWon + bonusCost > state.campaign.budgetLimitWon) {
        return NextResponse.json(
          { ok: false, error: "상인회 예산 한도에 도달해 3차 릴레이 보너스가 종료되었습니다." },
          { status: 400 }
        );
      }

      const nextTrips = [...state.trips];
      const idx = body.tripId
        ? nextTrips.findIndex((t) => t.id === body.tripId)
        : nextTrips.findIndex((t) => t.stage === "redeemed_2nd");

      if (idx < 0) {
        return NextResponse.json({ ok: false, error: "먼저 2차 QR 인증을 완료해 주세요." }, { status: 400 });
      }

      const thirdBenefitText = `성수 잔류 3차 릴레이 보너스 · ${toStore.defaultBenefit.split("(")[0].trim()} + 심야 웰컴 혜택`;
      const updatedTrip = {
        ...nextTrips[idx],
        thirdStoreId: toStore.id,
        thirdStoreName: toStore.name,
        stage: "redeemed_3rd" as const,
        thirdBenefitText,
        benefitCostWon: nextTrips[idx].benefitCostWon + bonusCost,
        estimatedSpendWon: nextTrips[idx].estimatedSpendWon + Math.round(toStore.avgTicket * 0.85),
        thirdRedeemedAt: timeStr,
        dwellMinutes: (nextTrips[idx].dwellMinutes || 35) + 38,
      };
      nextTrips[idx] = updatedTrip;

      const nextStores = state.stores.map((s) =>
        s.id === toStore.id
          ? { ...s, usedTables: s.usedTables + 1, occupancy: Math.min(s.capacity, s.occupancy + 1) }
          : s
      );

      const saved = await saveState({
        ...state,
        campaign: {
          ...state.campaign,
          budgetSpentWon: state.campaign.budgetSpentWon + bonusCost,
        },
        stores: nextStores,
        trips: nextTrips,
      });

      return NextResponse.json({ ok: true, trip: updatedTrip, state: saved });
    }

    return NextResponse.json({ ok: false, error: "Invalid action" }, { status: 400 });
  } catch (err) {
    console.error("/api/guest/visit error:", err);
    return NextResponse.json({ ok: false, error: "QR 인증 처리 오류" }, { status: 500 });
  }
}
