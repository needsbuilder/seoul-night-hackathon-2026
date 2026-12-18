"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Bike,
  CheckCircle2,
  MapPin,
  QrCode,
  Sparkles,
  Ticket,
  Train,
} from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { QrCodeBox } from "@/components/QrCodeBox";
import { UiverseLoader } from "@/components/UiverseElements";
import { formatLastTrainCountdown } from "@/lib/time";
import type { AppState, GuestTrip, SeoulLivePayload, Store } from "@/lib/types";

export default function GuestQrPage() {
  const params = useParams<{ storeId: string }>();
  const router = useRouter();
  const storeId = params?.storeId || "store-1";

  const [state, setState] = useState<AppState | null>(null);
  const [live, setLive] = useState<SeoulLivePayload | null>(null);
  const [redeemedTrip, setRedeemedTrip] = useState<GuestTrip | null>(null);
  const [busyStoreId, setBusyStoreId] = useState<string | null>(null);
  const [busyThird, setBusyThird] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function loadAll() {
    const [sRes, lRes] = await Promise.all([
      fetch("/api/state", { cache: "no-store" }),
      fetch("/api/seoul-live", { cache: "no-store" }),
    ]);
    if (sRes.ok) setState(await sRes.json());
    if (lRes.ok) setLive(await lRes.json());
  }

  useEffect(() => {
    loadAll();
    const id = setInterval(loadAll, 4000);
    // Pick 1 quiet 3rd-round retention candidate different from both 1st and 2nd stores
  const thirdCandidate: Store | undefined = (state?.stores || [])
    .filter(
      (s) =>
        s.role === "secondary" &&
        s.id !== redeemedTrip?.toStoreId &&
        s.id !== fromStore?.id &&
        (s.status === "accepted" || s.status === "standby")
    )
    .sort((a, b) => a.occupancy / Math.max(1, a.capacity) - b.occupancy / Math.max(1, b.capacity))[0];

  async function handleRedeem3rd(toStore: Store) {
    if (!redeemedTrip || busyThird) return;
    setBusyThird(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/guest/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "redeem_3rd",
          tripId: redeemedTrip.id,
          toStoreId: toStore.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "3차 인증에 실패했습니다.");
      } else {
        setRedeemedTrip(data.trip);
        if (data.state) setState(data.state);
      }
    } finally {
      setBusyThird(false);
    }
  }

  const currentStep = redeemedTrip?.stage === "redeemed_3rd" ? 3 : redeemedTrip ? 2 : 1;

  return () => clearInterval(id);
  }, []);

  const primaryStores = state?.stores.filter((s) => s.role === "primary") || [];
  const fromStore = state?.stores.find((s) => s.id === storeId) || primaryStores[0];

  const recommendedSecondaries: Store[] = (state?.stores || [])
    .filter(
      (s) =>
        s.role === "secondary" &&
        s.status === "accepted" &&
        s.licenseCategory !== fromStore?.licenseCategory
    )
    .sort((a, b) => a.occupancy / Math.max(1, a.capacity) - b.occupancy / Math.max(1, b.capacity))
    .slice(0, 2);

  const displaySecondaries =
    recommendedSecondaries.length >= 2
      ? recommendedSecondaries
      : (state?.stores || [])
          .filter((s) => s.role === "secondary" && s.status === "accepted")
          .slice(0, 2);

  const seongsuTrain =
    live?.lastTrains?.find((t) => t.station === "성수" && t.line.includes("02")) ||
    live?.lastTrains?.[0] || {
      line: "02호선",
      station: "성수",
      direction: "내선",
      lastTime: "245200",
      destination: "성수종착",
    };
  const countdown = formatLastTrainCountdown(seongsuTrain.lastTime, state?.campaign.simulatedTime);
  const nearestBike = live?.seongsu?.bikes?.[0];

  async function handleRedeem2nd(toStore: Store) {
    if (!fromStore || busyStoreId) return;
    setBusyStoreId(toStore.id);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/guest/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "redeem_2nd",
          fromStoreId: fromStore.id,
          toStoreId: toStore.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "인증에 실패했습니다.");
      } else {
        setRedeemedTrip(data.trip);
        if (data.state) setState(data.state);
      }
    } finally {
      setBusyStoreId(null);
    }
  }

  // Pick 1 quiet 3rd-round retention candidate different from both 1st and 2nd stores
  const thirdCandidate: Store | undefined = (state?.stores || [])
    .filter(
      (s) =>
        s.role === "secondary" &&
        s.id !== redeemedTrip?.toStoreId &&
        s.id !== fromStore?.id &&
        (s.status === "accepted" || s.status === "standby")
    )
    .sort((a, b) => a.occupancy / Math.max(1, a.capacity) - b.occupancy / Math.max(1, b.capacity))[0];

  async function handleRedeem3rd(toStore: Store) {
    if (!redeemedTrip || busyThird) return;
    setBusyThird(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/guest/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "redeem_3rd",
          tripId: redeemedTrip.id,
          toStoreId: toStore.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "3차 인증에 실패했습니다.");
      } else {
        setRedeemedTrip(data.trip);
        if (data.state) setState(data.state);
      }
    } finally {
      setBusyThird(false);
    }
  }

  const currentStep = redeemedTrip?.stage === "redeemed_3rd" ? 3 : redeemedTrip ? 2 : 1;

  return (
    <div className="flex min-h-screen flex-col bg-[#f2f0ea] text-[#111318]">
      <div className="hidden lg:block">
        <TopNav onReset={loadAll} />
      </div>

      <main className="mx-auto flex w-full max-w-[1040px] flex-1 items-start justify-center gap-8 px-3 py-3 lg:px-6 lg:py-5">
        {/* Mobile Boarding-Pass Style Night Alley Pass */}
        <div className="w-full max-w-[410px] shrink-0">
          {/* Mobile tiny top bar */}
          <div className="mb-3 flex items-center justify-between px-1 lg:hidden">
            <Link href="/" className="inline-flex items-center gap-1 text-xs font-bold text-zinc-600">
              <ArrowLeft className="h-3.5 w-3.5" /> 홈
            </Link>
            <div className="flex gap-1">
              {primaryStores.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setRedeemedTrip(null);
                    router.push(`/guest/${s.id}`);
                  }}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    s.id === fromStore?.id ? "bg-[#111318] text-white" : "bg-white text-zinc-600"
                  }`}
                >
                  {s.name.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-[32px] border border-black/8 bg-white shadow-2xl">
            {/* Dark Obsidian Ticket Top */}
            <div className="night-glow px-5 pt-5 pb-4 text-white">
              <div className="flex items-center justify-between text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-bold text-amber-400">
                  <Ticket className="h-3.5 w-3.5" /> 성수 골목 2차 패스
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 tabular-nums text-[10.5px] font-semibold text-zinc-300">
                  40분 유효 · {state?.campaign.simulatedTime || "19:30"}
                </span>
              </div>

              <h1 className="font-display mt-2.5 text-[24px] font-extrabold leading-tight tracking-tight">
                {redeemedTrip?.stage === "redeemed_3rd"
                  ? "성수 3차 잔류 완주!"
                  : redeemedTrip
                    ? "2차 혜택이 준비됐어요"
                    : "2차, 어디로 갈까요?"}
              </h1>
              <p className="mt-1 text-xs text-zinc-300">
                <strong className="text-white">{fromStore?.name || "제주한잔"}</strong> 1차 인증 완료 ·
                {state?.campaign.retentionRelayActive
                  ? " 21시 이탈 방지 3차 릴레이 보너스 활성화됨"
                  : " 지금 자리 있는 다른 업태 2곳만 골랐어요"}
              </p>

              {/* 3-Step Seongsu Retention Relay Track */}
              <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-2xl bg-white/[0.06] p-1.5 text-[10.5px]">
                {[
                  { n: 1, label: "1차 인증" },
                  { n: 2, label: "2차 혜택" },
                  { n: 3, label: "3차 잔류 보너스" },
                ].map((st) => {
                  const done = currentStep >= st.n;
                  return (
                    <div
                      key={st.n}
                      className={`flex items-center justify-center gap-1 rounded-xl py-1 font-bold transition ${
                        done ? "bg-amber-500 text-zinc-950" : "text-zinc-400"
                      }`}
                    >
                      <span>{done ? "✓" : `0${st.n}`}</span>
                      <span className="truncate">{st.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Ticket Body */}
            <div className="p-4">
              {errorMsg && (
                <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  {errorMsg}
                </div>
              )}

              {redeemedTrip ? (
                <div className="space-y-3">
                  <div className="animate-stamp rounded-3xl border border-emerald-200 bg-gradient-to-b from-emerald-50/90 to-white p-4 text-center">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md shadow-emerald-600/25">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <div className="mt-2.5 inline-block rounded-full bg-emerald-100 px-3 py-0.5 text-[11px] font-extrabold text-emerald-800">
                      {redeemedTrip.guestCode} ·{" "}
                      {redeemedTrip.stage === "redeemed_3rd" ? "1→2→3차 성수 잔류 완주" : "2차 QR 인증 완료"}
                    </div>
                    <h2 className="font-display mt-1.5 text-xl font-extrabold text-[#111318]">
                      {redeemedTrip.stage === "redeemed_3rd" ? redeemedTrip.thirdStoreName : redeemedTrip.toStoreName}
                    </h2>
                    {redeemedTrip.stage === "redeemed_3rd" && (
                      <p className="mt-0.5 text-[11px] font-semibold text-zinc-500">
                        동선: {redeemedTrip.fromStoreName} → {redeemedTrip.toStoreName} → {redeemedTrip.thirdStoreName}
                      </p>
                    )}

                    <div className="mt-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-extrabold text-amber-950">
                      {redeemedTrip.stage === "redeemed_3rd"
                        ? redeemedTrip.thirdBenefitText
                        : redeemedTrip.benefitText}
                    </div>

                    <p className="mt-2 text-[11px] leading-relaxed text-zinc-500">
                      이 화면을 사장님께 보여 주세요. 총 지원 혜택({redeemedTrip.benefitCostWon.toLocaleString()}원)은
                      성수 상인회 예산에서 자동 정산됩니다.
                    </p>
                  </div>

                  {/* 3rd-Round Lock-In Relay Offer (shown right after 2nd redemption!) */}
                  {redeemedTrip.stage === "redeemed_2nd" && thirdCandidate && (
                    <div className="rounded-3xl border border-amber-400/60 bg-[#11151f] p-4 text-white shadow-md">
                      <div className="flex items-center justify-between text-[10.5px]">
                        <span className="font-extrabold text-amber-400">
                          성수 이탈 방지 · 3차 잔류 릴레이 보너스
                        </span>
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-zinc-300">
                          도보 {thirdCandidate.walkMinFromHub}분
                        </span>
                      </div>
                      <div className="font-display mt-1.5 text-base font-extrabold">
                        다른 상권 대신 {thirdCandidate.name}에서 한 잔 더!
                      </div>
                      <p className="mt-1 text-[11px] text-zinc-300">
                        {thirdCandidate.displayCategory} · 상인회 추가 보너스 5,000원 (심야 웰컴 혜택)
                      </p>
                      <button
                        type="button"
                        disabled={busyThird}
                        onClick={() => handleRedeem3rd(thirdCandidate)}
                        className="ui-shimmer-btn ui-shimmer-btn--amber mt-3 w-full py-2.5 text-xs disabled:opacity-50"
                      >
                        {busyThird ? (
                          <>
                            <UiverseLoader size={14} color="#0b0e14" />
                            3차 잔류 보너스 인증 중...
                          </>
                        ) : (
                          `${thirdCandidate.name} 도착 · 3차 잔류 QR 인증`
                        )}
                      </button>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Link
                      href="/stage"
                      className="flex-1 rounded-2xl bg-[#111318] py-2.5 text-center text-xs font-extrabold text-white hover:bg-zinc-800"
                    >
                      큰 화면 지도 보기 →
                    </Link>
                    <button
                      type="button"
                      onClick={() => setRedeemedTrip(null)}
                      className="rounded-2xl border border-black/10 bg-white px-4 py-2.5 text-xs font-bold text-zinc-600 hover:bg-zinc-50"
                    >
                      새 팀 체험
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {displaySecondaries.map((s, idx) => (
                    <div
                      key={s.id}
                      className="ui-lift-card rounded-3xl p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-display text-xs font-extrabold text-amber-700">0{idx + 1}</span>
                            <h3 className="font-display text-[17px] font-extrabold text-[#111318]">{s.name}</h3>
                          </div>
                          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-zinc-500">
                            <MapPin className="h-3 w-3 shrink-0" /> {s.displayCategory} · 도보 {s.walkMinFromHub}분
                          </p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10.5px] font-extrabold text-emerald-800">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                          자리 있음
                        </span>
                      </div>

                      <div className="mt-2.5 rounded-2xl bg-amber-500/12 px-3 py-2">
                        <div className="text-[10px] font-bold text-amber-800">상인회 지원 혜택 (사장님 부담 0원)</div>
                        <div className="mt-0.5 text-[12.5px] font-extrabold text-[#111318]">{s.defaultBenefit}</div>
                      </div>

                      {s.conditions && (
                        <p className="mt-1.5 text-[11px] font-medium text-zinc-500">안내: {s.conditions}</p>
                      )}

                      <button
                        type="button"
                        disabled={busyStoreId !== null}
                        onClick={() => handleRedeem2nd(s)}
                        className="ui-shimmer-btn ui-shimmer-btn--obsidian mt-2.5 w-full py-2.5 text-xs disabled:opacity-50"
                      >
                        {busyStoreId === s.id ? (
                          <>
                            <UiverseLoader size={15} color="#f59e0b" />
                            2차 QR 인증 중...
                          </>
                        ) : (
                          <>
                            <QrCode className="h-3.5 w-3.5 text-amber-400" />
                            {s.name} 도착 · 2차 혜택 인증
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Perforated Ticket Divider */}
            <div className="ticket-divider mx-0" />

            {/* Compact Live Transit & Ttareungi Footer */}
            <div className="bg-[#faf9f6] px-5 py-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#111318]">
                  <Train className="h-4 w-4 text-amber-600" />
                  막차까지 <span className="text-amber-700">{countdown.remainingText}</span>
                </span>
                <span className="tabular-nums text-[11px] font-semibold text-zinc-500">
                  {seongsuTrain.line} {seongsuTrain.station}역 {countdown.formattedLastTime}
                </span>
              </div>

              <div className="mt-2.5 flex items-center justify-between rounded-2xl border border-black/[0.06] bg-white px-3.5 py-2.5 text-xs">
                <span className="flex items-center gap-1.5 truncate text-zinc-600">
                  <Bike className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span className="truncate">{nearestBike ? nearestBike.name : "514. 성수사거리 정류장"}</span>
                </span>
                <span className="ml-2 shrink-0 tabular-nums font-extrabold text-emerald-700">
                  {nearestBike?.available ?? 37}대 대여 가능
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Companion Panel */}
        <aside className="hidden flex-1 space-y-5 lg:block">
          <div className="card-paper rounded-[26px] p-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700">
              <Sparkles className="h-3.5 w-3.5" /> 손님 2차 이동 체험 (앱 설치 없음)
            </span>
            <h2 className="font-display mt-1.5 text-2xl font-extrabold text-[#111318]">
              1차 식사 후, 헛걸음 없는 2차 연결
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-zinc-600">
              1차 가게와 <strong>업태가 겹치지 않고</strong>, 사장님이 방금 받을 수 있다고 답한 한산한 2차 가게 2곳만
              실시간으로 추천합니다. 2차 인증을 누르면 <strong>큰 화면 카카오맵에 1차 → 2차 이동선</strong>이 즉시 그려집니다.
            </p>

            <div className="mt-4">
              <div className="text-[11px] font-bold text-zinc-500">1차 가게 변경</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {primaryStores.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setRedeemedTrip(null);
                      router.push(`/guest/${s.id}`);
                    }}
                    className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                      s.id === fromStore?.id
                        ? "border-[#111318] bg-[#111318] text-white"
                        : "border-black/10 bg-[#f7f6f2] text-zinc-700 hover:border-black/25"
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <QrCodeBox
            path={`/guest/${fromStore?.id || "store-1"}`}
            size={132}
            label="내 휴대폰으로 2차 패스 열기"
            sublabel="현장 1차 가게 테이블 QR과 동일한 화면입니다"
          />
        </aside>
      </main>
    </div>
  );
}
