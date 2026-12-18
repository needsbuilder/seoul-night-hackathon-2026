export function DataSourcesFooter({
  dark = false,
  fetchedAt,
}: {
  dark?: boolean;
  fetchedAt?: string;
}) {
  return (
    <footer
      className={`border-t py-6 text-xs ${
        dark ? "border-white/10 bg-[#0b0e14] text-zinc-400" : "border-zinc-200 bg-white text-zinc-500"
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <p className={`font-semibold ${dark ? "text-zinc-200" : "text-zinc-700"}`}>
            활용 공공데이터 출처 (서울 열린데이터광장 · 서버 호출 5분 캐시)
          </p>
          <p className="leading-relaxed">
            실시간 도시데이터 OA-21285 (성수카페거리 POI068 · 뚝섬역 POI025, 2026.12.18 실시간/재생) ·
            상권분석 추정매출 OA-15572 (2026년 2분기 21,133행) · 성동구 일반음식점 인허가 OA-18655 (2026.12.06) ·
            지하철 첫차·막차 OA-15492 · 따릉이 실시간 대여 OA-15493 · 행정동별 생활인구(250m) OA-23016 (2026.05~12)
          </p>
        </div>
        <div className="shrink-0 text-left sm:text-right">
          <div className="font-medium">팀 needslab · 골목 매니저</div>
          <div className="text-[11px] opacity-75">UI micro-interactions inspired by Uiverse.io (MIT)</div>
          {fetchedAt && <div className="tabular-nums opacity-80">최종 데이터 갱신: {fetchedAt}</div>}
        </div>
      </div>
    </footer>
  );
}
