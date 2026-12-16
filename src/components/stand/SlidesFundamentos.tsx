"use client";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BookOpen,
  Brain,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  GraduationCap,
  Lightbulb,
  MessagesSquare,
  MousePointerClick,
  Newspaper,
  PenLine,
  Sheet,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { eventConfig } from "@config/event";
import { BRANDS, LOGO_FILES } from "@/content/brands";
import {
  CHARS_PER_TOKEN_ES,
  CONTEXT_WINDOWS,
  DATA_REVIEWED,
  EFFORT_LEVELS,
  EFFORT_NAMES,
  EFFORT_QUESTION,
  FAMILIES,
  PROFILES,
  TASKS,
  TASK_LABELS,
  TIER_STYLE,
  TOKEN_EXAMPLE,
  TOKENS_PER_PAGE,
  rankFor,
} from "@/content/models";
import { START_TIPS } from "@/content/tricks";
import { ModelBadge } from "../ui/ModelBadge";
import { Rich } from "../ui/Rich";
import { Markdown } from "../Markdown";
import { ChatMock } from "./ChatMock";
import { Gauge } from "./Diagrams";
import { Card, SlideFrame } from "./SlideFrame";
import { SurveyResults } from "./SurveyResults";

const fmt = (n: number) => n.toLocaleString("es-ES");

