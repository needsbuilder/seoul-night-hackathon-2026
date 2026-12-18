"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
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
    <div className="flex min-h-screen flex-col bg-paper">
      <TopNav />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-5 py-10 sm:px-8 lg:py-14">
        <section className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-7">
            <span className="sketch-badge">
              3분 시연 런처 · 성수카페거리 실증
            </span>
            <h1 className="font-display mt-4 text-4xl font-semibold leading-[1.15] tracking-tight text-[#1c1c1e] sm:text-5xl">
              한가한 밤 골목에
              <br />
              손님을 잇는 시연 콘솔
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-2">
              상인회는 목표와 예산만 정합니다. 골목 매니저가 서울 열린데이터로 약한 시간대를 찾고, 사장님과 조건을 맞추고,
              손님을 2차·3차 가게로 이어 준 뒤 다음 날 순증 매출로 결산합니다.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <div className="rounded-[20px] bg-gradient-to-r from-[#fc7a9b] to-[#b47eee] p-1 shadow-[inset_0_0.5px_1px_rgba(0,0,0,0.12)]">
                <Link href="/stage" className={btn.primary}>
                  관제 화면 열기
                  <ArrowRight className="size-4 opacity-75" aria-hidden="true" />
                </Link>
              </div>
              <Link href="/chair" className={btn.secondary}>
                상인회장 화면
              </Link>
              <Link href="/" className={btn.secondary}>
                랜딩 홈
              </Link>
            </div>

            <dl className="mt-9 grid grid-cols-3 gap-3">
              <div className="sketch-card p-4">
                <dt className="text-xs font-medium text-ink-3">성수카페거리 지금</dt>
                <dd className="mt-1.5 text-lg font-semibold text-ink">{pop?.congestLevel || "불러오는 중"}</dd>
                <dd className="mt-0.5 text-xs tabular-nums text-ink-3">
                  {pop ? `${pop.min.toLocaleString()}~${pop.max.toLocaleString()}명` : "-"}
                </dd>
              </div>
              <div className="sketch-card p-4">
                <dt className="text-xs font-medium text-ink-3">2차 이상 연결</dt>
                <dd className="mt-1.5 text-lg font-semibold tabular-nums text-accent">{trips}팀</dd>
                <dd className="mt-0.5 text-xs text-ink-3">추천 가게 {active}곳</dd>
              </div>
              <div className="sketch-card p-4">
                <dt className="text-xs font-medium text-ink-3">예산 집행</dt>
                <dd className="mt-1.5 text-lg font-semibold tabular-nums text-ink">{(spent / 10000).toFixed(1)}만 원</dd>
                <dd className="mt-0.5 text-xs tabular-nums text-ink-3">한도 {(limit / 10000).toFixed(0)}만 원</dd>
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
            <div className="sketch-card sketch-rainbow-edge p-6 pb-8">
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
          </aside>
        </section>

        <section className="sketch-card mt-12 p-6 sm:p-8">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#1c1c1e]">3분 시연 순서</h2>
              <p className="mt-1 text-xs text-ink-3">각 카드를 누르면 해당 시연 화면으로 바로 이동합니다.</p>
            </div>
            <span className="rounded-full bg-paper px-3 py-1 text-xs font-semibold tabular-nums text-ink">
              {doneCount} / {steps.length} 진행
            </span>
          </div>
          <div className="mt-4 flex gap-1.5" aria-hidden="true">
            {steps.map((s) => (
              <span
                key={s.title}
                className={cn("h-1.5 flex-1 rounded-full transition-colors", s.done ? "bg-[#151515]" : "bg-black/10")}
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
                    s.done ? "border-black/12 bg-paper/60" : "border-black/8 bg-white"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "flex size-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
                        s.done ? "bg-[#151515] text-white" : "bg-sunken text-ink-3"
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
