"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlleyMark } from "@/components/AlleyLogo";

const NAV_ITEMS = [
  { label: "상인회장", href: "/chair" },
  { label: "관제 화면", href: "/stage" },
  { label: "사장님 협상", href: "/owner/store-5" },
  { label: "손님 릴레이", href: "/guest/store-1" },
  { label: "결산서", href: "/settlement" },
];

function ArrowIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function PrimaryCta({ hero = false }) {
  return (
    <Link className={"download " + (hero ? "hero-cta" : "")} href="/stage">
      {hero ? "관제 화면 열기" : "관제 화면"}
      <ArrowIcon />
    </Link>
  );
}

export default function NavigationAndHero() {
  const [mobile, setMobile] = useState(false);
  const closeRef = useRef(null);
  const toggleRef = useRef(null);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") {
        setMobile(false);
        if (mobile) toggleRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobile]);

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    if (mobile) closeRef.current?.focus();
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobile]);

  return (
    <div id="reconstruction">
      <div className="background" aria-hidden="true">
        <img
          src="https://assets.21st.dev/42nd/studio/db0135da660c418e170b50bbb52e355c33dfd4d2b6e74a8ed50ee702d533f417/assets/orbs.webp"
          alt=""
        />
      </div>

      <a className="skip" href="#content">
        본문 바로가기
      </a>

      <header className="header">
        <nav className="navigation" aria-label="주요 화면 이동">
          <button
            ref={toggleRef}
            type="button"
            className="mobile-toggle"
            aria-label="메뉴 열기"
            aria-expanded={mobile}
            onClick={() => setMobile(true)}
          >
            <span />
            <span />
          </button>

          <Link className="logo" href="/" aria-label="골목 매니저 홈">
            <AlleyMark size={30} variant="obsidian" />
            <span className="logo-wordmark">골목 매니저</span>
          </Link>

          <div className="desktop-pages">
            {NAV_ITEMS.map((item) => (
              <Link key={item.href} className="nav-link" href={item.href}>
                {item.label}
              </Link>
            ))}
          </div>

          <div className="auth">
            <Link className="sign-in" href="/demo">
              시연 런처
            </Link>
            <div className="nav-download">
              <PrimaryCta />
            </div>
          </div>
        </nav>
      </header>

      <div id="content">
        <section className="hero">
          <h1>
            골목의 밤을
            <br />
            다시 잇다.
          </h1>
          <div className="hero-aside">
            <p className="lead">
              상인회가 목표와 예산만 맡기면, AI가 서울 열린데이터를 읽고 사장님 협상부터 손님 2차·3차 이동과 아침 결산까지 이어갑니다.
            </p>
            <div className="hero-actions">
              <div className="button-rim">
                <PrimaryCta hero />
              </div>
              <Link className="secondary-link" href="/demo">
                3분 시연 런처 →
              </Link>
            </div>
            <p className="disclaimer">
              2026 서울 야간경제 활성화 해커톤 · 성수카페거리 실증 Working MVP
            </p>
          </div>
        </section>
      </div>

      <div
        className={"mobile-shade " + (mobile ? "shown" : "")}
        onClick={() => setMobile(false)}
      />

      <aside
        className={"mobile-menu " + (mobile ? "shown" : "")}
        aria-hidden={!mobile}
        inert={!mobile ? true : undefined}
      >
        <div className="mobile-actions">
          <button
            ref={closeRef}
            type="button"
            aria-label="메뉴 닫기"
            onClick={() => setMobile(false)}
          >
            ×
          </button>
          <Link href="/demo" onClick={() => setMobile(false)}>
            시연 런처
          </Link>
        </div>
        <div className="mobile-groups">
          <div className="mobile-group">
            <h2>실제 MVP 화면</h2>
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobile(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mobile-group">
            <h2>현장 시연</h2>
            <Link href="/demo" onClick={() => setMobile(false)}>
              3분 시연 런처 (휴대폰 QR)
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
