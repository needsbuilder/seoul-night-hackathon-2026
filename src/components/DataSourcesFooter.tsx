import { cn } from "@/lib/cn";
import { AlleyMark } from "@/components/AlleyLogo";

export function DataSourcesFooter({ dark = false, fetchedAt }: { dark?: boolean; fetchedAt?: string }) {
  return (
    <footer
      className={cn(
        "border-t py-8 text-xs",
        dark ? "border-night-line bg-night text-night-ink-3" : "border-black/10 bg-paper text-ink-3"
      )}
    >
      <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="max-w-3xl space-y-1.5 leading-relaxed">
          <p className={cn("font-semibold", dark ? "text-night-ink-2" : "text-ink")}>
            데이터 출처: 서울 열린데이터광장 (서버 프록시 호출 · 5분 캐시)
          </p>
          <p>
            실시간 도시데이터 OA-21285 (성수카페거리 POI068, 뚝섬역 POI025) · 상권분석 추정매출 OA-15572 · 성동구
            일반음식점 인허가 OA-18655 · 지하철 첫차·막차 OA-15492 · 따릉이 실시간 대여 OA-15493 · 행정동별 생활인구(250m)
            OA-23016
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2.5 sm:text-right">
          <AlleyMark size={22} variant="mono" />
          <div>
            <p className={cn("font-semibold", dark ? "text-night-ink-2" : "text-ink")}>골목 매니저 · needslab</p>
            {fetchedAt && <p className="tabular-nums">데이터 갱신 {fetchedAt}</p>}
          </div>
        </div>
      </div>
    </footer>
  );
}
