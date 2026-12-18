import { NextResponse } from "next/server";
import { runGenerateSettlement } from "@/lib/agent";
import { getState, saveState } from "@/lib/store";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST() {
  try {
    const state = await getState();
    const { state: settled, modelUsed } = await runGenerateSettlement(state);
    const saved = await saveState(settled);
    return NextResponse.json({ ok: true, state: saved, modelUsed });
  } catch (err) {
    console.error("/api/settlement/generate error:", err);
    return NextResponse.json({ ok: false, error: "결산서 생성 오류" }, { status: 500 });
  }
}
