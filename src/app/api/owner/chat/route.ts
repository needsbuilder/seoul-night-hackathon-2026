import { NextResponse } from "next/server";
import { runOwnerNegotiation } from "@/lib/agent";
import { getState, saveState } from "@/lib/store";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const storeId = String(body.storeId || "store-5");
    const state = await getState();

    if (body.action === "closing_sales") {
      const band = String(body.band || "+10~20% 증가");
      const nextStores = state.stores.map((s) =>
        s.id === storeId ? { ...s, closingSalesBand: band } : s
      );
      const saved = await saveState({ ...state, stores: nextStores });
      return NextResponse.json({ ok: true, state: saved });
    }

    const message = String(body.message || "").trim();
    if (!message) {
      return NextResponse.json({ ok: false, error: "메시지를 입력해 주세요." }, { status: 400 });
    }

    const result = await runOwnerNegotiation(state, storeId, message);
    const saved = await saveState(result.state);
    return NextResponse.json({
      ok: true,
      state: saved,
      replyText: result.replyText,
      modelUsed: result.modelUsed,
      toolsCalled: result.toolsCalled,
    });
  } catch (err) {
    console.error("/api/owner/chat error:", err);
    return NextResponse.json({ ok: false, error: "협상 처리 중 오류가 발생했습니다." }, { status: 500 });
  }
}
