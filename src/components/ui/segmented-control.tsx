"use client";

/*!
 * Adapted from Halaska UI SegmentedControl (MIT License, https://ui.halaska.com),
 * styled as floating pill tabs matching the landing workspace controls.
 */

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type SegmentOption<T extends string> = { value: T; label: ReactNode };

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  tone = "light",
  size = "md",
  fullWidth = false,
  ariaLabel,
  className,
}: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  tone?: "light" | "night";
  size?: "sm" | "md";
  fullWidth?: boolean;
  ariaLabel?: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [thumb, setThumb] = useState<{ left: number; width: number } | null>(null);

  const update = useCallback(() => {
    const button = buttonRefs.current[value];
    if (button) setThumb({ left: button.offsetLeft, width: button.offsetWidth });
  }, [value]);

  useEffect(() => {
    update();
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [update, options.length]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = options.findIndex((o) => o.value === value);
    let next = -1;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % options.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + options.length) % options.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = options.length - 1;
    if (next < 0) return;
    event.preventDefault();
    const target = options[next];
    onChange(target.value);
    buttonRefs.current[target.value]?.focus();
  }

  const night = tone === "night";

  return (
    <div
      ref={containerRef}
      role="radiogroup"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative flex items-center rounded-full p-1",
        night ? "border border-night-line bg-night-2" : "border border-line bg-sunken",
        fullWidth ? "w-full" : "w-fit",
        className
      )}
    >
      {thumb && (
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-1 bottom-1 rounded-full",
            night ? "bg-accent shadow-sm" : "bg-accent-pill"
          )}
          style={{
            left: thumb.left,
            width: thumb.width,
            transition: "left 0.3s cubic-bezier(0.2, 0, 0, 1), width 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        />
      )}
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonRefs.current[option.value] = el;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative z-10 rounded-full whitespace-nowrap transition-colors",
              size === "sm" ? "px-3 py-1 text-xs" : "px-4 py-1.5 text-sm",
              fullWidth && "flex-1",
              active
                ? cn("font-semibold", night ? "text-white" : "text-ink")
                : night
                  ? "text-night-ink-2 hover:text-night-ink"
                  : "text-ink-3 hover:text-ink"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
