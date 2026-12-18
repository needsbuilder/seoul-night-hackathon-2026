"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";

/**
 * Uiverse.io Three-Body Orbital Loader (dovatgabriel/tidy-walrus-92, MIT)
 */
export function UiverseLoader({ size = 20, color = "#f59e0b" }: { size?: number; color?: string }) {
  return (
    <span
      className="ui-three-body"
      style={{ ["--uib-size" as string]: `${size}px`, ["--uib-color" as string]: color }}
      aria-label="로딩 중"
    >
      <span className="ui-three-body__dot" />
      <span className="ui-three-body__dot" />
      <span className="ui-three-body__dot" />
    </span>
  );
}

/**
 * Uiverse.io Rotating Ambient Spotlight Border Card (ElSombrero2/fresh-wombat-97, MIT)
 */
export function UiverseSpotlightCard({
  children,
  className = "",
  innerClassName = "",
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}) {
  return (
    <div className={`ui-spotlight-card ${className}`}>
      <div className={`ui-spotlight-card-inner ${innerClassName}`}>{children}</div>
    </div>
  );
}

/**
 * Uiverse.io Animated Celestial Day/Night Toggle Switch (MIT)
 */
export function UiverseCelestialToggle({
  isNight,
  onToggle,
  nightLabel = "야간",
  dayLabel = "주간",
}: {
  isNight: boolean;
  onToggle: () => void;
  nightLabel?: string;
  dayLabel?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      role="switch"
      aria-checked={isNight}
      aria-label={isNight ? nightLabel : dayLabel}
      className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0a0d14]/82 py-1 pr-3 pl-1.5 backdrop-blur-md transition hover:bg-[#0a0d14]"
    >
      <span className={`ui-celestial-switch ${isNight ? "ui-celestial-switch--night" : "ui-celestial-switch--day"}`}>
        <span className="ui-celestial-thumb">
          {isNight ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
        </span>
      </span>
      <span className="text-[11px] font-extrabold text-zinc-200">{isNight ? nightLabel : dayLabel}</span>
    </button>
  );
}
