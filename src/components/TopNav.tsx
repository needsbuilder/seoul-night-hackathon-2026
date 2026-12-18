"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { useState } from "react";

const LINKS = [
  { href: "/", label: "QR 허브" },
  { href: "/chair", label: "상인회장" },
  { href: "/owner/store-5", label: "사장님 채팅" },
  { href: "/guest/store-1", label: "손님 QR" },
  { href: "/stage", label: "시연 큰 화면" },
  { href: "/settlement", label: "결산서" },
];

export function TopNav({ dark = false, onReset }: { dark?: boolean; onReset?: () => void }) {
  const pathname = usePathname();
  const [resetting, setResetting] = useState(false);

  async function handleReset() {
    if (resetting) return;
    setResetting(true);
    try {
      await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset" }),
      });
      onReset?.();
      window.location.reload();
    } finally {
      setResetting(false);
    }
  }

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md ${
        dark
          ? "border-white/10 bg-[#0b0e14]/90 text-white"
          : "border-zinc-200 bg-white/90 text-zinc-900"
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-500" />
            <span className="text-[15px]">골목 매니저</span>
            <span className={`hidden text-xs font-medium sm:inline ${dark ? "text-zinc-400" : "text-zinc-500"}`}>
              needslab · 성수 시연
            </span>
          </Link>
        </div>

        <nav className="flex items-center gap-1 overflow-x-auto py-0.5">
          {LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith("/" + item.href.split("/")[1]);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3 sm:text-[13px] ${
                  active
                    ? dark
                      ? "bg-amber-500 text-zinc-950"
                      : "bg-zinc-900 text-white"
                    : dark
                      ? "text-zinc-300 hover:bg-white/10 hover:text-white"
                      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={handleReset}
          disabled={resetting}
          title="데모 상태 초기화"
          className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
            dark
              ? "border-white/15 text-zinc-300 hover:bg-white/10 hover:text-white"
              : "border-zinc-200 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
          }`}
        >
          <RotateCcw className={`h-3.5 w-3.5 ${resetting ? "animate-spin" : ""}`} />
          <span className="hidden md:inline">시연 초기화</span>
        </button>
      </div>
    </header>
  );
}
