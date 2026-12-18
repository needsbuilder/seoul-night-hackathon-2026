"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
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
    <header className={cn("sticky top-0 z-40 border-b", dark ? "border-night-line bg-night" : "border-line bg-paper")}>
      <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-6 px-5 sm:px-8">
        <Link href="/" className="flex shrink-0 items-baseline gap-2">
          <span className={cn("text-base font-bold tracking-tight", dark ? "text-night-ink" : "text-ink")}>골목 매니저</span>
          <span className={cn("hidden text-xs sm:inline", dark ? "text-night-ink-3" : "text-ink-3")}>성수 · needslab</span>
        </Link>

        <nav className="flex h-full flex-1 items-stretch gap-5 overflow-x-auto" aria-label="화면 이동">
          {LINKS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex items-center whitespace-nowrap text-sm transition-colors",
                  active
                    ? dark
                      ? "font-semibold text-night-ink"
                      : "font-semibold text-ink"
                    : dark
                      ? "text-night-ink-3 hover:text-night-ink-2"
                      : "text-ink-3 hover:text-ink-2"
                )}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className={cn("absolute inset-x-0 -bottom-px h-0.5", dark ? "bg-night-ink" : "bg-ink")}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={handleReset}
          disabled={resetting}
          title="시연 데이터를 처음 상태로 되돌립니다"
          className={cn(
            "flex shrink-0 items-center gap-1.5 text-xs transition-colors",
            dark ? "text-night-ink-3 hover:text-night-ink" : "text-ink-3 hover:text-ink"
          )}
        >
          <RotateCcw className={cn("size-3.5", resetting && "animate-spin")} aria-hidden="true" />
          <span className="hidden md:inline">초기화</span>
        </button>
      </div>
    </header>
  );
}
