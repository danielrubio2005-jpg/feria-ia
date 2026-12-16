"use client";
import { forwardRef, useMemo } from "react";
import { BrandMark } from "../ui/Brand";
import { QR } from "../ui/QR";

export type PosterFormat = "post" | "story" | "a4";
export const FORMATS: Record<PosterFormat, { w: number; h: number; label: string; hint: string }> = {
  post: { w: 1080, h: 1350, label: "4:5", hint: "WhatsApp e Instagram" },
  story: { w: 1080, h: 1920, label: "9:16", hint: "Stories y estados" },
  a4: { w: 1240, h: 1754, label: "A4", hint: "Imprimir (A4/A3)" },
};

export type PosterData = {
  standName: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  timeLabel: string;
  room: string;
  faculty: string;
  speakers: string;
  careers: string;
  qrUrl: string;
  shortUrl: string;
};

/** Red de nodos determinista (misma imagen en pantalla y en la descarga) */
function NetworkSvg({ w, h }: { w: number; h: number }) {
  const { nodes, edges } = useMemo(() => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const n = Array.from({ length: 70 }, () => ({ x: rnd() * w, y: rnd() * h, gold: rnd() < 0.12 }));
    const e: [number, number, number][] = [];
    for (let i = 0; i < n.length; i++)
      for (let j = i + 1; j < n.length; j++) {
        const d = Math.hypot(n[i]!.x - n[j]!.x, n[i]!.y - n[j]!.y);
        if (d < 190) e.push([i, j, d]);
      }
    return { nodes: n, edges: e };
  }, [w, h]);
  return (
    <svg width={w} height={h} className="absolute inset-0" aria-hidden>
      <defs>
        <radialGradient id="pg" cx="80%" cy="0%" r="90%">
          <stop offset="0" stopColor="#123a6b" stopOpacity="0.9" />
          <stop offset="1" stopColor="#071029" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill="#071029" />
      <rect width={w} height={h} fill="url(#pg)" />
      {edges.map(([a, b, d], k) => (
        <line key={k} x1={nodes[a]!.x} y1={nodes[a]!.y} x2={nodes[b]!.x} y2={nodes[b]!.y} stroke="#5FE3F0" strokeOpacity={0.16 * (1 - d / 190)} strokeWidth={1.2} />
      ))}
      {nodes.map((p, k) => (
        <circle key={k} cx={p.x} cy={p.y} r={p.gold ? 3.2 : 2.4} fill={p.gold ? "#E9B949" : "#5FE3F0"} fillOpacity={p.gold ? 0.7 : 0.45} />
      ))}
    </svg>
  );
}

const PROGRAM = [
  ["Modelos y fundamentos", "ChatGPT, Claude, Gemini, Copilot y Grok: cuál usar y cuándo razonar más."],
  ["Prompts por asignatura", "Mates, Micro/Macro, Estadística, Contabilidad y Marketing."],
  ["Trucos avanzados", "Apuntes → examen tipo test, modo socrático y caza de errores."],
  ["Test en vivo", "Compruebas lo aprendido al momento, desde tu portátil."],
];

/** Tamaños por formato (px a 1080 de ancho; se escalan con k) */
const SIZES: Record<PosterFormat, { pad: number; gap: number; title: number; sub: number; band: number; cardT: number; cardD: number; cardPad: number; num: number; giftT: number; date: number; qr: number; cols: string }> = {
  post: { pad: 52, gap: 22, title: 70, sub: 23, band: 20, cardT: 25, cardD: 18, cardPad: 16, num: 44, giftT: 28, date: 32, qr: 170, cols: "1fr 1fr" },
  story: { pad: 72, gap: 40, title: 100, sub: 30, band: 24, cardT: 33, cardD: 23, cardPad: 26, num: 58, giftT: 38, date: 44, qr: 280, cols: "1fr" },
  a4: { pad: 60, gap: 30, title: 78, sub: 25, band: 22, cardT: 28, cardD: 20, cardPad: 24, num: 50, giftT: 33, date: 36, qr: 215, cols: "1fr 1fr" },
};

