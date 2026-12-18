import { accepted, log, span, type EventData, type Space } from "./market";
import { typeOf } from "./finder";

/**
 * 시연용 답변. 새 행사에서 처음 제안을 보내면 업종이 다른 두 곳이 조건 그대로 받아들인다.
 * 나머지 매장은 답변 대기로 남아 사장님 화면에서 직접 협상해 볼 수 있다.
 */
export function sampleReplies(space: Space, e: EventData) {
  const sent = e.deals.filter((d) => d.status === "invited");
  if (accepted(e).length || e.uses.length || sent.length < 3) return;
  const type = (id: string) => typeOf(space.shops.find((s) => s.id === id)!);
  const [first] = sent;
  const second =
    sent.find((d) => type(d.id) !== type(first.id)) ?? sent[1];
  for (const d of [second, first]) {
    d.status = "accepted";
    d.messages.push(
      { by: "shop", text: `좋아요. ${d.count}명까지 받을게요.` },
      {
        by: "ai",
        text: `감사합니다. ${span(d.from, d.until)}, 최대 ${d.count}명으로 제휴를 확정했어요.`,
      },
    );
    log(
      e,
      `${space.shops.find((s) => s.id === d.id)!.name} 제휴 확정 · ${d.count}명`,
    );
  }
}
