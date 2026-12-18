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
    QRCode.toDataURL(url, { width: size * 2, margin: 1, color: { dark: "#17191d", light: "#ffffff" } })
      .then(setDataUrl)
      .catch(() => {});
  }, [path, size]);

  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-xl border p-4 text-center",
        dark ? "border-night-line bg-night-2" : "border-line bg-surface"
      )}
    >
      <div className="rounded-lg bg-surface p-2">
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
          "mt-2 max-w-full truncate font-mono text-2xs underline-offset-2 hover:underline",
          dark ? "text-night-ink-3" : "text-ink-3"
        )}
      >
        {path}
      </a>
    </div>
  );
}
