"use client";

import { useId } from "react";

export function AlleyMark({
  size = 28,
  variant = "obsidian",
}: {
  size?: number;
  variant?: "obsidian" | "warm" | "mono";
}) {
  const gradId = useId();

  if (variant === "mono") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="25"
          height="25"
          rx="7"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M7.5 19.5L13.5 10.5L20.5 15.5"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="7.5" cy="19.5" r="2.3" fill="currentColor" />
        <circle cx="13.5" cy="10.5" r="2.3" fill="currentColor" />
        <circle cx="20.5" cy="15.5" r="2.6" fill="currentColor" />
      </svg>
    );
  }

  if (variant === "warm") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id={gradId} x1="2" y1="2" x2="26" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f7bd2f" />
            <stop offset="55%" stopColor="#f8a57e" />
            <stop offset="100%" stopColor="#fc7a9b" />
          </linearGradient>
        </defs>
        <rect width="28" height="28" rx="8" fill={`url(#${gradId})`} />
        <path
          d="M7.5 19.5L13.5 10.5L20.5 15.5"
          stroke="#151515"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.9"
        />
        <circle cx="7.5" cy="19.5" r="2.5" fill="#151515" />
        <circle cx="13.5" cy="10.5" r="2.5" fill="#151515" />
        <circle cx="20.5" cy="15.5" r="3" fill="#ffffff" stroke="#151515" strokeWidth="1.4" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#26262a" />
          <stop offset="100%" stopColor="#121214" />
        </linearGradient>
      </defs>
      <rect width="28" height="28" rx="8" fill={`url(#${gradId})`} />
      <path
        d="M7.5 19.5L13.5 10.5L20.5 15.5"
        stroke="#ffffff"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.92"
      />
      <circle cx="7.5" cy="19.5" r="2.4" fill="#ffffff" />
      <circle cx="13.5" cy="10.5" r="2.4" fill="#ffffff" />
      <circle cx="20.5" cy="15.5" r="2.9" fill="#f7bd2f" stroke="#ffffff" strokeWidth="1.2" />
    </svg>
  );
}
