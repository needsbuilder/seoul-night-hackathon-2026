"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { QrCodeBox } from "@/components/QrCodeBox";
import { DataSourcesFooter } from "@/components/DataSourcesFooter";
import { LiveDot } from "@/components/ui/status-dot";
import { btn } from "@/lib/ui";
import { cn } from "@/lib/cn";
import type { AppState, SeoulLivePayload } from "@/lib/types";

export default function DemoLauncherPage() {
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

  const pop = live?.seongsu?.population;
  const quiet =
    live?.seongsu?.commercial?.categories
      ?.filter((c) => c.level === "한산한")
      .map((c) => c.mid)
      .slice(0, 2)
      .join(", ") || "한식, 일식/중식/양식";
  const trips = state?.trips.filter((t) => t.stage === "redeemed_2nd" || t.stage === "redeemed_3rd").length ?? 0;
  const active = state?.stores.filter((s) => s.role === "secondary" && s.status === "accepted").length ?? 0;
  const spent = state?.campaign.budgetSpentWon ?? 0;
  const limit = state?.campaign.budgetLimitWon ?? 500000;

  const steps = [
    { title: "목표와 예산 지시", sub: "상인회장 화면", href: "/chair", done: true },
    {
      title: "사장님과 조건 협상",
      sub: "거절하면 대체 가게 섭외",
      href: "/owner/store-5",
      done: (state?.decisions || []).some((d) => d.phase === "negotiate" && !d.id.includes("init")),
    },
    {
      title: "손님 2차·3차 이동",
      sub: "QR 인증, 막차 안내",
      href: "/guest/store-1",
      done: (state?.trips || []).some((t) => !t.id.includes("init")),
    },
    {
      title: "21시 상황 조정",
      sub: "동선 변경, 연장",
      href: "/stage",
      done: state?.campaign.status === "adjusted_21h",
    },
    { title: "다음 날 결산", sub: "혜택비 1원당 순증", href: "/settlement", done: Boolean(state?.settlement) },
  ];
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <TopNav />

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-5 py-10 sm:px-10 lg:py-14">
        <section className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3.5 py-1 text-xs font-medium text-accent">
              <Sparkles className="size-3.5" aria-hidden="true" />
              2026 서울 야간경제 활성화 해커톤 · 주제 01 골목 연결 · 3분 시연 런처
            </span>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.16] tracking-tight text-ink sm:text-5xl">
              한가한 밤 골목에
              <br />
              손님을 잇는 상권 운영 에이전트
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-2">
              상인회는 목표와 예산만 정합니다. 골목 매니저가 서울 열린데이터로 약한 시간대를 찾고, 사장님과 조건을 맞추고,
              손님을 2차·3차 가게로 이어 준 뒤 다음 날 순증 매출로 결산합니다.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/stage" className={btn.primary}>
                관제 화면 열기
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link href="/chair" className={btn.secondary}>
                상인회장 화면
              </Link>
              <Link href="/" className={btn.dark}>
                랜딩 홈 보기
              </Link>
            </div>

            <dl className="mt-10 grid grid-cols-3 gap-3 rounded-3xl bg-sunken p-4">
              <div className="rounded-2xl bg-white p-4 shadow-xs">
                <dt className="text-xs text-ink-3">성수카페거리 지금</dt>
                <dd className="mt-1 text-lg font-semibold text-ink">{pop?.congestLevel || "불러오는 중"}</dd>
                <dd className="text-xs tabular-nums text-ink-3">
                  {pop ? `${pop.min.toLocaleString()}~${pop.max.toLocaleString()}명` : "-"}
                </dd>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-xs">
                <dt className="text-xs text-ink-3">2차 이상 연결</dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums text-accent">{trips}팀</dd>
                <dd className="text-xs text-ink-3">추천 가게 {active}곳</dd>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-xs">
                <dt className="text-xs text-ink-3">예산 집행</dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums text-ink">{(spent / 10000).toFixed(1)}만 원</dd>
                <dd className="text-xs tabular-nums text-ink-3">한도 {(limit / 10000).toFixed(0)}만 원</dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
              <LiveDot label="서울 실시간 도시데이터" />
              <span className="text-xs text-ink-3">
                한산한 업종: {quiet} · {live?.fetchedAt ?? ""} 기준
              </span>
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="rounded-3xl bg-sunken p-4">
              <div className="rounded-2xl border border-line bg-white p-6 shadow-[0_12px_32px_rgba(17,24,39,0.06)]">
                <h2 className="text-lg font-semibold text-ink">휴대폰으로 직접 해 보기</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
                  카메라로 스캔하면 앱 설치 없이 열립니다. 입력한 답장과 QR 인증은 관제 화면 지도에 바로 반영됩니다.
                </p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <QrCodeBox path="/owner/store-5" size={120} label="사장님 역할" sublabel="거절하거나 조건 달기" />
                  <QrCodeBox path="/guest/store-1" size={120} label="손님 역할" sublabel="2차·3차 가게 인증" />
                </div>
                <p className="mt-4 text-xs text-ink-3">AI 엔진 GPT-6.3 Astra · 판단할 때마다 근거 3줄을 기록합니다</p>
              </div>
            </div>
          </aside>
        </section>

        <section className="mt-14 rounded-3xl bg-sunken p-6 sm:p-8">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-ink">3분 시연 순서</h2>
              <p className="mt-0.5 text-xs text-ink-3">각 카드를 누르면 해당 시연 화면으로 바로 이동합니다.</p>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold tabular-nums text-accent shadow-xs">
              {doneCount} / {steps.length} 진행
            </span>
          </div>
          <div className="mt-4 flex gap-1.5" aria-hidden="true">
            {steps.map((s) => (
              <span
                key={s.title}
                className={cn("h-1.5 flex-1 rounded-full transition-colors", s.done ? "bg-accent" : "bg-line-strong/60")}
              />
            ))}
          </div>
          <ol className="mt-5 grid gap-3 sm:grid-cols-5">
            {steps.map((s, i) => (
              <li key={s.title}>
                <Link
                  href={s.href}
                  className={cn(
                    "group flex h-full flex-col justify-between rounded-2xl border p-4 transition-all hover:-translate-y-0.5 hover:shadow-md",
                    s.done ? "border-accent/25 bg-white" : "border-line bg-white"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "flex size-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
                        s.done ? "bg-accent-soft text-accent" : "bg-sunken text-ink-3"
                      )}
                    >
                      {i + 1}
                    </span>
                    {s.done && <CheckCircle2 className="size-4 text-ok" aria-hidden="true" />}
                  </div>
                  <div className="mt-3">
                    <span className="block text-sm font-semibold text-ink group-hover:text-accent">{s.title}</span>
                    <span className="mt-0.5 block text-xs text-ink-3">{s.sub}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <DataSourcesFooter fetchedAt={live?.fetchedAt} />
    </div>
  );
}
