"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Bike, Check, Loader2, Sparkles, Train } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { QrCodeBox } from "@/components/QrCodeBox";
import { formatLastTrainCountdown } from "@/lib/time";
import { btn } from "@/lib/ui";
import { cn } from "@/lib/cn";
import type { AppState, GuestTrip, SeoulLivePayload, Store } from "@/lib/types";

export default function GuestPassPage() {
  const params = useParams<{ storeId: string }>();
  const router = useRouter();
  const storeId = params?.storeId || "store-1";

  const [state, setState] = useState<AppState | null>(null);
  const [live, setLive] = useState<SeoulLivePayload | null>(null);
  const [trip, setTrip] = useState<GuestTrip | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadAll() {
    const [s, l] = await Promise.all([
      fetch("/api/state", { cache: "no-store" }),
      fetch("/api/seoul-live", { cache: "no-store" }),
    ]);
    if (s.ok) setState(await s.json());
    if (l.ok) setLive(await l.json());
  }

  useEffect(() => {
    loadAll();
    const id = setInterval(loadAll, 4000);
    return () => clearInterval(id);
  }, []);

  const primaries = state?.stores.filter((s) => s.role === "primary") ?? [];
  const from = state?.stores.find((s) => s.id === storeId) ?? primaries[0];

  const byQuiet = (a: Store, b: Store) => a.occupancy / Math.max(1, a.capacity) - b.occupancy / Math.max(1, b.capacity);
  const accepted = (state?.stores ?? []).filter((s) => s.role === "secondary" && s.status === "accepted");
  const differentType = accepted.filter((s) => s.licenseCategory !== from?.licenseCategory).sort(byQuiet);
  const options = (differentType.length >= 2 ? differentType : accepted).slice(0, 2);

  const thirdOption = (state?.stores ?? [])
    .filter(
      (s) =>
        s.role === "secondary" &&
        s.id !== trip?.toStoreId &&
        (s.status === "accepted" || s.status === "standby")
    )
    .sort(byQuiet)[0];

  const train =
    live?.lastTrains?.find((t) => t.station === "성수" && t.line.includes("02")) ??
    live?.lastTrains?.[0] ?? { line: "02호선", station: "성수", direction: "내선", lastTime: "245200", destination: "성수" };
  const countdown = formatLastTrainCountdown(train.lastTime, state?.campaign.simulatedTime);
  const bike = live?.seongsu?.bikes?.[0];

  const step = trip?.stage === "redeemed_3rd" ? 3 : trip ? 2 : 1;

  async function redeem(action: "redeem_2nd" | "redeem_3rd", to: Store) {
    if (busyId || !from) return;
    setBusyId(to.id);
    setError(null);
    try {
      const res = await fetch("/api/guest/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          action === "redeem_2nd"
            ? { action, fromStoreId: from.id, toStoreId: to.id }
            : { action, tripId: trip?.id, toStoreId: to.id }
        ),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "인증하지 못했습니다. 다시 시도해 주세요.");
      else {
        setTrip(data.trip);
        if (data.state) setState(data.state);
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <div className="hidden lg:block">
        <TopNav onReset={loadAll} />
      </div>

      <main className="mx-auto flex w-full max-w-[1180px] flex-1 items-start justify-center gap-10 lg:px-10 lg:py-8">
        <div className="flex min-h-dvh w-full flex-col overflow-hidden bg-white lg:min-h-0 lg:w-[404px] lg:shrink-0 lg:rounded-[2.25rem] lg:border lg:border-line lg:shadow-[0_20px_50px_rgba(17,24,39,0.12)]">
          <header className="bg-white px-5 pt-5">
            <div className="flex items-center justify-between text-xs text-ink-3">
              <Link href="/" className="flex items-center gap-1 hover:text-ink lg:invisible" aria-label="처음 화면으로">
                <ArrowLeft className="size-4" /> 처음
              </Link>
              <span className="rounded-full bg-sunken px-2.5 py-0.5 font-medium tabular-nums text-ink-2">
                {state?.campaign.simulatedTime ?? "19:30"} 기준 · 40분 유효
              </span>
            </div>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-ink">
              {step === 3 ? "3차까지 성수에서 즐기셨어요" : step === 2 ? "2차 혜택이 적용됐어요" : "2차, 어디로 갈까요?"}
            </h1>
            <p className="mt-1 text-sm text-ink-2">
              <span className="font-semibold text-accent">{from?.name ?? "제주한잔"}</span> 1차 인증 완료
            </p>

            <div className="mt-5" aria-label={`3단계 중 ${step}단계`}>
              <div className="flex gap-1.5">
                {[1, 2, 3].map((n) => (
                  <span key={n} className={cn("h-1.5 flex-1 rounded-full", n <= step ? "bg-accent" : "bg-line")} />
                ))}
              </div>
              <div className="mt-2 grid grid-cols-3 text-xs">
                {["1차 인증", "2차 혜택", "3차 잔류 보너스"].map((label, i) => (
                  <span key={label} className={i + 1 <= step ? "font-semibold text-accent" : "text-ink-3"}>
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </header>

          <div className="flex-1 px-5 py-5">
            {error && <p className="mb-4 rounded-xl border border-bad/40 bg-bad-soft px-3.5 py-2.5 text-sm text-bad">{error}</p>}

            {!trip && (
              <>
                <p className="text-xs font-medium text-ink-3">지금 자리가 있고 1차와 업종이 다른 추천 가게 두 곳</p>
                <ul className="mt-3 space-y-3">
                  {options.map((s) => (
                    <li key={s.id} className="rounded-2xl border border-line bg-sunken/70 p-4">
                      <div className="flex items-baseline justify-between gap-3">
                        <h2 className="text-lg font-semibold text-ink">{s.name}</h2>
                        <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-ink-2 shadow-2xs">
                          도보 {s.walkMinFromHub}분
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-3">{s.displayCategory}</p>
                      <div className="mt-3 rounded-xl bg-white p-3 shadow-2xs">
                        <p className="text-sm font-semibold text-ink">{s.defaultBenefit}</p>
                        <p className="mt-0.5 text-xs text-ink-3">혜택비는 상인회가 부담합니다</p>
                      </div>
                      {s.conditions && (
                        <p className="mt-2 text-xs font-medium text-accent">조건: {s.conditions}</p>
                      )}
                      <button
                        type="button"
                        disabled={busyId !== null}
                        onClick={() => redeem("redeem_2nd", s)}
                        className={`mt-3 w-full ${btn.primary}`}
                      >
                        {busyId === s.id && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                        도착했어요 · QR 인증
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {trip && (
              <div className="animate-fade-in">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-ok-soft px-3 py-1 text-xs font-semibold text-[#00854d]">
                  <Check className="size-3.5" aria-hidden="true" />
                  <span>
                    {trip.guestCode} · {step === 3 ? "3차 인증 완료" : "2차 인증 완료"}
                  </span>
                </div>
                <p className="mt-3 text-sm text-ink-3">
                  {step === 3
                    ? `${trip.fromStoreName} → ${trip.toStoreName} → ${trip.thirdStoreName}`
                    : `${trip.fromStoreName} → ${trip.toStoreName}`}
                </p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-ink">
                  {step === 3 ? trip.thirdStoreName : trip.toStoreName}
                </p>
                <div className="ai-iridescent-card-light mt-4 rounded-2xl p-4 shadow-sm">
                  <p className="text-xs font-medium text-ink-3">사장님께 이 화면을 보여 주세요</p>
                  <p className="mt-1.5 text-base font-semibold text-ink">
                    {step === 3 ? trip.thirdBenefitText : trip.benefitText}
                  </p>
                  <p className="mt-2 text-xs font-medium tabular-nums text-accent">
                    상인회 지원 {trip.benefitCostWon.toLocaleString()}원 · 자동 정산
                  </p>
                </div>

                {step === 2 && thirdOption && (
                  <div className="mt-5 rounded-2xl bg-sunken p-4">
                    <span className="inline-flex rounded-full bg-accent-pill px-2.5 py-0.5 text-xs font-semibold text-accent">
                      다른 동네로 가기 전에 한 곳 더
                    </span>
                    <h3 className="mt-2 text-lg font-semibold text-ink">{thirdOption.name}</h3>
                    <p className="text-xs text-ink-3">
                      {thirdOption.displayCategory} · 도보 {thirdOption.walkMinFromHub}분 · 3차 보너스 5,000원
                    </p>
                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={() => redeem("redeem_3rd", thirdOption)}
                      className={`mt-3 w-full ${btn.dark}`}
                    >
                      {busyId === thirdOption.id && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                      3차 도착 · QR 인증
                    </button>
                  </div>
                )}

                <div className="mt-5 flex items-center gap-4 text-sm">
                  <Link href="/stage" className="font-semibold text-accent underline underline-offset-4">
                    관제 화면에서 내 동선 보기
                  </Link>
                  <button type="button" onClick={() => setTrip(null)} className="text-ink-3 hover:text-ink">
                    새 손님으로 다시
                  </button>
                </div>
              </div>
            )}
          </div>

          <footer className="space-y-2.5 border-t border-line bg-sunken/70 px-5 py-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-ink-2">
                <Train className="size-4 text-accent" aria-hidden="true" />
                막차까지 <span className="font-semibold text-ink">{countdown.remainingText}</span>
              </span>
              <span className="text-xs tabular-nums text-ink-3">
                {train.line} {train.station} {countdown.formattedLastTime}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2 text-ink-2">
                <Bike className="size-4 shrink-0 text-ok" aria-hidden="true" />
                <span className="truncate">{bike?.name ?? "성수사거리 버스정류장 앞"}</span>
              </span>
              <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-xs font-medium tabular-nums text-ink shadow-2xs">
                따릉이 {bike?.available ?? 0}대
              </span>
            </div>
          </footer>
        </div>

        <aside className="hidden flex-1 space-y-6 lg:block">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
              <Sparkles className="size-3.5" aria-hidden="true" />
              손님 역할 체험 · 2차·3차 QR 릴레이
            </span>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink">
              1차에서 끝나지 않게, 성수 안에서 이어지게
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-2">
              1차와 업종이 겹치지 않고 사장님이 지금 받을 수 있다고 답한 가게만 추천합니다. 21시 이후 이탈이 늘어나는
              시간에는 AI가 3차 잔류 보너스를 켜서 다른 상권으로 빠져나가지 않게 붙잡습니다. 인증할 때마다 관제 화면 지도에
              동선이 그려집니다.
            </p>
          </div>

          <div className="rounded-3xl bg-sunken p-5">
            <p className="text-xs font-semibold text-ink-3">1차 가게 바꾸기</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {primaries.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setTrip(null);
                    router.push(`/guest/${s.id}`);
                  }}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-sm transition-colors",
                    s.id === from?.id
                      ? "bg-accent font-medium text-white shadow-xs"
                      : "bg-white text-ink-2 hover:bg-accent-soft hover:text-accent"
                  )}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div className="w-60">
            <QrCodeBox
              path={`/guest/${from?.id ?? "store-1"}`}
              size={120}
              label="내 휴대폰으로 열기"
              sublabel="1차 가게 테이블 QR과 같은 화면"
            />
          </div>
        </aside>
      </main>
    </div>
  );
}