/* ------------------------------------------------------------------ */
export function SlidePortada() {
  const agenda = ["Qué modelo usar y cuándo", "Prompts profesionales por asignatura", "Trucos que sorprenden", "Tu regalo", "Test rápido", "Valoración"];
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 pt-10 pb-28 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:pt-16">
      <div>
        <p className="mb-4 text-base font-semibold text-gold">
          {eventConfig.faculty} · {eventConfig.durationMin} minutos
        </p>
        <h1 className="display text-[clamp(2.6rem,6.4vw,5.4rem)] text-white">De apuntes infinitos a aprobar con IA</h1>
        <p className="mt-6 max-w-xl text-xl leading-relaxed text-mist">
          Vas a salir sabiendo <b className="text-white">elegir modelo</b>, escribir <b className="text-white">prompts profesionales</b> y con un
          asistente de Económicas para ti.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          {FAMILIES.map((f) => (
            <span key={f.id} className="chip" style={{ borderColor: f.color + "80" }}>
              <ModelBadge id={f.id} size={20} /> {f.name}
            </span>
          ))}
        </div>
        <p className="mt-8 text-sm text-muted">Con {eventConfig.speakers.join(" y ")}</p>
      </div>
      <Card className="self-start">
        <h2 className="mb-4 text-lg font-bold text-white">Lo que vamos a hacer</h2>
        <ol className="space-y-3">
          {agenda.map((a, i) => (
            <li key={a} className="flex items-center gap-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-cyan/40 font-bold text-cyan tabular-nums">{i + 1}</span>
              <span className="text-lg text-ink">{a}</span>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function SlideSala() {
  return (
    <SlideFrame section="Antes de empezar" title="La sala en datos" lead="Resultados en directo de la encuesta que acabáis de rellenar.">
      <SurveyResults />
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
/* QUÉ ES: pantalla dividida (analogía + demo de autocompletar) y línea de pasos */
const NEXT_WORDS = [
  { prefix: "El coste de oportunidad es lo que", options: [["renuncias", 64], ["ganas", 14], ["pagas", 12], ["eliges", 10]] },
  { prefix: "El coste de oportunidad es lo que renuncias", options: [["al", 58], ["cuando", 27], ["por", 11], ["si", 4]] },
  { prefix: "El coste de oportunidad es lo que renuncias al", options: [["elegir", 71], ["decidir", 18], ["comprar", 9], ["invertir", 2]] },
] as const;

const TIP_ICONS = { pointer: MousePointerClick, book: BookOpen, chat: MessagesSquare, check: CheckCircle2 } as const;

export function SlideQueEs() {
  const [step, setStep] = useState(0);
  const done = step >= NEXT_WORDS.length;
  const cur = NEXT_WORDS[Math.min(step, NEXT_WORDS.length - 1)]!;
  return (
    <SlideFrame section="1 · Fundamentos" title="Qué es la IA generativa">
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <div>
          <p className="text-[clamp(1.6rem,3vw,2.4rem)] leading-tight font-bold text-white" style={{ fontStretch: "108%" }}>
            Es el <span className="text-gold">autocompletar del móvil</span>… entrenado con millones de libros.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="chip !border-cyan/50 !text-white">
              <Sparkles size={15} className="text-cyan" /> Predice palabras
            </span>
            <span className="chip !border-cyan/50 !text-white">
              <Brain size={15} className="text-cyan" /> No busca: genera
            </span>
            <span className="chip !border-bad/60 !text-white">
              <Lightbulb size={15} className="text-bad" /> Puede inventar
            </span>
          </div>
        </div>
        <div className="rounded-3xl border border-line bg-navy-900/90 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
          <p className="min-h-[4.2rem] text-xl leading-relaxed text-white">
            {done ? NEXT_WORDS[2].prefix + " elegir." : cur.prefix}
            {!done && <span className="ml-1 inline-block h-6 w-[3px] translate-y-1 animate-pulse bg-cyan" />}
          </p>
          <div className="mt-4 grid grid-cols-4 gap-2">
            {(done ? [] : cur.options).map(([w, p], i) => (
              <motion.button
                key={w + step}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => i === 0 && setStep((s) => s + 1)}
                className={`rounded-xl border px-2 py-2.5 text-center ${i === 0 ? "border-gold bg-gold/15" : "border-line bg-navy-800"}`}
              >
                <span className={`block font-bold ${i === 0 ? "text-gold" : "text-mist"}`}>{w}</span>
                <span className="block text-xs tabular-nums text-muted">{p} %</span>
              </motion.button>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <button className="btn-cyan !py-2.5 text-sm" onClick={() => setStep((s) => Math.min(s + 1, NEXT_WORDS.length))} disabled={done}>
              <Sparkles size={16} /> Siguiente palabra
            </button>
            <button className="btn-ghost !py-2.5 text-sm" onClick={() => setStep(0)}>
              Reiniciar
            </button>
          </div>
        </div>
      </div>

      <h2 className="mt-12 mb-4 text-lg font-bold text-white">Cómo empezar bien</h2>
      <ol className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <span className="absolute top-6 right-[12%] left-[12%] hidden h-px bg-gradient-to-r from-cyan/0 via-cyan/50 to-cyan/0 lg:block" aria-hidden />
        {START_TIPS.map((t, i) => {
          const Icon = TIP_ICONS[t.icon];
          return (
            <motion.li
              key={t.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.08 }}
              className="relative flex flex-col items-center text-center"
            >
              <span className="relative grid h-12 w-12 place-items-center rounded-2xl border border-cyan/40 bg-navy-800 text-cyan">
                <Icon size={22} />
                <span className="absolute -top-2 -right-2 grid h-5 w-5 place-items-center rounded-full bg-gold text-[11px] font-bold text-navy-950">{i + 1}</span>
              </span>
              <span className="mt-3 font-bold text-white">{t.title}</span>
              <Rich text={t.text} className="mt-1 text-sm text-mist" />
            </motion.li>
          );
        })}
      </ol>
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
/* ECOSISTEMA: bento de marcas + ficha con submodelos + chat de ejemplo */
export function SlideEcosistema() {
  const [id, setId] = useState<(typeof FAMILIES)[number]["id"]>("chatgpt");
  const [more, setMore] = useState(false);
  const f = FAMILIES.find((x) => x.id === id)!;
  return (
    <SlideFrame section="1 · Fundamentos" title="Las 5 grandes IA" wide>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5" role="tablist" aria-label="Elige una IA">
        {FAMILIES.map((x) => {
          const on = x.id === id;
          return (
            <motion.button
              key={x.id}
              role="tab"
              aria-selected={on}
              onClick={() => {
                setId(x.id);
                setMore(false);
              }}
              whileHover={{ y: -2 }}
              className="relative flex items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition-colors"
              style={{
                borderColor: on ? x.color : "#23407a",
                background: on ? `linear-gradient(135deg, ${x.color}26, transparent)` : "rgba(14,30,66,0.6)",
              }}
            >
              <ModelBadge id={x.id} size={38} />
              <span className="min-w-0">
                <span className="block truncate font-bold text-white">{x.name}</span>
                <span className="block truncate text-xs text-muted">{x.maker}</span>
              </span>
            </motion.button>
          );
        })}
      </div>

      {Object.keys(LOGO_FILES).length > 0 && (
        <p className="mt-2 text-xs text-faint">Logos propiedad de sus respectivas empresas, usados solo para identificar cada herramienta.</p>
      )}
      <AnimatePresence mode="wait">
        <motion.div
          key={f.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="mt-5 grid gap-4 lg:grid-cols-[1.15fr_1fr]"
        >
          <div className="space-y-4">
            <div className="rounded-2xl border p-5" style={{ borderColor: f.color + "66", background: `linear-gradient(135deg, ${f.color}1f, rgba(10,23,51,0.7) 60%)` }}>
              <p className="text-sm font-semibold" style={{ color: f.id === "grok" ? "#c9d6f2" : f.color }}>
                Su superpoder
              </p>
              <Rich text={f.superpower} className="mt-1 block text-2xl leading-snug font-bold text-mist" />
            </div>
            <ul className="grid gap-2 sm:grid-cols-2">
              {f.submodels.map((m, i) => (
                <motion.li
                  key={m.name}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i }}
                  className="glass rounded-xl px-4 py-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white">{m.name}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${TIER_STYLE[m.tier]}`}>{m.tier}</span>
                  </div>
                  <Rich text={m.role} className="mt-0.5 block text-sm text-mist" />
                </motion.li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              <span className="chip">
                <CheckCircle2 size={15} className="text-ok" /> {f.free}
              </span>
              <span className="chip">
                <FileText size={15} className="text-cyan" /> {f.context}
              </span>
              <button className="chip hover:!border-cyan/60" onClick={() => setMore((v) => !v)} aria-expanded={more}>
                <ChevronDown size={15} className={more ? "rotate-180" : ""} /> Niveles de razonamiento
              </button>
            </div>
            {more && <p className="text-sm text-mist">{f.reasoning}</p>}
          </div>
          <ChatMock brand={f.id} user={f.example.user} label={<span className="text-xs text-muted">ejemplo</span>}>
            <Markdown>{f.example.answer}</Markdown>
          </ChatMock>
        </motion.div>
      </AnimatePresence>
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
/* RAZONAMIENTO: medidor + la misma pregunta con tres respuestas */
function Dots({ n, color }: { n: number; color: string }) {
  return (
    <span className="inline-flex gap-1" aria-label={`${n} de 3`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className="h-2.5 w-6 rounded-full" style={{ background: i <= n ? color : "#13254f" }} />
      ))}
    </span>
  );
}

export function SlideRazonamiento() {
  const [lvl, setLvl] = useState<(typeof EFFORT_LEVELS)[number]["id"]>("medio");
  const [names, setNames] = useState(false);
  const L = EFFORT_LEVELS.find((x) => x.id === lvl)!;
  const idx = EFFORT_LEVELS.findIndex((x) => x.id === lvl);
  const icons = [Zap, Clock, Brain];
  return (
    <SlideFrame section="1 · Fundamentos" title="¿Rápido o pensando?" wide>
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="glass rounded-[var(--radius-card)] p-5">
          <Gauge value={L.gauge} className="mx-auto w-full max-w-[320px]" />
          <div className="mt-2 grid grid-cols-3 gap-2" role="tablist" aria-label="Nivel de esfuerzo">
            {EFFORT_LEVELS.map((e, i) => {
              const Icon = icons[i]!;
              const on = e.id === lvl;
              return (
                <button
                  key={e.id}
                  role="tab"
                  aria-selected={on}
                  onClick={() => setLvl(e.id)}
                  className={`flex flex-col items-center gap-1 rounded-xl border py-3 font-bold transition-colors ${
                    on ? "border-gold bg-gold text-navy-950" : "border-line bg-navy-900 text-mist hover:border-cyan/60"
                  }`}
                >
                  <Icon size={20} /> {e.label}
                </button>
              );
            })}
          </div>
          <dl className="mt-5 space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-muted">Tiempo</dt>
              <dd className="text-lg font-bold text-white tabular-nums">{L.time}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">Profundidad</dt>
              <dd>
                <Dots n={L.depth} color="#E9B949" />
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">Gasto de tu cuota</dt>
              <dd>
                <Dots n={L.quota} color="#ff8a8a" />
              </dd>
            </div>
          </dl>
          <p className="mt-4 rounded-xl bg-navy-950/60 p-3 text-mist">
            <Rich text={L.analogy} /> · <span className="text-muted">Úsalo para: {L.useFor}</span>
          </p>
        </div>
        <div className="space-y-3">
          <AnimatePresence mode="wait">
            <motion.div key={L.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <ChatMock
                user={EFFORT_QUESTION}
                label={
                  <span className="rounded-full bg-navy-700 px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-gold">
                    {L.label} · {L.time}
                  </span>
                }
                tone={L.id === "alto" ? "good" : "neutral"}
              >
                <ul className="space-y-1">
                  {L.answer.map((a, i) => (
                    <motion.li key={a} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.15 }}>
                      <Rich text={a} />
                    </motion.li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-muted">{L.note}</p>
              </ChatMock>
            </motion.div>
          </AnimatePresence>
          <button className="btn-ghost !py-2 text-sm" onClick={() => setNames((v) => !v)} aria-expanded={names}>
            <ChevronDown size={16} className={names ? "rotate-180" : ""} /> Cómo se llama en cada app
          </button>
          {names && (
            <div className="glass overflow-x-auto rounded-[var(--radius-card)] p-4">
              <table className="w-full min-w-[440px] text-left text-sm">
                <tbody>
                  {EFFORT_NAMES.map((r) => (
                    <tr key={r.id} className="border-t border-line/50 first:border-0">
                      <td className="py-2 pr-3">
                        <span className="inline-flex items-center gap-2 font-bold text-white">
                          <ModelBadge id={r.id} size={22} /> {BRANDS[r.id].name}
                        </span>
                      </td>
                      {r.levels.map((l, i) => (
                        <td key={i} className={`py-2 pr-3 ${i === idx ? "font-bold text-gold" : "text-mist"}`}>
                          {l}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
/* TOKENS: piezas de colores + mochila (ventana de contexto) */
const TOKEN_COLORS = ["#1f4b8f", "#0f5560", "#5a4a12", "#3b2f75", "#5a2d3c", "#1d5a3a"];

function tokenize(text: string): string[] {
  return text.match(/\s?[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{1,4}|\s?\d{1,3}|\s?[^\sA-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ]|\s+/g) ?? [];
}

function TokenStrip({ pieces, big = false }: { pieces: readonly string[]; big?: boolean }) {
  return (
    <div className={`flex flex-wrap ${big ? "gap-2" : "gap-1"}`} aria-label="Texto dividido en tokens">
      {pieces.map((p, i) => (
        <motion.span
          key={i + p}
          initial={{ opacity: 0, y: 8, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: big ? i * 0.09 : 0, type: "spring", damping: 18 }}
          className={`rounded-lg border border-white/10 font-semibold text-white ${big ? "px-3 py-2 text-[clamp(1.2rem,2.4vw,1.9rem)]" : "px-1.5 py-0.5 text-sm"}`}
          style={{ background: TOKEN_COLORS[i % TOKEN_COLORS.length] }}
        >
          {p.replace(/ /g, "␣")}
        </motion.span>
      ))}
    </div>
  );
}

export function SlideTokens() {
  const [tryIt, setTryIt] = useState(false);
  const [text, setText] = useState("");
  const [pages, setPages] = useState(120);
  const pieces = useMemo(() => tokenize(text.slice(0, 400)), [text]);
  const estimate = Math.max(pieces.length, Math.round(text.length / CHARS_PER_TOKEN_ES));
  const need = pages * TOKENS_PER_PAGE;
  return (
    <SlideFrame section="1 · Fundamentos" title="Tokens: las piezas de LEGO de la IA" wide>
      <div className="glass rounded-[var(--radius-card)] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <TokenStrip pieces={TOKEN_EXAMPLE} big />
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.9 }} className="text-right">
            <span className="display block text-5xl text-gold tabular-nums">{TOKEN_EXAMPLE.length}</span>
            <span className="text-sm text-muted">tokens</span>
          </motion.div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <span className="chip">
            <b className="text-white">1 token</b> ≈ 4 letras
          </span>
          <span className="chip">
            <b className="text-white">1 página</b> ≈ {TOKENS_PER_PAGE} tokens
          </span>
          <button className="chip hover:!border-cyan/60" onClick={() => setTryIt((v) => !v)} aria-expanded={tryIt}>
            <ChevronDown size={15} className={tryIt ? "rotate-180" : ""} /> Prueba con tus apuntes
          </button>
        </div>
        {tryIt && (
          <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_auto]">
            <textarea className="field h-24 resize-none text-sm" placeholder="Pega aquí una frase de tus apuntes…" value={text} onChange={(e) => setText(e.target.value)} />
            <div className="self-center text-center">
              <span className="display block text-4xl text-white tabular-nums">{fmt(estimate)}</span>
              <span className="text-sm text-muted">tokens</span>
            </div>
            {pieces.length > 0 && (
              <div className="lg:col-span-2">
                <TokenStrip pieces={pieces} />
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold text-cyan">Ventana de contexto</p>
          <p className="mt-1 text-2xl leading-snug font-bold text-white" style={{ fontStretch: "106%" }}>
            Es la <span className="text-gold">mochila</span> de la IA: lo que puede llevar encima a la vez.
          </p>
          <label htmlFor="pages" className="mt-5 block text-mist">
            Tus apuntes: <b className="text-white tabular-nums">{pages} páginas</b> ≈ {fmt(need)} tokens
          </label>
          <input id="pages" type="range" min={5} max={1500} step={5} value={pages} onChange={(e) => setPages(Number(e.target.value))} className="mt-2 w-full accent-[#E9B949]" />
        </div>
        <ul className="glass space-y-3 rounded-[var(--radius-card)] p-5">
          {CONTEXT_WINDOWS.map((c) => {
            const pct = Math.min(100, (need / c.tokens) * 100);
            const fits = need <= c.tokens;
            const color = BRANDS[c.id].color;
            return (
              <li key={c.id} className="grid grid-cols-[150px_1fr_74px] items-center gap-3">
                <span className="flex items-center gap-2 truncate text-sm text-mist">
                  <ModelBadge id={c.id} size={22} /> {c.label}
                </span>
                <span className="h-4 rounded-r-[4px] bg-navy-950/70">
                  <motion.span
                    className="block h-4 rounded-r-[4px]"
                    style={{ background: fits ? color : "#ff8a8a" }}
                    animate={{ width: `${Math.max(pct, 1.5)}%` }}
                    transition={{ type: "spring", damping: 24 }}
                  />
                </span>
                <span className={`text-right text-sm font-bold ${fits ? "text-ok" : "text-bad"}`}>{fits ? `${Math.round(pct)} %` : "No cabe"}</span>
              </li>
            );
          })}
          <li className="pt-1 text-sm text-muted">
            <Rich text="Que quepa no basta: sube **solo el tema** que toca." />
          </li>
        </ul>
      </div>
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
/* MATRIZ: mosaico de tareas con iconos + tarjeta ganadora */
const TASK_ICONS = { redactar: PenLine, pdfs: FileText, mates: Calculator, actualidad: Newspaper, excel: Sheet, examen: GraduationCap } as const;

export function SlideMatriz() {
  const [id, setId] = useState(TASKS[0]!.id);
  const t = TASKS.find((x) => x.id === id)!;
  const color = BRANDS[t.brand].color;
  return (
    <SlideFrame section="1 · Fundamentos" title="¿Qué IA para cada tarea?" wide>
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" role="tablist" aria-label="Tarea">
          {TASKS.map((x) => {
            const Icon = TASK_ICONS[x.id];
            const on = x.id === id;
            return (
              <motion.button
                key={x.id}
                role="tab"
                aria-selected={on}
                onClick={() => setId(x.id)}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                className={`flex aspect-[1.15] flex-col items-start justify-between rounded-2xl border p-4 text-left transition-colors ${
                  on ? "border-gold bg-gold/10" : "border-line bg-navy-800/60 hover:border-cyan/50"
                }`}
              >
                <Icon size={28} className={on ? "text-gold" : "text-cyan"} />
                <span>
                  <span className="block font-bold text-white">{x.label}</span>
                  <span className="block text-xs text-muted">{x.example}</span>
                </span>
              </motion.button>
            );
          })}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={t.id}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="relative flex flex-col justify-between overflow-hidden rounded-[22px] border-2 p-6"
            style={{ borderColor: color, background: `radial-gradient(120% 80% at 100% 0%, ${color}33, rgba(10,23,51,0.9) 60%)` }}
          >
            <div>
              <span className="chip !border-gold/60 !text-gold">
                <Trophy size={14} /> Ganadora
              </span>
              <div className="mt-4 flex items-center gap-4">
                <ModelBadge id={t.brand} size={64} />
                <h2 className="display text-[clamp(1.6rem,3vw,2.4rem)] text-white">{t.pick}</h2>
              </div>
              <Rich text={t.why} className="mt-4 block text-xl text-mist" />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="chip">
                Alternativa: <ModelBadge id={t.alt} size={18} /> <b className="text-white">{t.altLabel}</b>
              </span>
              <span className="chip">
                Esfuerzo: <b className="text-white">{t.effort}</b>
              </span>
            </div>
            <p className="mt-4 rounded-xl border border-gold/40 bg-navy-950/60 p-3 text-ink">
              <Lightbulb size={16} className="mr-1.5 inline text-gold" />
              <Rich text={t.tip} />
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
/* RANKING: podio */
export function SlideRanking() {
  const [profile, setProfile] = useState("ade");
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const ranking = useMemo(() => rankFor(profile), [profile]);
  const p = PROFILES.find((x) => x.id === profile)!;
  const top = Object.entries(p.weights)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([k]) => TASK_LABELS[k as keyof typeof TASK_LABELS]);
  const podium = [ranking[1]!, ranking[0]!, ranking[2]!];
  const heights = [150, 200, 115];
  const places = [2, 1, 3];
  return (
    <SlideFrame section="1 · Fundamentos" title="El podio de tu carrera" wide>
      <div className="flex flex-wrap gap-2">
        {PROFILES.map((x) => (
          <button
            key={x.id}
            onClick={() => setProfile(x.id)}
            aria-pressed={x.id === profile}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
              x.id === profile ? "border-gold bg-gold text-navy-950" : "border-line bg-navy-800/70 text-mist hover:border-cyan/60"
            } ${x.group === "Profesión" ? "border-dashed" : ""}`}
          >
            {x.label}
          </button>
        ))}
      </div>
      <p className="mt-4 text-mist">
        En <b className="text-white">{p.label}</b> pesa sobre todo <b className="text-white">{top.join(" y ")}</b>.
      </p>
      <div className="mt-6 grid items-end gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid grid-cols-3 items-end gap-3">
          {podium.map((m, i) => (
            <motion.div key={m.id} layout transition={{ type: "spring", damping: 22 }} className="flex flex-col items-center">
              <ModelBadge id={m.id} size={i === 1 ? 64 : 52} ring />
              <span className="mt-2 font-bold text-white">{m.name}</span>
              <span className="text-sm text-muted tabular-nums">{m.score} pts</span>
              <motion.div
                className="mt-2 flex w-full items-start justify-center rounded-t-2xl pt-3"
                style={{ background: `linear-gradient(180deg, ${m.color}, ${m.color}55)` }}
                initial={false}
                animate={{ height: mounted ? heights[i] : 0 }}
                transition={{ type: "spring", damping: 20 }}
              >
                <span className="display text-4xl text-navy-950/80">{places[i]}</span>
              </motion.div>
            </motion.div>
          ))}
        </div>
        <div className="space-y-2">
          {ranking.slice(3).map((m, i) => (
            <motion.div layout key={m.id} className="glass flex items-center gap-3 rounded-xl px-4 py-3">
              <span className="font-bold text-muted tabular-nums">{i + 4}</span>
              <ModelBadge id={m.id} size={28} />
              <span className="flex-1 font-bold text-white">{m.name}</span>
              <span className="text-mist tabular-nums">{m.score} pts</span>
            </motion.div>
          ))}
          <p className="pt-2 text-xs text-faint">Valoración orientativa del stand ({DATA_REVIEWED}), sobre 100. No es un benchmark oficial.</p>
        </div>
      </div>
    </SlideFrame>
  );
}
