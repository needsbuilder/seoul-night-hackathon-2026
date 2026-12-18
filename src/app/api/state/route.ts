import { NextResponse } from "next/server";
import { getState, resetState } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = await getState();
  return NextResponse.json(state);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (body.action === "reset") {
    const fresh = await resetState();
    return NextResponse.json({ ok: true, state: fresh });
  }
  const state = await getState();
  return NextResponse.json({ ok: true, state });
}
