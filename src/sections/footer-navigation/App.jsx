"use client";

import React from "react";
import Link from "next/link";
import { AlleyMark } from "@/components/AlleyLogo";

const GROUPS = [
  {
    title: "실제 MVP 화면",
    links: [
      { label: "상인회장 화면", href: "/chair", external: false },
      { label: "21시 관제 화면", href: "/stage", external: false },
      { label: "사장님 QR 협상", href: "/owner/store-5", external: false },
      { label: "손님 2차·3차 릴레이", href: "/guest/store-1", external: false },
      { label: "다음 날 아침 결산서", href: "/settlement", external: false },
    ],
  },
  {
    title: "시연 안내",
    links: [
      { label: "홈으로", href: "/", external: false },
      { label: "3분 시연 런처 (QR)", href: "/demo", external: false },
      { label: "성수카페거리 실시간 관제", href: "/stage", external: false },
      { label: "카드사 PoC 확장 계획", href: "/settlement", external: false },
    ],
  },
  {
    title: "서울 열린데이터 출처",
    links: [
      { label: "실시간 도시데이터 (OA-21285)", href: "https://data.seoul.go.kr", external: true },
      { label: "상권 추정매출 (OA-15572)", href: "https://data.seoul.go.kr", external: true },
      { label: "성동구 음식점 인허가 (OA-18655)", href: "https://data.seoul.go.kr", external: true },
      { label: "지하철 막차 · 따릉이 · 생활인구", href: "https://data.seoul.go.kr", external: true },
    ],
  },
];

function ExternalArrow() {
  return (
    <svg
      className="external-arrow"
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        d="M10.5 8H16v5.5M16 8l-7.5 7.5"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function FooterNavigation() {
  return (
    <footer className="footer" aria-label="골목 매니저 하단 안내">
      <section className="footer-content">
        <nav className="footer-nav" aria-label="하단 링크">
          {GROUPS.map((group) => (
            <div className="nav-group" key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.links.map((link) => (
                  <li key={link.label}>
                    {link.external ? (
                      <a
                        className="nav-link"
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {link.label}
                        <ExternalArrow />
                      </a>
                    ) : (
                      <Link className="nav-link" href={link.href}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="footer-bottom">
          <div className="logo">
            <Link href="/" aria-label="골목 매니저 홈">
              <AlleyMark size={22} variant="mono" />
              <span>골목 매니저</span>
            </Link>
          </div>
          <p className="copyright">© 2026 needslab · 골목 매니저</p>
          <p className="meta-note">2026 서울 야간경제 활성화 해커톤</p>
        </div>
      </section>
    </footer>
  );
}
