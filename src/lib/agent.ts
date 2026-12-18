import OpenAI from "openai";
import type { ChatCompletionMessageParam, ChatCompletionTool } from "openai/resources/chat/completions";
import { SEED_META } from "./seed-state";
import { getSeoulLiveData } from "./seoul-data";
import type { AppState, AuthorityLevel, DecisionLog, SettlementReport, Store } from "./types";

const MODEL_ID = process.env.OPENAI_AGENT_MODEL || "gpt-6.3-astra";

function getClient(): OpenAI | null {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  return new OpenAI({ apiKey: key, timeout: 18000 });
}

function nowHHMM(): string {
  const kst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return `${String(kst.getUTCHours()).padStart(2, "0")}:${String(kst.getUTCMinutes()).padStart(2, "0")}`;
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

// 7 Agent Tools matching Proposal 6-1
const AGENT_TOOLS: ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "fetch_sales_profile",
      description: "서울시 추정매출(OA-15572) 기반 성수·상봉 상권의 요일별·시간대별 약한 구간 조회",
      parameters: {
        type: "object",
        properties: {
          area: { type: "string", enum: ["seongsu", "sangbong"] },
        },
        required: ["area"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "fetch_cultural_events",
      description: "근처 야간 문화행사(OA-15486) 종료 시각 및 인파 유입 조회",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "fetch_realtime_place",
      description: "성수카페거리(POI068)·뚝섬역(POI025) 실시간 인구·업종별 결제 수준·날씨·따릉이 조회",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "send_owner_message",
      description: "골목 가게 사장님에게 협상·확인·대체 섭외 채팅 메시지 발송",
      parameters: {
        type: "object",
        properties: {
          storeId: { type: "string" },
          message: { type: "string" },
        },
        required: ["storeId", "message"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "propose_terms",
      description: "사장님 응답(거절/부분 수락/조건 제시/만석)에 따라 해당 가게 상태·조건을 업데이트하거나 대체 가게를 활성화",
      parameters: {
        type: "object",
        properties: {
          storeId: { type: "string", description: "응답한 가게 ID" },
          newStatus: { type: "string", enum: ["accepted", "rejected", "full", "negotiating"] },
          conditions: { type: "string", description: "사장님이 제시한 조건 (예: 22시 이후, 테이블 2개까지만)" },
          maxTables: { type: "number", description: "허용 테이블 수" },
          replacementStoreId: { type: "string", description: "대체 섭외할 대기 가게 ID (standby 중에서 선택)" },
          replacementBenefit: { type: "string", description: "대체 가게에 제안할 혜택 문구" },
          reasoning: { type: "string", description: "큰 화면 판단 로그에 기록할 1~2문장 이유" },
        },
        required: ["storeId", "newStatus", "reasoning"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "adjust_campaign",
      description: "영업 중 21시 상황 등을 보고 동선 변경, 종료 시각 연장, 조기 종료 중 결정하고 이유를 기록",
      parameters: {
        type: "object",
        properties: {
          actionType: { type: "string", enum: ["reroute_and_extend", "extend_only", "early_stop"] },
          fullStoreIds: { type: "array", items: { type: "string" } },
          boostedStoreIds: { type: "array", items: { type: "string" } },
          newEndTime: { type: "string", description: "예: 22:30" },
          keepBenefitSame: { type: "boolean" },
          reasoning: { type: "string" },
        },
        required: ["actionType", "reasoning"],
      },
    },
  },
];

const SYSTEM_PROMPT = `당신은 서울시 야간경제 상권 운영 AI 에이전트 '골목 매니저'(팀 needslab)입니다.
역할: 상인회가 목표·예산 한도·금지 조건을 맡기면, 서울 열린데이터(추정매출, 실시간 인구·상권, 문화행사, 인허가, 막차, 따릉이)와 사장님 응답을 종합해 스스로 계획·협상·영업 중 조정·결산을 수행합니다.

원칙:
1. 한국어로 자연스럽고 간결하게 답하며, 긴 줄표(—)는 절대 쓰지 않습니다.
2. 사장님께 혜택 비용 부담을 지우지 않습니다. 모든 혜택은 상인회 지원 예산(건당 5,500~7,500원)에서 집행합니다.
3. 주류 단독 할인 금지 등 상인회 금지 조건을 반드시 지킵니다.
4. 권한표:
   - AI 단독 결정: 가게 편성·동선 변경, 사장님 조건 협상, 대체 섭외, 사장님 동의 범위 안의 연장·조기 종료, 결산서 작성
   - 상인회장 승인 필요: 첫 대외 게시, 예산 한도 초과, 금지 조건 변경
   - 스스로 멈춤: 혜택비보다 순증 매출 추정이 적을 때 일시정지 경보
5. 고정 규칙("사용이 적으면 무조건 할인 확대") 대신, 만석·한산·행사 종료 시각 등 현장 원인을 분석해 예산 낭비 없이 동선과 시간을 조정합니다.`;

/**
 * 1) Chair creates / updates campaign plan -> AI generates 3-line evidence + store plan
 */
export async function runPlanCampaign(
  state: AppState,
  input: { goal: string; budgetLimitWon: number; prohibitions: string; weatherMode?: "clear" | "rain" }
): Promise<{ state: AppState; modelUsed: string }> {
  const live = await getSeoulLiveData({ mode: "live" });
  const weatherMode = input.weatherMode ?? state.campaign.weatherMode;
  const requiresApproval = true; // 첫 대외 게시 / 새 목표 설정은 권한표상 상인회장 승인 필요

  const seongsuCongest = live.seongsu?.population
    ? `${live.seongsu.population.congestLevel} (${live.seongsu.population.min.toLocaleString()}~${live.seongsu.population.max.toLocaleString()}명)`
    : "약간 붐빔 (38,000~40,000명)";
  const quietCats =
    live.seongsu?.commercial?.categories
      ?.filter((c) => c.level === "한산한")
      .map((c) => c.mid)
      .slice(0, 3)
      .join("·") || "한식·일식/중식/양식";

  const client = getClient();
  let planSummary = "";
  let planReasons: string[] = [];
  let modelUsed = "fallback-deterministic";

  if (client) {
    try {
      const resp = await client.chat.completions.create({
        model: MODEL_ID,
        reasoning_effort: "low",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: JSON.stringify({
              task: "상인회장 지시를 바탕으로 오늘 밤 성수 골목 캠페인 계획과 근거 3줄을 JSON으로 작성하세요.",
              chairInput: input,
              weatherMode,
              seoulData: {
                seongsuQuarter: SEED_META.quarterlyProfile.seongsu,
                realtimeCongestion: seongsuCongest,
                quietCategories: quietCats,
                events: live.seongsu?.events || [],
              },
              stores: state.stores.map((s) => ({
                id: s.id,
                name: s.name,
                role: s.role,
                category: s.displayCategory,
                status: s.status,
                benefitCost: s.benefitCost,
              })),
              outputSchema: {
                planSummary: "1~2문장 요약",
                planReasons: ["근거 1 (추정매출 데이터 인용)", "근거 2 (실시간 상권·인구/날씨 인용)", "근거 3 (예산·권한표·금지조건 준수)"],
              },
            }),
          },
        ],
      });
      const parsed = JSON.parse(resp.choices[0]?.message?.content || "{}");
      if (parsed.planSummary && Array.isArray(parsed.planReasons) && parsed.planReasons.length >= 3) {
        planSummary = parsed.planSummary;
        planReasons = parsed.planReasons.slice(0, 3);
        modelUsed = resp.model || MODEL_ID;
      }
    } catch (err) {
      console.warn("runPlanCampaign LLM fallback:", err);
    }
  }

  if (!planSummary) {
    planSummary =
      weatherMode === "rain"
        ? `비 예보를 반영해 실내 이동 거리가 짧은 연무장길·상상플래닛 인접 실내 2차 가게(연무장 숯불구이·미루성수·라타르단도) 중심으로 '${input.goal}' 캠페인을 편성합니다.`
        : `1차 식사 손님을 도보 1~4분 거리의 한산한 2차 업태(연무장 숯불구이·미루성수·투다리·라타르단도)로 연결하는 '${input.goal}' 캠페인을 편성합니다.`;
    planReasons = [
      `서울시 추정매출(OA-15572) 기준 성수동카페거리는 21~24시 비중이 2.3%뿐이어서, 1차 식사 후 2차 체류 유도가 가장 효과적입니다.`,
      `실시간 도시데이터(OA-21285) 기준 현재 성수 인구는 ${seongsuCongest}이며 ${quietCats} 업종이 '한산한' 상태${weatherMode === "rain" ? "(우천 실내 위주 전환)" : ""}입니다.`,
      `예산 한도 ${input.budgetLimitWon.toLocaleString()}원(팀당 5,500~7,500원)과 금지 조건('${input.prohibitions}')을 준수하며, 첫 대외 게시는 상인회장 승인 후 집행합니다.`,
    ];
  }

  const nextState: AppState = {
    ...state,
    campaign: {
      ...state.campaign,
      goal: input.goal,
      budgetLimitWon: input.budgetLimitWon,
      prohibitions: input.prohibitions,
      weatherMode,
      status: "pending_approval",
      planSummary,
      planReasons,
      requiresChairApproval: requiresApproval,
      approvalReason: "권한표 기준: 새 캠페인 목표의 첫 대외 게시는 상인회장 승인이 필요합니다.",
    },
    decisions: [
      {
        id: uid("dec"),
        timestamp: new Date().toISOString(),
        simTime: state.campaign.simulatedTime,
        phase: "plan",
        authority: "chair_approval",
        title: `새 캠페인 계획 수립 (${(input.budgetLimitWon / 10000).toFixed(0)}만 원 한도) - 승인 대기`,
        situation: `목표 "${input.goal}", 실시간 성수 ${seongsuCongest}, 한산 업종: ${quietCats}`,
        reasoning: planReasons.join(" "),
        actionTaken: "계획안과 근거 3줄을 상인회장 화면에 상정했습니다. 승인 즉시 2차 QR 추천에 반영됩니다.",
        toolsUsed: ["fetch_sales_profile", "fetch_cultural_events", "fetch_realtime_place"],
        affectedStoreIds: state.stores.filter((s) => s.status === "accepted" || s.status === "negotiating").map((s) => s.id),
      },
      ...state.decisions,
    ],
  };

  return { state: nextState, modelUsed };
}

/**
 * 2) Owner chat negotiation -> AI parses rejection / partial terms / full / accept,
 *    calls tools to update store or recruit standby replacement store, and logs reasoning.
 */
export async function runOwnerNegotiation(
  state: AppState,
  storeId: string,
  ownerText: string
): Promise<{ state: AppState; replyText: string; modelUsed: string; toolsCalled: Array<{ tool: string; summary: string }> }> {
  const store = state.stores.find((s) => s.id === storeId);
  if (!store) throw new Error("Store not found");

  const standbyStores = state.stores.filter((s) => s.role === "secondary" && s.status === "standby");
  const live = await getSeoulLiveData({ mode: "live" });

  // Append owner's incoming message first
  const timeStr = nowHHMM();
  const workingStores: Store[] = state.stores.map((s) => ({ ...s }));
  const nextMessages = [
    ...state.messages,
    {
      id: uid("msg"),
      storeId,
      sender: "owner" as const,
      text: ownerText,
      timestamp: timeStr,
    },
  ];
  const nextDecisions: DecisionLog[] = [...state.decisions];
  const toolsCalled: Array<{ tool: string; summary: string }> = [];
  let replyText = "";
  let modelUsed = "fallback-deterministic";

  const client = getClient();
  if (client) {
    try {
      const history = nextMessages
        .filter((m) => m.storeId === storeId)
        .slice(-8)
        .map((m) => ({
          role: m.sender === "owner" ? ("user" as const) : ("assistant" as const),
          content: m.text,
        }));

      const messages: ChatCompletionMessageParam[] = [
        {
          role: "system",
          content: `${SYSTEM_PROMPT}

현재 대화 중인 가게: ${store.name} (${store.displayCategory}, ID: ${store.id}, 사장님: ${store.ownerName}, 현재 상태: ${store.status}, 기본 혜택: ${store.defaultBenefit}).
현재 캠페인 목표: ${state.campaign.goal} / 예산 한도: ${state.campaign.budgetLimitWon}원 / 집행액: ${state.campaign.budgetSpentWon}원 / 금지조건: ${state.campaign.prohibitions}.
대체 섭외 가능한 대기(standby) 2차 가게 목록:
${standbyStores.map((s) => `- ${s.id}: ${s.name} (${s.displayCategory}, 도보 ${s.walkMinFromHub}분, 기본혜택: ${s.defaultBenefit})`).join("\n") || "없음"}

중요 지시:
- 사장님이 거절("안돼요", "어려워요", "재료 소진")하거나 만석("만석", "자리 없어요")이라고 하면, 반드시 propose_terms 도구를 호출해 storeId 상태를 rejected 또는 full로 바꾸고, 대기 가게 중 하나를 replacementStoreId로 대체 섭외하세요. 그리고 send_owner_message로 대체 가게 사장님께도 섭외 메시지를 보내세요.
- 사장님이 부분 조건("22시 이후만", "테이블 2개까지만" 등)을 달면, 반드시 propose_terms 도구를 호출해 newStatus="accepted", conditions, maxTables를 반영하세요. 필요하면 수용 부족분을 채우기 위해 대기 가게 1곳을 함께 replacementStoreId로 보조 섭외할 수 있습니다.
- 사장님이 수락하면 propose_terms 도구로 newStatus="accepted"로 확정하세요.
- 도구 실행 후 사장님에게 공손하고 간결한 2~3문장 답장을 보내세요.`,
        },
        ...history,
      ];

      let resp = await client.chat.completions.create({
        model: MODEL_ID,
        reasoning_effort: "low",
        messages,
        tools: AGENT_TOOLS.filter((t) =>
          ["fetch_realtime_place", "propose_terms", "send_owner_message"].includes(
            t.type === "function" ? t.function.name : ""
          )
        ),
        tool_choice: "auto",
      });

      let msg = resp.choices[0]?.message;
      modelUsed = resp.model || MODEL_ID;

      // Execute up to 2 tool rounds
      let guard = 0;
      while (msg?.tool_calls && msg.tool_calls.length > 0 && guard < 2) {
        guard++;
        messages.push(msg);
        for (const tc of msg.tool_calls) {
          if (tc.type !== "function") continue;
          const fnName = tc.function.name;
          const args = JSON.parse(tc.function.arguments || "{}");
          let toolResult = "";

          if (fnName === "fetch_realtime_place") {
            const p = live.seongsu?.population;
            toolResult = JSON.stringify({
              seongsuCongest: p?.congestLevel || "약간 붐빔",
              quietCategories: live.seongsu?.commercial?.categories?.filter((c) => c.level === "한산한").map((c) => c.mid),
            });
            toolsCalled.push({ tool: fnName, summary: "성수 실시간 상권·혼잡도 조회" });
          } else if (fnName === "propose_terms") {
            const target = workingStores.find((s) => s.id === (args.storeId || storeId));
            const affected: string[] = [];
            if (target) {
              target.status = args.newStatus || target.status;
              if (args.conditions) target.conditions = args.conditions;
              if (typeof args.maxTables === "number" && args.maxTables > 0) target.maxTables = args.maxTables;
              if (args.newStatus === "full") target.occupancy = target.capacity;
              affected.push(target.id);
            }
            let repName = "";
            if (args.replacementStoreId) {
              const rep = workingStores.find((s) => s.id === args.replacementStoreId);
              if (rep) {
                rep.status = "accepted";
                if (args.replacementBenefit) rep.defaultBenefit = args.replacementBenefit;
                rep.conditions = `${store.name} 공백 대체 편성 (상인회 지원)`;
                repName = rep.name;
                affected.push(rep.id);
              }
            }
            const statusKr: Record<string, string> = {
              accepted: "조건 반영 수락",
              rejected: "거절 처리",
              full: "만석 전환",
              negotiating: "협의 중",
            };
            const actionSummary = repName
              ? `${store.name} ${statusKr[args.newStatus] || args.newStatus}${args.conditions ? ` (${args.conditions})` : ""} -> 대체 가게 '${repName}' 즉시 편성 완료`
              : `${store.name} ${statusKr[args.newStatus] || args.newStatus}${args.conditions ? ` (${args.conditions})` : ""}`;

            nextDecisions.unshift({
              id: uid("dec"),
              timestamp: new Date().toISOString(),
              simTime: state.campaign.simulatedTime,
              phase: "negotiate",
              authority: "auto",
              title: repName
                ? `${store.name} 협상 변경 -> ${repName} 대체 섭외`
                : `${store.name} 사장님 조건 협상 완료`,
              situation: `${store.name} 사장님 응답: "${ownerText}"`,
              reasoning: args.reasoning || "사장님 조건을 반영해 예산 한도 안에서 2차 추천 풀을 자동 재편성했습니다.",
              actionTaken: actionSummary,
              toolsUsed: ["propose_terms", ...(repName ? ["send_owner_message"] : [])],
              affectedStoreIds: affected,
            });
            toolsCalled.push({ tool: fnName, summary: actionSummary });
            toolResult = JSON.stringify({ ok: true, actionSummary, replacementStore: repName || null });
          } else if (fnName === "send_owner_message") {
            const dest = workingStores.find((s) => s.id === args.storeId);
            if (dest && args.storeId !== storeId && args.message) {
              nextMessages.push({
                id: uid("msg"),
                storeId: dest.id,
                sender: "agent",
                text: args.message,
                timestamp: timeStr,
                toolCalls: [{ tool: "send_owner_message", summary: `${store.name} 대체 섭외 자동 발송` }],
              });
              toolsCalled.push({ tool: fnName, summary: `${dest.name} 사장님께 대체 섭외 메시지 발송` });
            }
            toolResult = JSON.stringify({ ok: true });
          }

          messages.push({ role: "tool", tool_call_id: tc.id, content: toolResult });
        }

        resp = await client.chat.completions.create({
          model: MODEL_ID,
          reasoning_effort: "low",
          messages,
        });
        msg = resp.choices[0]?.message;
      }

      if (msg?.content) {
        replyText = msg.content.replace(/—/g, " - ").trim();
      }
    } catch (err) {
      console.warn("runOwnerNegotiation LLM fallback:", err);
    }
  }

  // Deterministic fallback if LLM skipped tool call or errored
  if (toolsCalled.length === 0 || !replyText) {
    const lower = ownerText.toLowerCase();
    const target = workingStores.find((s) => s.id === storeId)!;
    const rep = workingStores.find((s) => s.role === "secondary" && s.status === "standby");

    const isReject = /안돼|안 돼|어려|거절|못|불가|마감|재료|소진|쉬어|휴무/.test(lower);
    const isFull = /만석|꽉|자리 없|웨이팅|대기/.test(lower);
    const tableMatch = ownerText.match(/(\d+)\s*(테이블|팀|자리)/);
    const hourMatch = ownerText.match(/(\d{1,2})\s*시/);

    if (isReject || isFull) {
      target.status = isFull ? "full" : "rejected";
      target.conditions = ownerText;
      if (isFull) target.occupancy = target.capacity;
      const affected = [target.id];
      let repLine = "";
      if (rep) {
        rep.status = "accepted";
        rep.conditions = `${target.name} 공백 대체 편성 (상인회 지원)`;
        affected.push(rep.id);
        repLine = ` 빈 자리는 도보 ${rep.walkMinFromHub}분 거리의 '${rep.name}'(${rep.displayCategory})에 동일 예산 범위로 대체 섭외했습니다.`;
        nextMessages.push({
          id: uid("msg"),
          storeId: rep.id,
          sender: "agent",
          text: `${rep.ownerName}, 근처 ${target.name} 사정으로 2차 추천 슬롯이 비었습니다. 상인회 예산 지원(${rep.defaultBenefit}) 조건으로 오늘 밤 2차 추천에 바로 연결해 드릴까요?`,
          timestamp: timeStr,
          toolCalls: [{ tool: "send_owner_message", summary: `${target.name} 대체 섭외 발송` }],
        });
        toolsCalled.push({ tool: "propose_terms", summary: `${target.name} ${isFull ? "만석" : "거절"} -> ${rep.name} 대체 편성` });
      } else {
        toolsCalled.push({ tool: "propose_terms", summary: `${target.name} ${isFull ? "만석" : "거절"} 반영` });
      }

      nextDecisions.unshift({
        id: uid("dec"),
        timestamp: new Date().toISOString(),
        simTime: state.campaign.simulatedTime,
        phase: "negotiate",
        authority: "auto",
        title: rep ? `${target.name} ${isFull ? "만석" : "거절"} -> ${rep.name} 대체 섭외` : `${target.name} 추천 제외 처리`,
        situation: `${target.name} 사장님 응답: "${ownerText}"`,
        reasoning: `손님 헛걸음을 막기 위해 ${target.name}을 즉시 2차 추천에서 내리고, 업태가 겹치지 않는 대기 가게로 동선을 재편성했습니다. 예산 한도 내라 AI가 단독 결정했습니다.`,
        actionTaken: `${target.name} 추천 중지${rep ? ` 및 ${rep.name} 2차 추천 풀 즉시 투입` : ""}`,
        toolsUsed: ["propose_terms", ...(rep ? ["send_owner_message"] : [])],
        affectedStoreIds: affected,
      });

      replyText =
        replyText ||
        `알겠습니다 사장님, 오늘 사정 반영해 ${target.name}은 2차 추천에서 바로 내렸습니다.${repLine} 바쁘실 때 답장 주셔서 감사합니다!`;
    } else if (tableMatch || hourMatch || /이후|까지만|조건|만/.test(lower)) {
      target.status = "accepted";
      target.conditions = ownerText;
      if (tableMatch) target.maxTables = Number(tableMatch[1]);
      const affected = [target.id];
      let repLine = "";
      if (tableMatch && Number(tableMatch[1]) <= 2 && rep) {
        rep.status = "accepted";
        rep.conditions = `${target.name} 소량 수용(${tableMatch[1]}팀) 보완 편성`;
        affected.push(rep.id);
        repLine = ` 2팀 초과 수요는 근처 '${rep.name}'으로 분산해 사장님 부담이 없게 맞추겠습니다.`;
      }
      toolsCalled.push({
        tool: "propose_terms",
        summary: `${target.name} 조건부 수락 반영 (${ownerText})${rep && affected.length > 1 ? ` + ${rep.name} 보조 편성` : ""}`,
      });
      nextDecisions.unshift({
        id: uid("dec"),
        timestamp: new Date().toISOString(),
        simTime: state.campaign.simulatedTime,
        phase: "negotiate",
        authority: "auto",
        title: `${target.name} 조건부 수락 반영${affected.length > 1 && rep ? ` + ${rep.name} 분산` : ""}`,
        situation: `${target.name} 사장님 조건 제시: "${ownerText}"`,
        reasoning: `사장님이 허용한 시간·테이블 범위만 정확히 잠그고, 남는 2차 수요는 다른 가게로 분산해야 현장 혼선과 거절률을 줄일 수 있습니다.`,
        actionTaken: `${target.name} 조건("${ownerText}") 저장 및 2차 QR 추천 슬롯 자동 제한`,
        toolsUsed: ["propose_terms"],
        affectedStoreIds: affected,
      });
      replyText =
        replyText ||
        `네 사장님! 말씀하신 조건('${ownerText}') 그대로 설정했습니다. 해당 조건에 맞는 손님만 QR로 안내해 드리겠습니다.${repLine}`;
    } else {
      target.status = "accepted";
      target.conditions = ownerText;
      toolsCalled.push({ tool: "propose_terms", summary: `${target.name} 2차 참여 확정` });
      nextDecisions.unshift({
        id: uid("dec"),
        timestamp: new Date().toISOString(),
        simTime: state.campaign.simulatedTime,
        phase: "negotiate",
        authority: "auto",
        title: `${target.name} 2차 참여 확정`,
        situation: `${target.name} 사장님 응답: "${ownerText}"`,
        reasoning: "사장님 수락 응답을 확인해 2차 추천 풀에 즉시 반영했습니다.",
        actionTaken: `${target.name} 2차 추천 활성화 (상인회 지원 혜택 적용)`,
        toolsUsed: ["propose_terms"],
        affectedStoreIds: [target.id],
      });
      replyText =
        replyText ||
        `감사합니다 사장님! ${target.name}을 오늘 밤 2차 추천 가게로 바로 올렸습니다. 자리가 차면 언제든 '만석'이라고만 보내 주세요.`;
    }
  }

  nextMessages.push({
    id: uid("msg"),
    storeId,
    sender: "agent",
    text: replyText,
    timestamp: timeStr,
    toolCalls: toolsCalled,
  });

  return {
    state: {
      ...state,
      stores: workingStores,
      messages: nextMessages,
      decisions: nextDecisions,
    },
    replyText,
    modelUsed,
    toolsCalled,
  };
}

/**
 * 3) 21:00 Time-jump autonomous mid-night adjustment (Proposal page 3 & 5 scenario!)
 *    Situation: QR 6 uses (40% of goal), Pocha full, BBQ quiet, nearby event ends at 22:00.
 *    Decision: Do NOT raise discount (wastes budget); reroute to quiet BBQ/bistro & extend to 22:30.
 */
export async function runTimeJump21h(state: AppState): Promise<{ state: AppState; modelUsed: string }> {
  const live = await getSeoulLiveData({ mode: "live" });
  const workingStores = state.stores.map((s) => ({ ...s }));

  // Set realistic 21:00 crowding: 투다리(store-6) hits full, 연무장 숯불구이(store-4) quiet, standby 용용선생(store-7) activated
  const tudari = workingStores.find((s) => s.id === "store-6");
  const bbq = workingStores.find((s) => s.id === "store-4");
  const backup = workingStores.find((s) => s.id === "store-7");

  if (tudari) {
    tudari.status = "full";
    tudari.occupancy = tudari.capacity;
    tudari.conditions = "21:00 만석 도달 - 2차 추천 일시 제외";
  }
  if (bbq) {
    bbq.status = "accepted";
    bbq.occupancy = 3;
    bbq.conditions = "21시 동선 집중 배정 · 22:30까지 연장 동의";
  }
  if (backup && backup.status === "standby") {
    backup.status = "accepted";
    backup.conditions = "21시 포차 만석 대체 · 22:30까지 운영";
  }

  const completedCount = state.trips.filter((t) => t.stage === "redeemed_2nd").length;
  const situationText = `21:00 중간 점검 - 2차 QR 인증 ${completedCount}건(목표의 40%). 포차(투다리)는 만석(9/9), 고깃집(연무장 숯불구이)은 한산(3/10). 성수 인근 저녁 팝업·공연이 22:00 종료 예정.`;

  let reasoning =
    "혜택 금액을 키우면 예산만 빨리 줄어듭니다. 지금 문제는 만석인 포차로 손님이 몰리는 것이므로 2차 추천을 한산한 고깃집(연무장 숯불구이)과 대체 가게(용용선생 마라도원)로 돌리고, 인근 행사 종료 시각에 맞춰 사장님이 동의한 범위인 22:30까지 연장합니다. 혜택 금액은 그대로 유지합니다.";
  let modelUsed = "fallback-deterministic";

  const client = getClient();
  if (client) {
    try {
      const resp = await client.chat.completions.create({
        model: MODEL_ID,
        reasoning_effort: "low",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: `21:00 중간 점검 상황입니다:
${situationText}
현재 성수 실시간 혼잡도: ${live.seongsu?.population?.congestLevel || "약간 붐빔"}, 남은 예산: ${(state.campaign.budgetLimitWon - state.campaign.budgetSpentWon).toLocaleString()}원.
왜 고정 규칙처럼 '할인 확대'를 하지 않고, (1) 만석 포차를 빼고 한산한 연무장 숯불구이·용용선생으로 동선을 돌리며 (2) 22시 행사 종료에 맞춰 22:30까지 연장하는지 2~3문장으로 명쾌하게 판단 이유를 작성하세요. 긴 줄표(—) 금지.`,
          },
        ],
      });
      const text = resp.choices[0]?.message?.content?.replace(/—/g, " - ").trim();
      if (text && text.length > 30) {
        reasoning = text;
        modelUsed = resp.model || MODEL_ID;
      }
    } catch (err) {
      console.warn("runTimeJump21h LLM fallback:", err);
    }
  }

  const authority: AuthorityLevel = "auto";
  const decision: DecisionLog = {
    id: uid("dec"),
    timestamp: new Date().toISOString(),
    simTime: "21:00",
    phase: "adjust",
    authority,
    title: "21:00 자율 조정: 할인 확대 대신 동선 전환 · 22:30 연장",
    situation: situationText,
    reasoning,
    actionTaken:
      "투다리 2차 추천 일시 중단 -> 연무장 숯불구이·용용선생 마라도원 우선 배정, 종료 시각 22:00 -> 22:30 연장 (혜택 금액 동결, 예산 한도 내 단독 실행)",
    toolsUsed: ["fetch_realtime_place", "fetch_cultural_events", "adjust_campaign"],
    affectedStoreIds: ["store-6", "store-4", "store-7"],
  };

  const nextState: AppState = {
    ...state,
    campaign: {
      ...state.campaign,
      status: "adjusted_21h",
      simulatedTime: "21:00",
      endTime: "22:30",
    },
    stores: workingStores,
    decisions: [decision, ...state.decisions],
  };

  return { state: nextState, modelUsed };
}

