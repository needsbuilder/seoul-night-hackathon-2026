export function formatLastTrainCountdown(lastTimeHHMMSS: string, referenceHHMM?: string): {
  formattedLastTime: string;
  remainingText: string;
  isTight: boolean;
} {
  const hh = parseInt(lastTimeHHMMSS.slice(0, 2), 10);
  const mm = parseInt(lastTimeHHMMSS.slice(2, 4), 10);
  const lastTotalMin = hh * 60 + mm;

  let curTotalMin: number;
  if (referenceHHMM && /^\d{2}:\d{2}$/.test(referenceHHMM)) {
    const [ch, cm] = referenceHHMM.split(":").map(Number);
    curTotalMin = (ch < 5 ? ch + 24 : ch) * 60 + cm;
  } else {
    const kst = new Date(Date.now() + 9 * 60 * 60 * 1000);
    const ch = kst.getUTCHours();
    const cm = kst.getUTCMinutes();
    curTotalMin = (ch < 5 ? ch + 24 : ch) * 60 + cm;
  }

  const diff = lastTotalMin - curTotalMin;
  const formattedLastTime = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  if (diff <= 0) {
    return { formattedLastTime, remainingText: "막차 마감 (따릉이·심야버스 안내)", isTight: true };
  }
  const remH = Math.floor(diff / 60);
  const remM = diff % 60;
  const remainingText = remH > 0 ? `${remH}시간 ${remM}분 남음` : `${remM}분 남음`;
  return { formattedLastTime, remainingText, isTight: diff <= 45 };
}
