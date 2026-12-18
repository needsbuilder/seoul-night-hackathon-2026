"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { cn } from "@/lib/cn";

export function QrCodeBox({
  path,
  label,
  sublabel,
  size = 128,
  dark = false,
}: {
  path: string;
  label: string;
  sublabel?: string;
  size?: number;
  dark?: boolean;
}) {
  const [dataUrl, setDataUrl] = useState("");
  const [fullUrl, setFullUrl] = useState(path);

  useEffect(() => {
    const url = `${window.location.origin}${path}`;
    setFullUrl(url);
    QRCode.toDataURL(url, { width: size * 2, margin: 1, color: { dark: "#111318", light: "#ffffff" } })
      .then(setDataUrl)
      .catch(() => {});
  }, [path, size]);

  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-2xl border p-4 text-center transition-shadow",
        dark
          ? "border-night-line bg-night-3/70"
          : "border-line bg-white shadow-[0_8px_24px_rgba(17,24,39,0.06)]"
      )}
    >
      <div className="rounded-xl bg-white p-2.5 shadow-xs">
        {dataUrl ? (
          <img src={dataUrl} alt={`${label} QR 코드`} width={size} height={size} className="block" />
        ) : (
          <div style={{ width: size, height: size }} className="animate-pulse rounded bg-sunken" />
        )}
      </div>
      <div className={cn("mt-3 text-sm font-semibold", dark ? "text-night-ink" : "text-ink")}>{label}</div>
      {sublabel && <div className={cn("mt-0.5 text-xs", dark ? "text-night-ink-3" : "text-ink-3")}>{sublabel}</div>}
      <a
        href={fullUrl}
        className={cn(
          "mt-2 max-w-full truncate rounded-full px-2.5 py-0.5 font-mono text-2xs transition-colors",
          dark
            ? "bg-night-2 text-accent-bright hover:underline"
            : "bg-accent-soft text-accent hover:underline"
        )}
      >
        {path}
      </a>
    </div>
  );
}
