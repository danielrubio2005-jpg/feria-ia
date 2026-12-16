"use client";
import { motion } from "motion/react";

/** Barras horizontales de una sola serie (magnitud) con etiqueta directa */
export function HBars({
  data,
  color = "#5FE3F0",
  unit = "",
  max,
  big = false,
}: {
  data: { label: string; value: number; color?: string; hint?: string }[];
  color?: string;
  unit?: string;
  max?: number;
  big?: boolean;
}) {
  const top = max ?? Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className={big ? "space-y-3" : "space-y-2"} role="list">
      {data.map((d) => (
        <li key={d.label} className="grid grid-cols-[minmax(84px,auto)_1fr_auto] items-center gap-3" title={d.hint ?? `${d.label}: ${d.value}${unit}`}>
          <span className={`truncate text-mist ${big ? "text-base" : "text-sm"}`}>{d.label}</span>
          <span className={`relative block overflow-hidden rounded-r-[4px] bg-navy-950/60 ${big ? "h-7" : "h-5"}`}>
            <motion.span
              className="absolute inset-y-0 left-0 rounded-r-[4px]"
              style={{ background: d.color ?? color }}
              initial={false}
              animate={{ width: `${(d.value / top) * 100}%` }}
              transition={{ type: "spring", damping: 26, stiffness: 140 }}
            />
          </span>
          <span className={`tabular-nums text-ink ${big ? "text-lg font-bold" : "text-sm font-semibold"}`}>
            {d.value}
            {unit}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Columnas de distribución 1-5 (o 0-N) */
export function Columns({
  values,
  labels,
  color = "#5FE3F0",
  height = 120,
}: {
  values: number[];
  labels: string[];
  color?: string;
  height?: number;
}) {
  const top = Math.max(1, ...values);
  return (
    <div className="flex items-end gap-2" style={{ height: height + 40 }}>
      {values.map((v, i) => (
        <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1" title={`${labels[i]}: ${v}`}>
          <span className="text-sm font-semibold tabular-nums text-ink">{v}</span>
          <motion.span
            className="w-full rounded-t-[4px]"
            style={{ background: color, minHeight: 2 }}
            initial={false}
            animate={{ height: (v / top) * height }}
            transition={{ type: "spring", damping: 26, stiffness: 140 }}
          />
          <span className="text-xs text-muted">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

/** Número protagonista con etiqueta */
export function Stat({ value, label, accent = false }: { value: string | number; label: string; accent?: boolean }) {
  return (
    <div className="glass rounded-[var(--radius-card)] p-4">
      <div className={`display text-4xl tabular-nums ${accent ? "text-gold" : "text-white"}`}>{value}</div>
      <div className="mt-1 text-sm text-muted">{label}</div>
    </div>
  );
}
