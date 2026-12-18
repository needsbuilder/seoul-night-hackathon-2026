import { NextResponse } from "next/server";
import { runTimeJump21h } from "@/lib/agent";
import { getState, saveState } from "@/lib/store";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST() {
  try {
    const state = await getState();
    const { state: adjusted, modelUsed } = await runTimeJump21h(state);
    const saved = await saveState(adjusted);
    return NextResponse.json({ ok: true, state: saved, modelUsed });
  } catch (err) {
    console.error("/api/stage/timejump error:", err);
    return NextResponse.json({ ok: false, error: "21시 타임점프 실행 오류" }, { status: 500 });
  }
}
