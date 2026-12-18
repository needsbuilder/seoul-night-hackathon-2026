"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { useState } from "react";

const PRIMARY_LINKS = [
  { href: "/", label: "홈" },
  { href: "/chair", label: "상인회장" },
  { href: "/stage", label: "큰 화면 관제" },
  { href: "/settlement", label: "결산서" },
];

const MOBILE_LINKS = [
  { href: "/owner/store-5", label: "사장님 체험" },
  { href: "/guest/store-1", label: "손님 패스" },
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

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith("/" + href.split("/")[1]);

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-xl ${
        dark
          ? "border-white/8 bg-[#0a0d14]/85 text-white"
          : "border-black/[0.06] bg-[#f7f6f2]/88 text-[#111318]"
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber-500" />
          </span>
          <span className="font-display text-[16px] font-extrabold tracking-tight">골목 매니저</span>
          <span
            className={`hidden rounded-full px-2 py-0.5 text-[11px] font-semibold md:inline-block ${
              dark ? "bg-white/8 text-zinc-400" : "bg-black/[0.05] text-zinc-500"
            }`}
          >
            needslab · 성수
          </span>
        </Link>

        {/* Segmented Navigation */}
        <nav className="flex items-center gap-1 overflow-x-auto py-0.5">
          <div
            className={`flex items-center gap-0.5 rounded-full p-1 ${
              dark ? "bg-white/[0.06]" : "bg-black/[0.045]"
            }`}
          >
            {PRIMARY_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold transition-all sm:px-3.5 sm:text-[13px] ${
                    active
                      ? dark
                        ? "bg-amber-500 text-zinc-950 shadow-xs"
                        : "bg-[#111318] text-white shadow-xs"
                      : dark
                        ? "text-zinc-300 hover:text-white"
                        : "text-zinc-600 hover:text-zinc-950"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <span className={`mx-1 hidden h-4 w-px sm:inline-block ${dark ? "bg-white/15" : "bg-black/10"}`} />

          <div className="hidden items-center gap-1 sm:flex">
            {MOBILE_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
                    active
                      ? dark
                        ? "border-amber-400 bg-amber-500/20 text-amber-300"
                        : "border-amber-600 bg-amber-50 text-amber-900"
                      : dark
                        ? "border-white/12 text-zinc-300 hover:border-white/25 hover:text-white"
                        : "border-black/10 bg-white text-zinc-700 hover:border-black/25"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Compact Reset */}
        <button
          type="button"
          onClick={handleReset}
          disabled={resetting}
          title="데모 상태 초기화"
          className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
            dark
              ? "border-white/12 text-zinc-300 hover:border-white/25 hover:bg-white/8 hover:text-white"
              : "border-black/10 bg-white text-zinc-600 hover:border-black/20 hover:text-zinc-950"
          }`}
        >
          <RotateCcw className={`h-3.5 w-3.5 ${resetting ? "animate-spin" : ""}`} />
          <span className="hidden lg:inline">초기화</span>
        </button>
      </div>
    </header>
  );
}
