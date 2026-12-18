"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Radio, Sparkles, Store, Users } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { QrCodeBox } from "@/components/QrCodeBox";
import { DataSourcesFooter } from "@/components/DataSourcesFooter";
import type { AppState, SeoulLivePayload } from "@/lib/types";

export default function HomePage() {
  const [state, setState] = useState<AppState | null>(null);
  const [live, setLive] = useState<SeoulLivePayload | null>(null);

  useEffect(() => {
    const load = () => {
      fetch("/api/state", { cache: "no-store" })
        .then((r) => r.json())
        .then(setState)
        .catch(() => {});
      fetch("/api/seoul-live", { cache: "no-store" })
        .then((r) => r.json())
        .then(setLive)
        .catch(() => {});
    };
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, []);

  const acceptedSecondary =
    state?.stores.filter((s) => s.role === "secondary" && s.status === "accepted").length ?? 3;
  const completedTrips = state?.trips.filter((t) => t.stage === "redeemed_2nd").length ?? 6;
  const seongsuPop = live?.seongsu?.population;
  const quietCats =
    live?.seongsu?.commercial?.categories
      ?.filter((c) => c.level === "한산한")
      .map((c) => c.mid)
      .slice(0, 2)
      .join(" · ") || "한식 · 일식/중식/양식";

  const hasNegotiated = (state?.decisions || []).some((d) => d.phase === "negotiate" && !d.id.includes("init"));
  const hasNewTrip = (state?.trips || []).some((t) => !t.id.includes("init"));
  const hasJumped = state?.campaign.status === "adjusted_21h" || state?.campaign.simulatedTime === "21:00";
  const hasSettled = Boolean(state?.settlement);

  const steps = [
    { num: "01", title: "목표·예산 지시", sub: "상인회장 승인", href: "/chair", done: true },
    { num: "02", title: "사장님 조건 협상", sub: "거절 시 대체 섭외", href: "/owner/store-5", done: hasNegotiated },
    { num: "03", title: "손님 2차 QR 이동", sub: "막차·따릉이 안내", href: "/guest/store-1", done: hasNewTrip },
    { num: "04", title: "21시 자율 타임점프", sub: "동선 변경·연장", href: "/stage", done: hasJumped },
    { num: "05", title: "아침 순증 결산서", sub: "1원당 순증 추정", href: "/settlement", done: hasSettled },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f6f2] text-[#111318]">
      <TopNav />

      <main className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col justify-center gap-5 px-4 py-6 sm:px-6 lg:py-8">
        {/* Main Above-the-Fold Editorial Bento */}
        <section className="grid gap-5 lg:grid-cols-12">
          {/* Left Hero Anchor (7 cols) */}
          <div className="night-glow relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-white/10 p-7 text-white shadow-xl lg:col-span-7 sm:p-9">
            <div>
              {/* Live Seoul Telemetry Pill */}
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-3.5 py-1.5 text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-amber-400">
                  <Radio className="h-3.5 w-3.5 animate-pulse" />
                  성수 LIVE
                </span>
                <span className="text-white/25">|</span>
                <span className="text-zinc-200">
                  {seongsuPop?.congestLevel || "약간 붐빔"}{" "}
                  <span className="tabular-nums text-zinc-400">
                    ({seongsuPop ? `${(seongsuPop.min / 1000).toFixed(0)}~${(seongsuPop.max / 1000).toFixed(0)}천명` : "38~40천명"})
                  </span>
                </span>
                <span className="hidden text-white/25 sm:inline">|</span>
                <span className="hidden text-amber-200/90 sm:inline">한산 업종: {quietCats}</span>
              </div>

              <h1 className="font-display mt-6 text-[34px] font-extrabold leading-[1.14] tracking-tight text-white sm:text-[46px]">
                한가한 밤 골목,
                <br />
                <span className="text-amber-400">AI가 손님을 잇습니다</span>
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-relaxed text-zinc-300 sm:text-[15.5px]">
                상인회가 목표와 예산만 맡기면 서울 열린데이터로 약한 시간대를 찾고,
                사장님과 대화해 조건을 조율하고, 손님을 2차 골목으로 연결한 뒤 다음 날 순증 매출로 결산합니다.
              </p>
            </div>

            {/* Bottom Actions + Compact Live Numbers */}
            <div className="mt-8 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/stage"
                  className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-6 py-3.5 text-sm font-extrabold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400"
                >
                  시연 큰 화면 관제 열기
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/chair"
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.07] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/[0.13]"
                >
                  상인회장 대시보드
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
                    <Store className="h-3.5 w-3.5 text-amber-400" /> 2차 추천 활성
                  </div>
                  <div className="font-display mt-1 tabular-nums text-2xl font-extrabold text-white">
                    {acceptedSecondary}곳
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
                    <Users className="h-3.5 w-3.5 text-amber-400" /> 2차 연결 완료
                  </div>
                  <div className="font-display mt-1 tabular-nums text-2xl font-extrabold text-amber-400">
                    {completedTrips}팀
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
                    <Sparkles className="h-3.5 w-3.5 text-amber-400" /> 예산 집행
                  </div>
                  <div className="font-display mt-1 tabular-nums text-2xl font-extrabold text-white">
                    {((state?.campaign.budgetSpentWon ?? 38500) / 10000).toFixed(1)}
                    <span className="text-sm font-semibold text-zinc-400">
                      /{((state?.campaign.budgetLimitWon ?? 500000) / 10000).toFixed(0)}만
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Instant Phone QR Experience (5 cols) */}
          <div className="card-paper flex flex-col justify-between rounded-[28px] p-6 sm:p-7 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-700">휴대폰 즉시 체험 · 앱 설치 없음</span>
                <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600">
                  GPT-6.3 Astra
                </span>
              </div>
              <h2 className="font-display mt-1.5 text-xl font-extrabold text-[#111318]">
                지금 스캔하고 직접 참여해 보세요
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                QR에서 입력한 거절·조건이나 2차 인증이 큰 화면 성수 카카오맵에 2초 안에 반영됩니다.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3.5">
              <QrCodeBox
                path="/owner/store-5"
                size={132}
                label="사장님 채팅 체험"
                sublabel="거절 · 22시 이후만 조건"
              />
              <QrCodeBox
                path="/guest/store-1"
                size={132}
                label="손님 2차 패스"
                sublabel="2차 추천 · 막차 · QR인증"
              />
            </div>

            <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#f7f6f2] px-4 py-3 text-xs">
              <span className="font-medium text-zinc-600">PC에서 바로 눌러서 체험할 수도 있습니다</span>
              <div className="flex gap-2 font-bold">
                <Link href="/owner/store-5" className="text-amber-700 hover:underline">
                  사장님 →
                </Link>
                <Link href="/guest/store-1" className="text-zinc-900 hover:underline">
                  손님 →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom 5-Step Interactive Demo Journey Strip */}
        <section className="card-paper rounded-[24px] p-4 sm:p-5">
          <div className="grid gap-2.5 sm:grid-cols-5">
            {steps.map((s) => (
              <Link
                key={s.num}
                href={s.href}
                className="group flex items-center gap-3 rounded-2xl border border-transparent bg-[#f7f6f2]/80 px-3.5 py-3 transition hover:border-amber-400/70 hover:bg-amber-50/50"
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold transition ${
                    s.done
                      ? "bg-[#111318] text-amber-400"
                      : "bg-white text-zinc-500 ring-1 ring-black/10 group-hover:bg-amber-500 group-hover:text-zinc-950"
                  }`}
                >
                  {s.done ? <Check className="h-4 w-4" /> : s.num}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-extrabold text-[#111318]">{s.title}</div>
                  <div className="truncate text-[11px] text-zinc-500">{s.sub}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <DataSourcesFooter fetchedAt={live?.fetchedAt} />
    </div>
  );
}
