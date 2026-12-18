"use client";

import Link from "next/link";
import { AlleyMark } from "@/components/AlleyLogo";

export default function DownloadSketch() {
  return (
    <section id="get-started" aria-labelledby="download-title">
      <div className="download-content">
        <div className="app-icon-card" aria-hidden="true">
          <AlleyMark size={58} variant="warm" />
        </div>
        <div className="download-text">
          <h2 id="download-title">
            지금 바로 성수 골목을
            <br />
            움직여 보세요
          </h2>
          <p>
            상인회장 승인부터 사장님 QR 협상, 손님 2차·3차 이동과 다음 날 결산서까지 브라우저 하나로 바로 체험할 수 있습니다.
          </p>
          <div className="button-frame">
            <Link className="download-button" href="/stage">
              관제 화면 열기
            </Link>
          </div>
          <Link className="sub-link" href="/demo">
            3분 시연 런처에서 휴대폰 QR 열기
          </Link>
        </div>
      </div>
    </section>
  );
}
