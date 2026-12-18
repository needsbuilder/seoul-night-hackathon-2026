"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function QrCodeBox({
  path,
  label,
  sublabel,
  size = 136,
  dark = false,
}: {
  path: string;
  label: string;
  sublabel?: string;
  size?: number;
  dark?: boolean;
}) {
  const [dataUrl, setDataUrl] = useState<string>("");
  const [fullUrl, setFullUrl] = useState<string>(path);

  useEffect(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = `${origin}${path}`;
    setFullUrl(url);
    QRCode.toDataURL(url, {
      width: size * 2,
      margin: 1,
      color: { dark: "#111827", light: "#FFFFFF" },
    })
      .then(setDataUrl)
      .catch(() => {});
  }, [path, size]);

  return (
    <div
      className={`flex flex-col items-center rounded-2xl border p-3.5 text-center ${
        dark ? "border-white/10 bg-white/[0.04]" : "border-zinc-200 bg-white"
      }`}
    >
      <div className="overflow-hidden rounded-xl bg-white p-2 shadow-xs">
        {dataUrl ? (
          <img src={dataUrl} alt={`${label} QR`} width={size} height={size} className="block" />
        ) : (
          <div style={{ width: size, height: size }} className="animate-pulse rounded bg-zinc-100" />
        )}
      </div>
      <div className={`mt-2.5 text-sm font-bold ${dark ? "text-white" : "text-zinc-900"}`}>{label}</div>
      {sublabel && (
        <div className={`mt-0.5 text-xs ${dark ? "text-zinc-400" : "text-zinc-500"}`}>{sublabel}</div>
      )}
      <a
        href={fullUrl}
        className={`mt-1.5 max-w-full truncate text-[11px] underline-offset-2 hover:underline ${
          dark ? "text-amber-400" : "text-amber-700"
        }`}
      >
        {path}
      </a>
    </div>
  );
}