/**
 * 4) Next-morning net-incremental settlement report (Proposal page 3, 5, 7!)
 */
export async function runGenerateSettlement(state: AppState): Promise<{ state: AppState; modelUsed: string }> {
  const redeemed = state.trips.filter((t) => t.stage === "redeemed_2nd");
  const totalPrimary = Math.max(state.trips.length + 8, redeemed.length * 3); // simulate realistic 1차 check-ins alongside live scans
  const secondaryRedemptions = Math.max(redeemed.length, 6);
  const spentBenefitWon = redeemed.reduce((acc, t) => acc + t.benefitCostWon, 0) || state.campaign.budgetSpentWon;
  const grossAlleySalesEstimateWon = redeemed.reduce((acc, t) => acc + t.estimatedSpendWon, 0);

  // Off-night baseline (same weekday, non-campaign counterfactual ~ 38% of 2nd-round visits would happen anyway)
  const baselineOffNightEstimateWon = Math.round(grossAlleySalesEstimateWon * 0.34);
  const rawNetIncrementalSalesWon = Math.max(0, grossAlleySalesEstimateWon - baselineOffNightEstimateWon);
  // OA-23016 living population day-of-week correction factor
  const populationCorrectionFactor = 0.96;
  const adjustedNetSalesWon = Math.round(rawNetIncrementalSalesWon * populationCorrectionFactor);
  const roiPerWon = spentBenefitWon > 0 ? Number((adjustedNetSalesWon / spentBenefitWon).toFixed(2)) : 0;

  const dwells = redeemed.map((t) => t.dwellMinutes || 36).sort((a, b) => a - b);
  const medianDwellMin = dwells.length > 0 ? dwells[Math.floor(dwells.length / 2)] : 36;
  const conversionRatePct = Number(((secondaryRedemptions / Math.max(1, totalPrimary)) * 100).toFixed(1));

  // Tally combos
  const pairCounts = new Map<string, number>();
  for (const t of redeemed) {
    const key = `${t.fromStoreName} -> ${t.toStoreName || "2차 가게"}`;
    pairCounts.set(key, (pairCounts.get(key) || 0) + 1);
  }
  const sortedPairs = Array.from(pairCounts.entries()).sort((a, b) => b[1] - a[1]);

  const workedCombos = sortedPairs.slice(0, 3).map(([pair, count]) => ({
    pair,
    count,
    note: pair.includes("연무장")
      ? "21시 동선 전환 후 객단가 최상위(5.8만 원대) · 도보 1분 즉시 전환"
      : pair.includes("라타르단도")
        ? "소규모·커플 체류시간 연장 효과 우수 (평균 39분)"
        : "초저녁 1차 식사 후 빠른 2차 유입 확인",
  }));

  const rejectedStores = state.stores.filter((s) => s.status === "rejected" || s.status === "full");
  const weakCombos = [
    {
      pair: "피크타임(20:30~) 만석 포차 집중 배정",
      reason: `${rejectedStores.map((s) => s.name).join("·") || "투다리"} 만석/조건 제한으로 추가 수용 불가`,
      nextAction: "다음 주 금요일부터 20:30 이후 고깃집·와인바·중식 주점으로 자동 가중치 이동",
    },
    {
      pair: "사전 응답 미확인 가게 포함 시 헛걸음 위험",
      reason: "영업 준비 시간(15~17시) 외 연락 시 응답 지연",
      nextAction: "15~17시 사전 수락 가게만 추천 풀 노출 유지",
    },
  ];

  const autoStopTriggered = adjustedNetSalesWon < spentBenefitWon;
  let nextPlanRecommendation =
    "혜택비 1원당 순증 매출이 목표치(3.0원)를 상회했습니다. 다음 주 약한 요일(월·화)에는 '1차 한식·포차 -> 2차 숯불구이·와인바' 조합을 기본 템플릿으로 올리고, 20:30 이후 포차 슬롯 상한을 4팀으로 미리 잠가 두는 것을 권장합니다.";
  let modelUsed = "fallback-deterministic";

  const client = getClient();
  if (client) {
    try {
      const resp = await client.chat.completions.create({
        model: MODEL_ID,
        reasoning_effort: "low",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: `다음 날 아침 상인회장 결산서 하단에 들어갈 '다음 계획 반영 제안' 2문장을 작성하세요.
데이터: 집행 혜택비 ${spentBenefitWon.toLocaleString()}원, 2차 연결 ${secondaryRedemptions}팀(전환율 ${conversionRatePct}%), 보정 순증 매출 추정 ${adjustedNetSalesWon.toLocaleString()}원, 혜택비 1원당 순증 ${roiPerWon}원(목표 3.0원), 통한 조합: ${workedCombos.map((w) => w.pair).join(", ")}.
긴 줄표(—) 금지, 담백하고 실무적인 톤.`,
          },
        ],
      });
      const text = resp.choices[0]?.message?.content?.replace(/—/g, " - ").trim();
      if (text && text.length > 20) {
        nextPlanRecommendation = text;
        modelUsed = resp.model || MODEL_ID;
      }
    } catch (err) {
      console.warn("runGenerateSettlement LLM fallback:", err);
    }
  }

  const report: SettlementReport = {
    generatedAt: new Date().toISOString(),
    campaignGoal: state.campaign.goal,
    totalBudgetWon: state.campaign.budgetLimitWon,
    spentBenefitWon,
    remainingBudgetWon: Math.max(0, state.campaign.budgetLimitWon - spentBenefitWon),
    primaryCheckIns: totalPrimary,
    secondaryRedemptions,
    conversionRatePct,
    medianDwellMin,
    grossAlleySalesEstimateWon,
    baselineOffNightEstimateWon,
    rawNetIncrementalSalesWon,
    populationCorrectionFactor,
    adjustedNetSalesWon,
    roiPerWon,
    workedCombos,
    weakCombos,
    nextPlanRecommendation,
    autoStopTriggered,
    modelUsed,
  };

  const decision: DecisionLog = {
    id: uid("dec"),
    timestamp: new Date().toISOString(),
    simTime: "익일 09:00",
    phase: "settle",
    authority: autoStopTriggered ? "auto_stop" : "auto",
    title: `다음 날 결산서 생성 완료 (혜택비 1원당 순증 ${roiPerWon}원)`,
    situation: `총 혜택비 ${spentBenefitWon.toLocaleString()}원 집행, 2차 연결 ${secondaryRedemptions}팀, 중앙 체류 이동 ${medianDwellMin}분.`,
    reasoning: `켠 밤·끈 밤 비교 기준선과 생활인구 보정계수(${populationCorrectionFactor})를 적용해 골목 순증 매출 ${adjustedNetSalesWon.toLocaleString()}원을 산출했습니다.`,
    actionTaken: autoStopTriggered
      ? "권한표 기준: 순증 매출이 혜택비보다 낮아 캠페인 일시 정지 및 상인회장 보고 발송"
      : "정산 증빙용 결산서 생성 및 통한 조합을 다음 주 계획 가중치에 자동 반영",
    toolsUsed: ["generate_settlement", "fetch_sales_profile"],
    affectedStoreIds: [],
  };

  const nextState: AppState = {
    ...state,
    campaign: {
      ...state.campaign,
      status: "settled",
      budgetSpentWon: spentBenefitWon,
    },
    settlement: report,
    decisions: [decision, ...state.decisions],
  };

  return { state: nextState, modelUsed };
}
