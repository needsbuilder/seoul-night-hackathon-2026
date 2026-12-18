"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, RotateCcw } from "lucide-react";
import { useState } from "react";
import { AlleyMark } from "@/components/AlleyLogo";
import { cn } from "@/lib/cn";

const LINKS = [
  { href: "/", label: "홈" },
  { href: "/chair", label: "상인회장" },
  { href: "/stage", label: "관제 화면" },
  { href: "/owner/store-5", label: "사장님 협상" },
  { href: "/guest/store-1", label: "손님 릴레이" },
  { href: "/settlement", label: "결산서" },
  { href: "/demo", label: "시연 런처" },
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
      className={cn(
        "sticky top-0 z-40 border-b backdrop-blur-xl",
        dark ? "border-night-line bg-night/90" : "border-black/8 bg-paper/90"
      )}
    >
      <div className="mx-auto flex h-[76px] max-w-[1400px] items-center gap-4 px-5 sm:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 transition-opacity hover:opacity-75">
          <AlleyMark size={28} variant={dark ? "warm" : "obsidian"} />
          <span className="flex items-baseline gap-1.5">
            <span className={cn("text-[17px] font-bold tracking-tight", dark ? "text-night-ink" : "text-[#151515]")}>
              골목 매니저
            </span>
          </span>
        </Link>

        <nav className="ml-2 flex flex-1 items-center gap-1 overflow-x-auto py-1" aria-label="화면 이동">
          {LINKS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-xl px-3 py-2 text-sm whitespace-nowrap transition-all",
                  active
                    ? dark
                      ? "bg-night-3 font-semibold text-white shadow-xs"
                      : "bg-white font-semibold text-[#151515] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                    : dark
                      ? "font-medium text-night-ink-2 hover:bg-night-2 hover:text-night-ink"
                      : "font-semibold text-[#151515]/70 hover:text-[#151515]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            disabled={resetting}
            title="시연 데이터를 처음 상태로 되돌립니다"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors",
              dark
                ? "border-night-line bg-night-2 text-night-ink-2 hover:bg-night-3 hover:text-night-ink"
                : "border-black/10 bg-white text-ink-2 shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:bg-[#fafaf9] hover:text-ink"
            )}
          >
            <RotateCcw className={cn("size-3.5", resetting && "animate-spin")} aria-hidden="true" />
            <span className="hidden sm:inline">초기화</span>
          </button>

          {pathname !== "/stage" && (
            <Link
              href="/stage"
              className="sketch-btn-dark hidden items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-semibold text-white transition-all md:inline-flex"
            >
              관제 화면
              <ArrowRight className="size-3.5 opacity-70" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