export const Poster = forwardRef<HTMLDivElement, { data: PosterData; format: PosterFormat }>(function Poster({ data, format }, ref) {
  const { w, h } = FORMATS[format];
  const z = SIZES[format];
  const k = w / 1080; // escala tipográfica
  const gap = z.gap;
  return (
    <div ref={ref} style={{ width: w, height: h, fontFamily: "'Archivo Variable', sans-serif" }} className="relative overflow-hidden text-ink">
      <NetworkSvg w={w} h={h} />
      <div data-poster-body className="relative flex h-full flex-col" style={{ padding: `${z.pad * k}px ${64 * k}px ${z.pad * 0.85 * k}px`, gap: gap * k }}>
        {/* Cabecera */}
        <div className="flex items-center justify-between">
          <div className="flex items-center" style={{ gap: 16 * k }}>
            <BrandMark size={56 * k} />
            <span style={{ fontSize: 36 * k, fontStretch: "115%", fontWeight: 800, letterSpacing: "-0.01em" }}>{data.standName}</span>
          </div>
          <span style={{ fontSize: 22 * k, color: "#8fa3cc", fontWeight: 600 }}>{data.faculty}</span>
        </div>

        <div>
          <h1 style={{ fontSize: z.title * k, lineHeight: 0.98, fontStretch: "118%", fontWeight: 850, letterSpacing: "-0.025em", color: "#fff" }}>
            {data.title}
          </h1>
          <p style={{ marginTop: 18 * k, fontSize: z.sub * k, fontWeight: 700, color: "#5FE3F0", letterSpacing: "0.04em", textTransform: "uppercase", lineHeight: 1.25 }}>
            {data.subtitle}
          </p>
        </div>

        {/* Banda de carreras */}
        <div
          style={{
            fontSize: z.band * k,
            fontWeight: 800,
            letterSpacing: "0.12em",
            color: "#071029",
            background: "#5FE3F0",
            padding: `${11 * k}px ${18 * k}px`,
            borderRadius: 10 * k,
            textAlign: "center",
            textTransform: "uppercase",
          }}
        >
          {data.careers}
        </div>

        {/* Programa 1-4 */}
        <div className="grid" style={{ gridTemplateColumns: z.cols, gap: 14 * k }}>
          {PROGRAM.map(([t, d], i) => (
            <div
              key={t}
              style={{
                background: "linear-gradient(180deg, rgba(19,37,79,0.82), rgba(10,23,51,0.82))",
                border: `${1.5 * k}px solid rgba(95,227,240,0.45)`,
                boxShadow: `0 0 ${24 * k}px rgba(95,227,240,0.12)`,
                borderRadius: 18 * k,
                padding: `${z.cardPad * k}px ${20 * k}px`,
                display: "flex",
                gap: 16 * k,
                alignItems: "flex-start",
              }}
            >
              <span
                style={{
                  width: z.num * k,
                  height: z.num * k,
                  borderRadius: 999,
                  border: `${2 * k}px solid #E9B949`,
                  color: "#E9B949",
                  fontSize: z.num * 0.52 * k,
                  fontWeight: 800,
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </span>
              <span>
                <span style={{ display: "block", fontSize: z.cardT * k, fontWeight: 800, color: "#fff", lineHeight: 1.1 }}>{t}</span>
                <span style={{ display: "block", marginTop: 5 * k, fontSize: z.cardD * k, color: "#c9d6f2", lineHeight: 1.3 }}>{d}</span>
              </span>
            </div>
          ))}
        </div>

        {/* Regalo */}
        <div
          style={{
            border: `${3 * k}px solid #E9B949`,
            borderRadius: 18 * k,
            padding: `${16 * k}px ${24 * k}px`,
            background: "rgba(233,185,73,0.08)",
            boxShadow: `0 0 ${40 * k}px rgba(233,185,73,0.2)`,
          }}
        >
          <p style={{ fontSize: 20 * k, fontWeight: 800, color: "#E9B949", letterSpacing: "0.1em" }}>INCLUYE GRATIS</p>
          <p style={{ marginTop: 4 * k, fontSize: z.giftT * k, fontWeight: 800, color: "#fff", lineHeight: 1.15, fontStretch: "108%" }}>
            ASISTENTE IA DE ECONÓMICAS + PLANTILLA DE PROMPTS PARA EXÁMENES
          </p>
        </div>

        <div style={{ flex: 1 }} />

        {/* Pie */}
        <div className="flex items-end justify-between" style={{ gap: 28 * k }}>
          <div className="min-w-0 flex-1">
            <p style={{ fontSize: 21 * k, fontWeight: 700, color: "#5FE3F0", letterSpacing: "0.04em" }}>SOLO NECESITAS TU PORTÁTIL (SIN PROGRAMAR)</p>
            <div
              style={{
                marginTop: 12 * k,
                background: "#fff",
                color: "#071029",
                borderRadius: 14 * k,
                padding: `${16 * k}px ${22 * k}px`,
              }}
            >
              <p style={{ fontSize: z.date * k, fontWeight: 850, lineHeight: 1.05, fontStretch: "110%" }}>
                {data.dateLabel.toUpperCase()} · {data.timeLabel.toUpperCase()}
              </p>
              <p style={{ marginTop: 6 * k, fontSize: 21 * k, fontWeight: 700 }}>{data.room}</p>
            </div>
            <p style={{ marginTop: 12 * k, fontSize: 24 * k, fontWeight: 800, color: "#E9B949", letterSpacing: "0.06em" }}>100 % GRATIS · PLAZAS LIMITADAS</p>
            <p style={{ marginTop: 8 * k, fontSize: 17 * k, color: "#8fa3cc" }}>{data.speakers}</p>
          </div>
          <div className="flex flex-col items-center" style={{ gap: 10 * k }}>
            <p style={{ fontSize: 24 * k, fontWeight: 850, color: "#071029", background: "#E9B949", padding: `${8 * k}px ${16 * k}px`, borderRadius: 10 * k, letterSpacing: "0.04em" }}>
              RESERVA TU PLAZA
            </p>
            <div style={{ background: "#fff", borderRadius: 16 * k, padding: 10 * k }}>
              <QR value={data.qrUrl} size={Math.round(z.qr * k)} className="!rounded-none" />
            </div>
            <p style={{ fontSize: 16 * k, fontFamily: "'JetBrains Mono Variable', monospace", color: "#c9d6f2" }}>{data.shortUrl}</p>
          </div>
        </div>
      </div>
    </div>
  );
});
