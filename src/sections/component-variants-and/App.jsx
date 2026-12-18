"use client";

import Link from "next/link";
import { AlleyMark } from "@/components/AlleyLogo";

export function ComponentAnnouncement() {
  return (
    <section className="announcement" aria-label="라이브 QR 시연 안내">
      <div className="announcement__background" aria-hidden="true" />
      <div className="promo">
        <article className="promo__banner">
          <Link
            className="promo__banner__link"
            href="/demo"
            aria-label="3분 시연 런처에서 휴대폰 QR 체험 열기"
          />
          <div className="promo__preview" aria-hidden="true">
            <div className="promo__tile">
              <AlleyMark size={34} variant="obsidian" />
            </div>
            <span className="promo__chip">LIVE QR</span>
          </div>
          <div className="promo__text">
            <h3 className="promo__title">라이브 시연: 휴대폰 QR로 직접 체험해 보세요</h3>
            <p className="promo__blurb">
              앱 설치 없이 사장님 거절·조건 입력과 손님 2차·3차 인증을 하면 관제 지도에 바로 반영됩니다.{" "}
              <span className="promo__cta-inline">3분 시연 런처 열기</span>
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}

export default function App() {
  return <ComponentAnnouncement />;
}
