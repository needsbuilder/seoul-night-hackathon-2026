"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Clock, Radio, Sparkles, Store, Users } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { QrCodeBox } from "@/components/QrCodeBox";
import { DataSourcesFooter } from "@/components/DataSourcesFooter";
import type { AppState, SeoulLivePayload } from "@/lib/types";

export default function HomePage() {
  const [state, setState] = useState<AppState | null>(null);
  const [live, setLive] = useState<SeoulLivePayload | null>(null);

  useEffect(() => {
    const load = () => {
      fetch("/api/state")
        .then((r) => r.json())
        .then(setState)
        .catch(() => {});
      fetch("/api/seoul-live")
        .then((r) => r.json())
        .then(setLive)
        .catch(() => {});
    };
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, []);

  const acceptedSecondary = state?.stores.filter((s) => s.role === "secondary" && s.status === "accepted").length ?? 3;
  const completedTrips = state?.trips.filter((t) => t.stage === "redeemed_2nd").length ?? 6;
  const seongsuPop = live?.seongsu?.population;

  return (
    <div className="min-h-screen bg-[#f6f7f9] text-zinc-900">
      <TopNav />

      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
        {/* Hero Bento Grid */}
        <section className="grid gap-5 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-3xl bg-[#11151f] p-7 text-white shadow-sm lg:col-span-7 sm:p-9">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-400">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1">
                  <Radio className="h-3.5 w-3.5" />
                  2026 서울 야간경제 활성화 해커톤 · 주제 01 골목 연결
                </span>
                <span className="text-zinc-400">성수카페거리 · 뚝섬역 라이브 시연</span>
              </div>
              <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                상인회가 목표와 예산만 맡기면,
                <br />
                <span className="text-amber-400">AI가 기획·협상·결산하는</span> 골목 매니저
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
                고정 할인 쿠폰 앱이 아닙니다. 서울 열린데이터 6종으로 약한 시간대와 한산한 업종을 찾고,
                사장님이 거절하거나 조건을 달면 스스로 대체 가게와 동선을 다시 짜는 상권 운영 에이전트입니다.
              </p>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/stage"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-amber-400"
              >
                시연 큰 화면 열기
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/chair"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                상인회장 화면
              </Link>
              <Link
                href="/settlement"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                다음 날 결산서
              </Link>
            </div>
          </div>

          {/* Live Status Snapshot */}
          <div className="grid grid-cols-2 gap-4 lg:col-span-5">
            <div className="col-span-2 rounded-3xl border border-zinc-200 bg-white p-6">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
                <span>서울 실시간 도시데이터 (성수카페거리 OA-21285)</span>
                <span className="tabular-nums text-amber-700">{seongsuPop?.time || "실시간 수신"}</span>
              </div>
              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-3xl font-extrabold tracking-tight text-zinc-900">
                  {seongsuPop?.congestLevel || "약간 붐빔"}
                </span>
                <span className="tabular-nums text-sm font-medium text-zinc-500">
                  {seongsuPop
                    ? `${seongsuPop.min.toLocaleString()}~${seongsuPop.max.toLocaleString()}명`
                    : "38,000~40,000명"}
                </span>
              </div>
              <p className="mt-2 text-xs text-zinc-600">
                실시간 상권:{" "}
                <strong className="text-zinc-900">{live?.seongsu?.commercial?.level || "바쁜"}</strong> · 한산 업종:{" "}
                <strong className="text-amber-700">
                  {live?.seongsu?.commercial?.categories
                    ?.filter((c) => c.level === "한산한")
                    .map((c) => c.mid)
                    .slice(0, 3)
                    .join(", ") || "한식, 일식/중식/양식"}
                </strong>
              </p>
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-white p-5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-500">
                <Store className="h-3.5 w-3.5 text-amber-600" />
                2차 추천 활성 가게
              </div>
              <div className="mt-2 tabular-nums text-3xl font-extrabold text-zinc-900">{acceptedSecondary}곳</div>
              <p className="mt-1 text-xs text-zinc-500">성동구 인허가 실데이터 기반</p>
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-white p-5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-500">
                <Users className="h-3.5 w-3.5 text-amber-600" />
                2차 연결 완료 팀
              </div>
              <div className="mt-2 tabular-nums text-3xl font-extrabold text-zinc-900">{completedTrips}팀</div>
              <p className="mt-1 tabular-nums text-xs text-zinc-500">
                집행 {(state?.campaign.budgetSpentWon ?? 38500).toLocaleString()}원 /{" "}
                {((state?.campaign.budgetLimitWon ?? 500000) / 10000).toFixed(0)}만 원
              </p>
            </div>
          </div>
        </section>

        {/* Judge & Audience QR Experience Hub */}
        <section className="mt-8 rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-zinc-900">
                심사위원 · 청중 즉시 체험 QR (앱 설치 없음)
              </h2>
              <p className="mt-1 text-sm text-zinc-600">
                휴대폰 카메라로 스캔하면 바로 사장님 협상이나 손님 2차 연결을 체험할 수 있고, 결과가 시연 큰 화면에 실시간 반영됩니다.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
              <Sparkles className="h-3.5 w-3.5" />
              AI 에이전트 엔진: OpenAI GPT-6.3 Astra (7개 도구 호출)
            </span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <QrCodeBox
              path="/owner/store-5"
              label="사장님 역할 체험 (미루성수)"
              sublabel="거절하거나 '22시 이후, 테이블 2개만' 입력"
            />
            <QrCodeBox
              path="/guest/store-1"
              label="손님 역할 체험 (1차 제주한잔)"
              sublabel="2차 추천 2곳·막차·따릉이 확인 후 QR 인증"
            />
            <QrCodeBox
              path="/chair"
              label="상인회장 화면"
              sublabel="목표·예산 지시, 근거 3줄 확인 및 승인"
            />
            <QrCodeBox
              path="/stage"
              label="시연 큰 화면 (성수 지도)"
              sublabel="실시간 동선·판단 로그·21시 타임점프"
            />
          </div>
        </section>

        {/* 3-Minute Demo Flow */}
        <section className="mt-6 rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 text-sm font-bold text-zinc-900">
            <Clock className="h-4 w-4 text-amber-600" />
            본선 3분 라이브 시연 순서 (기획안 6-2 기준)
          </div>
          <ol className="mt-4 grid gap-3 sm:grid-cols-5">
            {[
              { step: "1. 목표 지시", href: "/chair", desc: "상인회장 화면에서 목표·예산 50만 원 입력 및 승인" },
              { step: "2. 사장님 협상", href: "/owner/store-5", desc: "청중이 QR로 조건·거절 입력 -> AI 대체 가게 섭외" },
              { step: "3. 손님 2차 이동", href: "/guest/store-1", desc: "1차 QR -> 2차 추천·막차 확인 -> 2차 QR 인증" },
              { step: "4. 21시 타임점프", href: "/stage", desc: "포차 만석 감지 -> 할인 확대 대신 동선 전환·연장" },
              { step: "5. 아침 결산서", href: "/settlement", desc: "버튼 하나로 혜택비 1원당 골목 순증 매출 결산" },
            ].map((item) => (
              <Link
                key={item.step}
                href={item.href}
                className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 transition hover:border-amber-500 hover:bg-amber-50/40"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-zinc-900">
                    <span>{item.step}</span>
                    <CheckCircle2 className="h-3.5 w-3.5 text-zinc-300 group-hover:text-amber-600" />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-600">{item.desc}</p>
                </div>
                <span className="mt-3 text-[11px] font-semibold text-amber-700">바로 이동 →</span>
              </Link>
            ))}
          </ol>
        </section>
      </main>

      <DataSourcesFooter fetchedAt={live?.fetchedAt} />
    </div>
  );
}
