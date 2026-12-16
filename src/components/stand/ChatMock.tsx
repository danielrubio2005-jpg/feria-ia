"use client";
import { motion } from "motion/react";
import { BRANDS, type BrandId } from "@/content/brands";
import { ModelBadge } from "../ui/ModelBadge";

/** Ventana de chat simulada: burbuja del alumno + respuesta de la IA */
export function ChatMock({
  brand,
  user,
  children,
  label,
  tone = "neutral",
  className = "",
}: {
  brand?: BrandId;
  user: React.ReactNode;
  children: React.ReactNode;
  label?: React.ReactNode;
  tone?: "neutral" | "bad" | "good";
  className?: string;
}) {
  const border = tone === "bad" ? "border-bad/50" : tone === "good" ? "border-gold/70" : "border-line";
  const accent = brand ? BRANDS[brand].color : "#5FE3F0";
  return (
    <div className={`overflow-hidden rounded-2xl border bg-navy-900/90 shadow-[0_20px_60px_rgba(0,0,0,0.35)] ${border} ${className}`}>
      <div className="flex items-center justify-between gap-2 border-b border-line/60 bg-navy-950/70 px-3.5 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff6b6b]/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#ffd166]/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#6ee7a8]/70" />
        </div>
        <div className="flex min-w-0 items-center gap-2 text-sm">
          {brand && <ModelBadge id={brand} size={20} />}
          <span className="truncate font-semibold text-mist">{brand ? BRANDS[brand].name : "Tu IA"}</span>
        </div>
        <div className="min-w-[48px] text-right">{label}</div>
      </div>
      <div className="space-y-3 p-4">
        <div className="flex justify-end">
          <div className="max-w-[88%] rounded-2xl rounded-br-md bg-navy-600 px-3.5 py-2.5 text-[15px] leading-snug text-white">{user}</div>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.3 }}
          className="flex gap-2.5"
        >
          <span className="mt-1 h-6 w-1 shrink-0 rounded-full" style={{ background: accent }} aria-hidden />
          <div className="min-w-0 flex-1 text-[15px] leading-relaxed text-ink">{children}</div>
        </motion.div>
      </div>
    </div>
  );
}
