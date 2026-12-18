import { chromium } from "playwright";
import assert from "node:assert/strict";
const base = process.env.APP_URL || "http://127.0.0.1:3318";
const b = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
});
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.setDefaultTimeout(9000);
const click = (name) => p.getByRole("button", { name, exact: true }).click();
const role = (value) => p.getByLabel("역할 전환").selectOption(value);
const seen = (text) => p.getByText(text, { exact: true }).first().waitFor();
try {
  await p.goto(base);
  await click("추천 섭외안 보기");
  await seen("기본 추천 · 1곳");
  await click("1곳에 제안 보내기");
  await seen("시연 공간 안에서만 제안을 보냈어요.");
  await role("사장님");
  await click("정산은 믿어도 되나요?");
  await p.getByText(/부담되시면/).waitFor();
  await click("밤 9시부터 8명까지만 받을게요");
  await p.getByText(/21:00부터 8명/).waitFor();
  await click("이 조건으로 제휴 확정");
  await click("매장 QR 보기");
  const src = await p.getByAltText("QR 코드").getAttribute("src");
  await click("닫기");
  await role("참가자");
  const target = p.locator("section").filter({ hasText: "육전국밥 성수역점" });
  await target.getByRole("button", { name: "식권 사용" }).click();
  // Supply the actual merchant QR to the camera component via a canvas video track.
  await p.evaluate(async (url) => {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 420;
    const ctx = canvas.getContext("2d");
    navigator.mediaDevices.getUserMedia = async () => {
      const stream = canvas.captureStream(15);
      const timer = setInterval(() => {
        ctx.drawImage(image, 0, 0);
        if (!stream.active) clearInterval(timer);
      }, 60);
      return stream;
    };
  }, src);
  await p.locator("[name=amount]").fill("5000");
  await seen("쓰고 나면 2,000원 남아요.");
  await click("직원에게 보여주기");
  await click("매장 QR로 확인");
  await p.getByText("육전국밥 성수역점에서 5,000원 썼어요").waitFor();
  await seen("2,000원");
  await seen("30,000원 중 2,000원 남음");
  await p
    .locator("section")
    .filter({ hasText: "곰탕·돼지국밥" })
    .getByRole("button", { name: "식권 사용" })
    .click();
  await p.locator("[name=amount]").fill("1000");
  await click("직원에게 보여주기");
  await click("직원 확인");
  await p.getByText("백옥 성수에서 1,000원 썼어요").waitFor();
  await seen("30,000원 중 1,000원 남음");
  await role("사장님");
  await click("정산 대조");
  await p.locator("[name=expected]").fill("2");
  await p.locator("[name=issue]").fill("매장에는 두 건이에요");
  await click("차이 알리기");
  await seen("차이를 운영진에게 알렸어요.");
  await role("운영진");
  await click("정산 관리");
  await seen("454,000원");
  await p.getByText("확인 필요", { exact: true }).click();
  await click("매장에 확인 요청");
  await seen("매장에 확인 요청을 보냈어요.");
  await click("새 행사 등록");
  await p.locator("[name=name]").fill("두 번째 행사");
  await click("등록하고 매장 찾기");
  await seen("두 번째 행사");
  await seen("60명이 문제없이 이용할 매장을 찾고 있어요");
  await click("바로 보기");
  await seen("60명이 덜 붐비게 먹을 10곳을 골랐어요");
  await click("10곳에 제안 보내기");
  await click("2곳 확정, 8곳 답변 대기");
  await role("참가자");
  await seen("지금 사용 가능한 매장 2곳");
  await role("사장님");
  await click("매장 등록");
  await p.locator("[name=name]").fill("시연 매장");
  await p.locator("[name=distance]").fill("200");
  await p.locator("[name=max]").fill("12");
  await click("매장 등록하기");
  await click("제휴 신청하기");
  await seen("운영진에게 신청했어요.");
  await role("운영진");
  await p.getByText("시연 매장", { exact: true }).click();
  await click("참여 승인");
  await seen("참여를 승인했어요.");
  await click("공유하기");
  const url = await p.getByLabel("공유 링크").inputValue();
  const second = await b.newPage();
  await second.goto(url);
  await second.getByText("시연 매장", { exact: true }).waitFor();
  await click("닫기");
  await p.locator("nav").getByText("매장 찾기").click();
  await seen("어디가 한산한지 분석했어요");
  await p.locator("h1 button").click();
  await p.getByRole("button", { name: /성수 야간 해커톤/ }).click();
  await seen("성수카페거리 골목 분포도");
  await click("데이터 출처");
  await seen("서울 열린데이터광장 2종 결합");
  await click("닫기");
  for (const width of [360, 390, 768, 1024, 1366]) {
    await p.setViewportSize({ width, height: 844 });
    assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
  }
  assert.deepEqual(errors, []);
  console.log(
    "OK · 제안, 협상, QR 영상 인식, 직원 확인, 정산 이의, 신규 행사, 매장 찾기, 신규 매장, 지원 승인, 공간 공유, 골목 분포도, 열린데이터 2종, 모바일 너비",
  );
} catch (err) {
  console.error((await p.locator("body").innerText()).slice(-650));
  throw err;
} finally {
  await b.close();
}
const endpoint = base + "/api/event";
const post = (body) =>
  fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
const state = await (await post({ action: "start" })).json();
const attempt = {
  action: "use",
  id: state.id,
  event: state.events[0].id,
  version: state.version,
  shop: state.shops[0].id,
  ticket: "25",
  code: state.shops[0].code,
};
const concurrent = await Promise.all([post(attempt), post(attempt)]);
assert.deepEqual(concurrent.map((x) => x.status).sort(), [200, 409]);
const end = await (await fetch(endpoint + "?id=" + state.id)).json();
assert.equal(end.events[0].uses.length, 36);
console.log("OK · 동시 요청 2건 중 1건만 사용 처리");
