import "pretendard/dist/web/variable/pretendardvariable.css";
import "./globals.css";
import { Jua } from "next/font/google";
const jua = Jua({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-jua",
  preload: false,
});
export const metadata = {
  title: "골목매니저 | 자유식권 제휴 플랫폼",
  description:
    "행사와 동네 매장을 연결하고 자유식권 사용부터 정산 내역까지 함께 확인하세요.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={jua.variable}>
      <body>{children}</body>
    </html>
  );
}
