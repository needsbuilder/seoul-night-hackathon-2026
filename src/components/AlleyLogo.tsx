"use client";

import { useId } from "react";

export function AlleyMark({ size = 28 }: { size?: number }) {
  const gradId = useId();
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
          <stop offset="0%" stopColor="#6161ff" />
          <stop offset="100%" stopColor="#8b5cf6" />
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
      <circle cx="7.5" cy="19.5" r="2.6" fill="#ffffff" />
      <circle cx="13.5" cy="10.5" r="2.6" fill="#ffffff" />
      <circle cx="20.5" cy="15.5" r="3" fill="#00e5a0" stroke="#ffffff" strokeWidth="1.2" />
    </svg>
  );
}
