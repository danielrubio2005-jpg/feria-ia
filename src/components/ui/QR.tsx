"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";

/** QR generado en el navegador (sin servicios externos) */
export function QR({
  value,
  size = 240,
  dark = "#071029",
  light = "#FFFFFF",
  className = "",
}: {
  value: string;
  size?: number;
  dark?: string;
  light?: string;
  className?: string;
}) {
  const [src, setSrc] = useState<string>("");
  useEffect(() => {
    QRCode.toDataURL(value, { width: size * 2, margin: 1, errorCorrectionLevel: "M", color: { dark, light } })
      .then(setSrc)
      .catch(() => setSrc(""));
  }, [value, size, dark, light]);
  if (!src) return <div style={{ width: size, height: size }} className={`rounded-xl bg-white/10 ${className}`} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} width={size} height={size} alt={`Código QR: ${value}`} className={`rounded-xl ${className}`} />;
}
