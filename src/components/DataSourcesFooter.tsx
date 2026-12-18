import { cn } from "@/lib/cn";

export function DataSourcesFooter({ dark = false, fetchedAt }: { dark?: boolean; fetchedAt?: string }) {
  return (
    <footer className={cn("border-t py-6 text-xs", dark ? "border-night-line text-night-ink-3" : "border-line text-ink-3")}>
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 sm:flex-row sm:justify-between sm:px-8">
        <div className="max-w-3xl space-y-1 leading-relaxed">
          <p className={cn("font-medium", dark ? "text-night-ink-2" : "text-ink-2")}>
            데이터 출처: 서울 열린데이터광장 (서버에서 호출, 5분 캐시)
          </p>
          <p>
            실시간 도시데이터 OA-21285 (성수카페거리 POI068, 뚝섬역 POI025, 2026.12.18 실시간·재생) · 상권분석 추정매출
            OA-15572 (2026년 2분기) · 성동구 일반음식점 인허가 OA-18655 (2026.12.06) · 지하철 첫차·막차 OA-15492 · 따릉이
            실시간 대여 OA-15493 · 행정동별 생활인구(250m) OA-23016 (2026.05~12)
          </p>
          <p>
            UI 컴포넌트 일부: 21st.dev Activity Timeline(olewandowski1), Segmented Control(Halaska UI, MIT)을 수정해 사용
          </p>
        </div>
        <div className="shrink-0 sm:text-right">
          <p className={cn("font-medium", dark ? "text-night-ink-2" : "text-ink-2")}>needslab · 골목 매니저</p>
          {fetchedAt && <p className="tabular-nums">데이터 갱신 {fetchedAt}</p>}
        </div>
      </div>
    </footer>
  );
}
