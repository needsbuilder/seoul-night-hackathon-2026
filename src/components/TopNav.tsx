"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, RotateCcw } from "lucide-react";
import { useState } from "react";
import { AlleyMark } from "@/components/AlleyLogo";
import { cn } from "@/lib/cn";

const LINKS = [
  { href: "/", label: "홈" },
  { href: "/demo", label: "시연 런처" },
  { href: "/chair", label: "상인회장" },
  { href: "/stage", label: "관제 화면" },
  { href: "/owner/store-5", label: "사장님" },
  { href: "/guest/store-1", label: "손님" },
  { href: "/settlement", label: "결산" },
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
        "sticky top-0 z-40 border-b backdrop-blur-md",
        dark ? "border-night-line bg-night/95" : "border-line bg-white/95"
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center gap-4 px-5 sm:px-10">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <AlleyMark size={28} />
          <span className="flex items-baseline gap-1.5">
            <span className={cn("text-[17px] font-bold tracking-tight", dark ? "text-night-ink" : "text-ink")}>
              골목 매니저
            </span>
            <span className={cn("hidden text-xs sm:inline", dark ? "text-night-ink-3" : "text-ink-3")}>needslab</span>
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
                  "rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors",
                  active
                    ? dark
                      ? "bg-accent/20 font-semibold text-accent-bright"
                      : "bg-[#eceff8] font-semibold text-accent"
                    : dark
                      ? "text-night-ink-2 hover:bg-night-2 hover:text-night-ink"
                      : "text-ink-2 hover:bg-[#eceff8] hover:text-accent"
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
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors",
              dark
                ? "border-night-line bg-night-2 text-night-ink-2 hover:bg-night-3 hover:text-night-ink"
                : "border-line-strong bg-white text-ink-2 hover:bg-sunken hover:text-ink"
            )}
          >
            <RotateCcw className={cn("size-3.5", resetting && "animate-spin")} aria-hidden="true" />
            <span className="hidden sm:inline">초기화</span>
          </button>

          {pathname !== "/stage" && (
            <Link
              href="/stage"
              className="hidden items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-accent-hover md:inline-flex"
            >
              관제 화면
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
