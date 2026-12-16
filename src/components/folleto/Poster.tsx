"use client";
import "@fontsource-variable/caveat";
import { forwardRef, type CSSProperties } from "react";
import { BrandMark } from "../ui/Brand";
import { ModelBadge } from "../ui/ModelBadge";
import { QR } from "../ui/QR";

export type PosterFormat = "post" | "story" | "a4";
export const FORMATS: Record<PosterFormat, { w: number; h: number; label: string; hint: string }> = {
  post: { w: 1080, h: 1350, label: "4:5", hint: "WhatsApp e Instagram" },
  story: { w: 1080, h: 1920, label: "9:16", hint: "Stories y estados" },
  a4: { w: 1240, h: 1754, label: "A4", hint: "Imprimir (A4/A3)" },
};

export type PosterData = {
  hook: string;
  standName: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  room: string;
  seats: string;
  faculty: string;
  speakers: string;
  careers: string;
  qrUrl: string;
  shortUrl: string;
};

/* Paleta del cartel */
const NAVY = "#071029";
const GOLD = "#E9B949";
const CYAN = "#5FE3F0";
const PAPER = "#F7F9FC";
const INK = "#14213D";
const RED = "#E0393E";
const BLUE_PEN = "#2856C9";
const MUTED = "#8fa3cc";
const HAND = "'Caveat Variable', cursive";

/** Preguntas del «examen»: son el programa del stand */
const QUESTIONS = [
  "¿Qué IA uso para cada asignatura?",
  "Prompts que te explican Micro, Macro y Estadística paso a paso",
  "De tus apuntes a un test tipo examen en 1 minuto",
  "Test en vivo desde tu portátil para comprobar lo aprendido",
];

type Size = {
  padY: number;
  padX: number;
  gap: number;
  head: number;
  hook: number;
  h1: number;
  title: number;
  q: number;
  grade: number;
  nQ: number;
  date: number;
  tsub: number;
  qr: number;
  burst: number;
  gift: number;
  note: number;
  foot: number;
  cols: boolean;
};

/** Tamaños por formato (px sobre 1080 de ancho; se escalan con k) */
const SIZES: Record<PosterFormat, Size> = {
  post: { padY: 42, padX: 58, gap: 15, head: 21, hook: 58, h1: 150, title: 29, q: 21, grade: 76, nQ: 3, date: 40, tsub: 20, qr: 172, burst: 200, gift: 23, note: 44, foot: 16, cols: true },
  story: { padY: 92, padX: 66, gap: 24, head: 26, hook: 76, h1: 158, title: 36, q: 26, grade: 94, nQ: 3, date: 44, tsub: 23, qr: 240, burst: 210, gift: 26, note: 52, foot: 20, cols: false },
  a4: { padY: 56, padX: 66, gap: 24, head: 23, hook: 64, h1: 150, title: 31, q: 23, grade: 86, nQ: 4, date: 42, tsub: 22, qr: 215, burst: 210, gift: 24, note: 48, foot: 18, cols: true },
};

