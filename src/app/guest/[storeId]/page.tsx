"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Bike, CheckCircle2, Clock, MapPin, QrCode, Sparkles, Train } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { formatLastTrainCountdown } from "@/lib/time";
import type { AppState, GuestTrip, SeoulLivePayload, Store } from "@/lib/types";

export default function GuestQrPage() {
  const params = useParams<{ storeId: string }>();
  const router = useRouter();
  const storeId = params?.storeId || "store-1";

  const [state, setState] = useState<AppState | null>(null);
  const [live, setLive] = useState<SeoulLivePayload | null>(null);
  const [activeTrip, setActiveTrip] = useState<GuestTrip | null>(null);
  const [redeemedTrip, setRedeemedTrip] = useState<GuestTrip | null>(null);
  const [busyStoreId, setBusyStoreId] = useState<string | null>(null);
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
    const id = setInterval(loadAll, 4500);
    return () => clearInterval(id);
  }, []);

  const primaryStores = state?.stores.filter((s) => s.role === "primary") || [];
  const fromStore = state?.stores.find((s) => s.id === storeId) || primaryStores[0];

  // Filter available 2nd-round stores: accepted, different category from 1st store, top 2 sorted by least occupancy
  const recommendedSecondaries: Store[] = (state?.stores || [])
    .filter(
      (s) =>
        s.role === "secondary" &&
        s.status === "accepted" &&
        s.licenseCategory !== fromStore?.licenseCategory
    )
    .sort((a, b) => a.occupancy / Math.max(1, a.capacity) - b.occupancy / Math.max(1, b.capacity))
    .slice(0, 2);

  // Fallback if category filter leaves < 2
  const displaySecondaries =
    recommendedSecondaries.length >= 2
      ? recommendedSecondaries
      : (state?.stores || [])
          .filter((s) => s.role === "secondary" && s.status === "accepted")
          .slice(0, 2);

  // Subway last train (2호선 성수/뚝섬)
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

  async function handleCheckin1st() {
    if (!fromStore) return;
    setErrorMsg(null);
    const res = await fetch("/api/guest/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "checkin_1st", fromStoreId: fromStore.id }),
    });
    const data = await res.json();
    if (data.trip) setActiveTrip(data.trip);
    if (data.state) setState(data.state);
  }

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
          tripId: activeTrip?.id,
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

  return (
    <div className="flex min-h-screen flex-col bg-[#f1f3f6] text-zinc-900">
      <TopNav onReset={loadAll} />

      <main className="mx-auto w-full max-w-[460px] flex-1 px-3 py-5 sm:px-4">
        {/* 1st Store Switcher for demo */}
        <div className="mb-3 flex items-center gap-1.5 overflow-x-auto pb-1">
          <span className="shrink-0 text-[11px] font-semibold text-zinc-500">1차 가게:</span>
          {primaryStores.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setRedeemedTrip(null);
                setActiveTrip(null);
                router.push(`/guest/${s.id}`);
              }}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${
                s.id === fromStore?.id
                  ? "border-zinc-900 bg-zinc-900 text-white"
                  : "border-zinc-200 bg-white text-zinc-600"
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>

        {/* Smartphone Card */}
        <div className="overflow-hidden rounded-[28px] border border-zinc-200 bg-white shadow-sm">
          {/* Header */}
          <div className="bg-[#11151f] px-5 pt-5 pb-4 text-white">
            <div className="flex items-center justify-between text-[11px] text-amber-400">
              <span className="inline-flex items-center gap-1 font-semibold">
                <QrCode className="h-3.5 w-3.5" /> 앱 설치 없는 QR 2차 안내
              </span>
              <span className="tabular-nums text-zinc-400">기준 시각 {state?.campaign.simulatedTime || "19:30"}</span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight">2차, 어디로 갈까요?</h1>
            <p className="mt-1 text-xs text-zinc-300">
              <strong className="text-white">{fromStore?.name || "제주한잔"}</strong>에서 1차 인증 완료 · 40분 동안 유효
            </p>
            {!activeTrip && !redeemedTrip && (
              <button
                type="button"
                onClick={handleCheckin1st}
                className="mt-3 rounded-lg bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-amber-300 hover:bg-white/20"
              >
                + 1차 QR 스캔 기록 남기기
              </button>
            )}
            {activeTrip && !redeemedTrip && (
              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-semibold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" /> {activeTrip.guestCode} 1차 인증 기록됨
              </div>
            )}
          </div>

          <div className="p-5">
            {errorMsg && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                {errorMsg}
              </div>
            )}

            {/* Redeemed Success Card */}
            {redeemedTrip ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <div className="mt-2 text-xs font-bold text-emerald-800">{redeemedTrip.guestCode} · 2차 QR 인증 완료</div>
                <h2 className="mt-1 text-xl font-extrabold text-zinc-900">{redeemedTrip.toStoreName}</h2>
                <p className="mt-2 rounded-xl bg-white px-3.5 py-2.5 text-sm font-bold text-amber-800 shadow-2xs">
                  {redeemedTrip.benefitText}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-zinc-600">
                  이 화면을 사장님께 보여 주세요. 혜택 비용({redeemedTrip.benefitCostWon.toLocaleString()}원)은
                  성수 상인회 지원 예산에서 자동 정산됩니다.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <Link
                    href="/stage"
                    className="rounded-xl bg-zinc-900 py-2.5 text-xs font-bold text-white hover:bg-zinc-800"
                  >
                    큰 화면 지도에서 내 이동 동선 보기 →
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setRedeemedTrip(null);
                      setActiveTrip(null);
                    }}
                    className="rounded-xl border border-zinc-300 bg-white py-2 text-xs font-semibold text-zinc-700"
                  >
                    다른 팀으로 다시 체험하기
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-3 flex items-center justify-between text-xs">
                  <span className="font-bold text-zinc-800">지금 바로 갈 수 있는 2차 추천 2곳</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700">
                    <Sparkles className="h-3 w-3" /> 다른 업태 · 자리 확인됨
                  </span>
                </div>

                <div className="space-y-3">
                  {displaySecondaries.map((s) => (
                    <div key={s.id} className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-base font-extrabold text-zinc-900">{s.name}</h3>
                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                              사장님 확인 자리 있음
                            </span>
                          </div>
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-zinc-500">
                            <MapPin className="h-3 w-3" /> {s.displayCategory} · 도보 {s.walkMinFromHub}분 · {s.address}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs font-bold text-amber-950">
                        혜택: {s.defaultBenefit}
                      </div>

                      {s.conditions && (
                        <p className="mt-2 text-[11px] text-zinc-600">사장님 안내: {s.conditions}</p>
                      )}

                      <button
                        type="button"
                        disabled={busyStoreId !== null}
                        onClick={() => handleRedeem2nd(s)}
                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 py-2.5 text-xs font-bold text-white transition hover:bg-zinc-800 disabled:opacity-50"
                      >
                        <QrCode className="h-3.5 w-3.5 text-amber-400" />
                        {busyStoreId === s.id ? "2차 QR 인증 처리 중..." : `${s.name} 도착 · 2차 QR 인증하기`}
                      </button>
                    </div>
                  ))}
                </div>

                <p className="mt-3 text-center text-[11px] text-zinc-500">
                  혜택은 성수 상인회 지원 예산으로 드립니다. 2차 가게 도착 후 QR을 한 번 더 찍어 주세요.
                </p>
              </>
            )}

            {/* Subway Last Train & Ttareungi Transit Card */}
            <div className="mt-5 rounded-2xl border border-zinc-900 bg-zinc-950 p-4 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                  <Train className="h-4 w-4" />
                  막차까지 {countdown.remainingText}
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                  <Clock className="h-3 w-3" /> 참고용 (OA-15492)
                </span>
              </div>
              <div className="mt-1.5 text-xs text-zinc-200 tabular-nums">
                {seongsuTrain.line} {seongsuTrain.station}역 {seongsuTrain.direction} 막차{" "}
                <strong>{countdown.formattedLastTime}</strong> ({seongsuTrain.destination}행)
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs">
                <span className="flex items-center gap-1.5 text-zinc-300">
                  <Bike className="h-4 w-4 text-emerald-400" />
                  {nearestBike ? nearestBike.name : "514. 성수사거리 버스정류장 앞"}
                </span>
                <span className="tabular-nums font-bold text-emerald-300">
                  따릉이 {nearestBike?.available ?? 37}대 대여 가능
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
