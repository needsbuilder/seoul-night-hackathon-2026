import { create, read, update, Conflict } from "@/lib/storage";
export const dynamic = "force-dynamic";
const fail = (msg: string, status = 400) =>
  Response.json({ error: msg }, { status });
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const s = await read(url.searchParams.get("id") || "");
    return Number(url.searchParams.get("v")) === s.version
      ? new Response(null, { status: 204 })
      : Response.json(s);
  } catch {
    return fail("체험 공간을 찾을 수 없어요.", 404);
  }
}
export async function POST(req: Request) {
  try {
    if (!req.headers.get("content-type")?.startsWith("application/json"))
      return fail("요청 형식을 확인해 주세요.");
    const body = await req.text();
    if (body.length > 5000) return fail("내용을 줄여 주세요.");
    const a = JSON.parse(body);
    return Response.json(
      a.action === "start" ? await create() : await update(a),
    );
  } catch (err) {
    if (err instanceof Conflict)
      return fail(
        "다른 화면에서 변경됐어요. 새 기록을 확인하고 다시 시도해 주세요.",
        409,
      );
    return fail(
      err instanceof Error && /[가-힣]/.test(err.message)
        ? err.message
        : "저장하지 못했어요. 연결을 확인해 주세요.",
    );
  }
}