/* ---------- Trazos a mano (SVG) ---------- */
function Tick({ size, color = RED }: { size: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden style={{ flexShrink: 0 }}>
      <path d="M5 21 C 9 25, 12 29, 15 34 C 19 22, 27 11, 37 4" fill="none" stroke={color} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Scribble({ w, h, color = RED }: { w: number; h: number; color?: string }) {
  return (
    <svg width={w} height={h} viewBox="0 0 200 140" preserveAspectRatio="none" aria-hidden style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <path
        d="M150 16 C 108 0, 38 8, 16 44 C -4 78, 34 130, 104 128 C 172 126, 200 86, 186 50 C 174 20, 128 6, 84 14"
        fill="none"
        stroke={color}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Arrow({ w, h, color = CYAN, flip = false }: { w: number; h: number; color?: string; flip?: boolean }) {
  return (
    <svg width={w} height={h} viewBox="0 0 160 150" aria-hidden style={{ transform: flip ? "scaleX(-1)" : undefined, overflow: "visible" }}>
      <path d="M18 8 C 70 6, 120 30, 128 128" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" />
      <path d="M104 106 L 129 134 L 148 102" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Burst({ size, k }: { size: number; k: number }) {
  const pts = Array.from({ length: 36 }, (_, i) => {
    const r = i % 2 === 0 ? 50 : 42;
    const a = (i / 36) * Math.PI * 2;
    return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
  return (
    <div style={{ position: "relative", width: size, height: size, transform: "rotate(11deg)", filter: `drop-shadow(0 ${8 * k}px ${16 * k}px rgba(0,0,0,0.45))` }}>
      <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden style={{ position: "absolute", inset: 0 }}>
        <polygon points={pts} fill={GOLD} />
        <circle cx="50" cy="50" r="35" fill="none" stroke={NAVY} strokeOpacity="0.25" strokeWidth="0.8" strokeDasharray="2 2" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center", color: NAVY }}>
        <div>
          <div style={{ fontSize: size * 0.2, fontWeight: 900, fontStretch: "118%", letterSpacing: "-0.02em", lineHeight: 0.9 }}>GRATIS</div>
          <div style={{ fontFamily: HAND, fontSize: size * 0.17, fontWeight: 700, lineHeight: 1, marginTop: size * 0.02 }}>45 minutos</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Piezas ---------- */
function ExamPaper({ z, k }: { z: Size; k: number }) {
  const q = z.q * k;
  const line = q * 1.72;
  const paper: CSSProperties = {
    position: "relative",
    background: PAPER,
    backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent ${line - 1.5 * k}px, #D3E2F4 ${line - 1.5 * k}px, #D3E2F4 ${line}px)`,
    color: INK,
    borderRadius: 8 * k,
    padding: `${24 * k}px ${28 * k}px ${22 * k}px ${58 * k}px`,
    transform: "rotate(-1.6deg)",
    boxShadow: `0 ${20 * k}px ${50 * k}px rgba(0,0,0,0.5)`,
  };
  return (
    <div style={paper}>
      <span style={{ position: "absolute", top: 0, bottom: 0, left: 38 * k, width: 2 * k, background: "#F2A3A6" }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 * k }}>
        <div>
          <p style={{ fontSize: q * 1.04, fontWeight: 850, fontStretch: "110%", lineHeight: 1.05 }}>Examen final de enero</p>
          <p style={{ marginTop: 6 * k, fontSize: q * 0.82, fontWeight: 600, color: "#55627d", display: "flex", alignItems: "baseline", gap: 10 * k }}>
            Nombre:
            <span style={{ fontFamily: HAND, fontSize: q * 1.7, fontWeight: 700, color: BLUE_PEN, lineHeight: 0.8 }}>Tú</span>
          </p>
        </div>
        <div style={{ textAlign: "center", flexShrink: 0 }}>
          <p style={{ fontSize: q * 0.7, fontWeight: 700, color: "#55627d" }}>Nota</p>
          <div style={{ position: "relative", width: z.grade * k * 1.5, height: z.grade * k * 1.02, display: "grid", placeItems: "center" }}>
            <Scribble w={z.grade * k * 1.5} h={z.grade * k * 1.02} />
            <span style={{ fontFamily: HAND, fontSize: z.grade * k, fontWeight: 700, color: RED, lineHeight: 1, transform: "rotate(-6deg)" }}>10</span>
          </div>
        </div>
      </div>
      <div style={{ marginTop: 10 * k, display: "flex", flexDirection: "column", gap: q * 0.62 }}>
        {QUESTIONS.slice(0, z.nQ).map((text, i) => (
          <div key={text} style={{ display: "flex", alignItems: "flex-start", gap: 12 * k }}>
            <span style={{ fontSize: q, fontWeight: 850, minWidth: q * 1.1, lineHeight: 1.25 }}>{i + 1}.</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: q, fontWeight: 650, lineHeight: 1.25, textWrap: "balance" }}>{text}</p>
              {i === 0 && (
                <div style={{ marginTop: 8 * k, display: "flex", gap: 8 * k }}>
                  {(["chatgpt", "claude", "gemini", "copilot", "grok"] as const).map((id) => (
                    <ModelBadge key={id} id={id} size={Math.round(q * 1.3)} />
                  ))}
                </div>
              )}
            </div>
            <Tick size={q * 1.45} />
          </div>
        ))}
      </div>
      <p style={{ marginTop: q * 0.6, fontFamily: HAND, fontSize: q * 1.45, fontWeight: 700, color: RED, transform: "rotate(-3deg)", textAlign: "right", lineHeight: 1 }}>
        ¡Así da gusto corregir!
      </p>
    </div>
  );
}

function GiftSticker({ z, k }: { z: Size; k: number }) {
  return (
    <div
      style={{
        position: "relative",
        background: CYAN,
        color: NAVY,
        borderRadius: 16 * k,
        padding: `${26 * k}px ${24 * k}px ${22 * k}px`,
        transform: "rotate(3.5deg)",
        boxShadow: `0 ${14 * k}px ${30 * k}px rgba(0,0,0,0.4)`,
      }}
    >
      <span
        style={{
          position: "absolute",
          top: -15 * k,
          left: "50%",
          width: 120 * k,
          height: 32 * k,
          marginLeft: -60 * k,
          background: "rgba(255,255,255,0.55)",
          transform: "rotate(-5deg)",
        }}
      />
      <p style={{ fontFamily: HAND, fontSize: z.gift * k * 1.55, fontWeight: 700, lineHeight: 0.95 }}>Te llevas de regalo</p>
      <p style={{ marginTop: 10 * k, fontSize: z.gift * k, fontWeight: 850, lineHeight: 1.2, textWrap: "balance" }}>
        Un asistente IA de Economía y una plantilla de prompts para exámenes
      </p>
    </div>
  );
}

function ScanNote({ z, k, align = "left" }: { z: Size; k: number; align?: "left" | "right" }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: align === "left" ? "flex-start" : "flex-end" }}>
      <p style={{ fontFamily: HAND, fontSize: z.note * k, fontWeight: 700, color: CYAN, lineHeight: 0.95, transform: "rotate(-3deg)", textAlign: align }}>
        ¡Escanéame y
        <br />
        reserva tu plaza!
      </p>
      <div style={{ marginTop: 4 * k, alignSelf: align === "left" ? "center" : "flex-end", marginRight: align === "right" ? z.qr * k * 0.25 : 0 }}>
        <Arrow w={z.note * k * 2.1} h={z.note * k * 1.9} />
      </div>
    </div>
  );
}

function Ticket({ data, z, k }: { data: PosterData; z: Size; k: number }) {
  const r = 20 * k;
  const notch = 17 * k;
  return (
    <div style={{ display: "flex", filter: `drop-shadow(0 ${14 * k}px ${26 * k}px rgba(0,0,0,0.45))` }}>
      <div style={{ flex: 1, minWidth: 0, background: GOLD, color: NAVY, borderRadius: `${r}px 0 0 ${r}px`, padding: `${24 * k}px ${30 * k}px` }}>
        <p style={{ fontSize: z.tsub * k * 0.9, fontWeight: 750, opacity: 0.8 }}>Tu entrada al stand «{data.standName}»</p>
        <p style={{ marginTop: 6 * k, fontSize: z.date * k, fontWeight: 900, fontStretch: "106%", lineHeight: 1.02, letterSpacing: "-0.015em", textWrap: "balance" }}>{data.dateLabel}</p>
        <p style={{ marginTop: 10 * k, fontSize: z.tsub * k, lineHeight: 1.3 }}>
          <b style={{ fontWeight: 800 }}>{data.timeLabel}</b>
          <br />
          <span style={{ fontWeight: 600 }}>{data.room}</span>
        </p>
        <div style={{ marginTop: 14 * k, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 * k }}>
          {data.seats && (
            <span style={{ background: NAVY, color: GOLD, fontSize: z.tsub * k, fontWeight: 850, padding: `${6 * k}px ${14 * k}px`, borderRadius: 999 }}>{data.seats}</span>
          )}
          <span style={{ fontSize: z.tsub * k * 0.92, fontWeight: 650 }}>Trae tu portátil. No hace falta programar.</span>
        </div>
        <p style={{ marginTop: 12 * k, fontSize: z.tsub * k * 0.78, fontWeight: 600 }}>
          O entra en <span style={{ fontFamily: "'JetBrains Mono Variable', monospace", fontWeight: 700 }}>{data.shortUrl}</span>
        </p>
      </div>
      <div
        style={{
          position: "relative",
          background: "#fff",
          color: NAVY,
          borderRadius: `0 ${r}px ${r}px 0`,
          borderLeft: `${3 * k}px dashed rgba(7,16,41,0.35)`,
          padding: `${18 * k}px ${20 * k}px ${14 * k}px`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 8 * k,
        }}
      >
        <span style={{ position: "absolute", left: -notch - 1.5 * k, top: -notch, width: notch * 2, height: notch * 2, borderRadius: 999, background: NAVY }} />
        <span style={{ position: "absolute", left: -notch - 1.5 * k, bottom: -notch, width: notch * 2, height: notch * 2, borderRadius: 999, background: NAVY }} />
        <QR value={data.qrUrl} size={Math.round(z.qr * k)} className="!rounded-none" />
        <p style={{ fontSize: z.tsub * k * 1.05, fontWeight: 900, fontStretch: "108%" }}>Reserva gratis</p>
      </div>
    </div>
  );
}

export const Poster = forwardRef<HTMLDivElement, { data: PosterData; format: PosterFormat }>(function Poster({ data, format }, ref) {
  const { w, h } = FORMATS[format];
  const z = SIZES[format];
  const k = w / 1080;
  const cell = 36 * k;
  return (
    <div
      ref={ref}
      style={{
        width: w,
        height: h,
        fontFamily: "'Archivo Variable', sans-serif",
        backgroundColor: NAVY,
        backgroundImage: [
          `radial-gradient(ellipse at 85% 0%, rgba(30,74,140,0.75), rgba(7,16,41,0) 60%)`,
          `linear-gradient(rgba(95,227,240,0.075) ${1.2 * k}px, transparent ${1.2 * k}px)`,
          `linear-gradient(90deg, rgba(95,227,240,0.075) ${1.2 * k}px, transparent ${1.2 * k}px)`,
        ].join(", "),
        backgroundSize: `100% 100%, ${cell}px ${cell}px, ${cell}px ${cell}px`,
      }}
      className="relative overflow-hidden text-ink"
    >
      <div data-poster-body className="relative flex h-full flex-col overflow-hidden" style={{ padding: `${z.padY * k}px ${z.padX * k}px ${z.padY * 0.8 * k}px`, gap: z.gap * k }}>
        {/* Cabecera */}
        <div className="flex items-center" style={{ gap: 14 * k }}>
          <BrandMark size={z.head * 2 * k} />
          <span style={{ fontSize: z.head * k, fontWeight: 700, color: "#c9d6f2" }}>{data.faculty}</span>
        </div>

        {/* Gancho + título */}
        <div style={{ position: "relative" }}>
          <p style={{ fontFamily: HAND, fontSize: z.hook * k, fontWeight: 700, color: CYAN, lineHeight: 1, transform: "rotate(-2.5deg)", transformOrigin: "left", marginLeft: 4 * k }}>
            {data.hook}
          </p>
          <h1
            style={{
              marginTop: 8 * k,
              fontSize: z.h1 * k,
              lineHeight: 0.86,
              fontStretch: "125%",
              fontWeight: 900,
              letterSpacing: "-0.035em",
              color: "#fff",
              textShadow: `${7 * k}px ${7 * k}px 0 ${GOLD}`,
              textWrap: "balance",
            }}
          >
            {data.standName}
          </h1>
          <div style={{ position: "absolute", right: 0, top: (z.hook + 8 + z.h1 * 0.86 + (z.cols ? -z.burst * 0.1 : 14)) * k }}>
            <Burst size={z.burst * k} k={k} />
          </div>
          <p style={{ marginTop: 22 * k, maxWidth: format === "story" ? "92%" : "80%", fontSize: z.title * k, fontWeight: 650, color: "#e4ebfa", lineHeight: 1.2, textWrap: "balance" }}>
            {data.title}
          </p>
        </div>

        {/* Examen + regalo */}
        {z.cols ? (
          <div style={{ display: "grid", gridTemplateColumns: "61fr 39fr", gap: 30 * k, alignItems: "start", marginTop: 6 * k }}>
            <ExamPaper z={z} k={k} />
            <div style={{ display: "flex", flexDirection: "column", gap: 26 * k, paddingTop: 22 * k }}>
              <GiftSticker z={z} k={k} />
              <ScanNote z={z} k={k} align="right" />
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 34 * k, marginTop: 8 * k }}>
            <ExamPaper z={z} k={k} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30 * k, alignItems: "end" }}>
              <GiftSticker z={z} k={k} />
              <ScanNote z={z} k={k} align="right" />
            </div>
          </div>
        )}

        <div style={{ flex: 1, minHeight: 0 }} />

        <Ticket data={data} z={z} k={k} />

        {/* Pie */}
        <div style={{ fontSize: z.foot * k, color: MUTED, lineHeight: 1.3 }}>
          <p>
            Te lo cuentan <b style={{ color: "#c9d6f2" }}>{data.speakers}</b>. Para estudiantes de {data.careers}.
          </p>
          <p style={{ fontSize: z.foot * k * 0.75, marginTop: 2 * k, opacity: 0.75 }}>Stand de estudiantes. Los logos de cada IA pertenecen a sus empresas.</p>
        </div>
      </div>
    </div>
  );
});
