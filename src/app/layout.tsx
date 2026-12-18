import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "골목 매니저 | needslab - 2026 서울 야간경제 활성화 해커톤",
  description:
    "상인회가 목표와 예산만 맡기면 한가한 밤 골목 행사를 AI가 기획·협상·결산하는 상권 운영 에이전트",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="min-h-screen bg-[#f7f6f2] text-[#111318] antialiased selection:bg-amber-200 selection:text-zinc-950">
        {children}
      </body>
    </html>
  );
}
