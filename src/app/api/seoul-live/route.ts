import { NextResponse } from "next/server";
import { getSeoulLiveData } from "@/lib/seoul-data";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("mode") === "replay" ? "replay" : "live";
  const indexParam = searchParams.get("index");
  const replayIndex = indexParam !== null ? Number(indexParam) : undefined;
  const forceRefresh = searchParams.get("refresh") === "1";

  const payload = await getSeoulLiveData({ mode, replayIndex, forceRefresh });
  return NextResponse.json(payload);
}
