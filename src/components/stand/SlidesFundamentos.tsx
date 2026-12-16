"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Clock, Gauge, Sparkles, Zap } from "lucide-react";
import { eventConfig } from "@config/event";
import {
  CHARS_PER_TOKEN_ES,
  CONTEXT_WINDOWS,
  DATA_REVIEWED,
  EFFORT_LEVELS,
  EFFORT_NAMES,
  FAMILIES,
  PROFILES,
  TASKS,
  TOKENS_PER_PAGE,
  TASK_LABELS,
  rankFor,
} from "@/content/models";
import { START_TIPS } from "@/content/tricks";
import { Card, Segmented, SlideFrame } from "./SlideFrame";
import { SurveyResults } from "./SurveyResults";

/* ------------------------------------------------------------------ */
export function SlidePortada() {
  const agenda = ["Qué modelo usar y cuándo", "Prompts profesionales por asignatura", "Trucos que sorprenden", "Tu regalo", "Test rápido", "Valoración"];
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 pt-10 pb-28 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:pt-16">
      <div>
        <p className="mb-4 text-base font-semibold text-gold">
          {eventConfig.faculty} · {eventConfig.durationMin} minutos
        </p>
        <h1 className="display text-[clamp(2.6rem,6.4vw,5.4rem)] text-white">
          De apuntes infinitos a aprobar con IA
        </h1>
        <p className="mt-6 max-w-xl text-xl leading-relaxed text-mist">
          Vas a salir sabiendo elegir modelo, escribir prompts de nivel profesional y con un asistente de Económicas para ti.
        </p>
        <p className="mt-8 text-sm text-muted">Con {eventConfig.speakers.join(" y ")}</p>
      </div>
      <Card className="self-start">
        <h2 className="mb-4 text-lg font-bold text-white">Lo que vamos a hacer</h2>
        <ol className="space-y-3">
          {agenda.map((a, i) => (
            <li key={a} className="flex items-center gap-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-cyan/40 font-bold text-cyan tabular-nums">
                {i + 1}
              </span>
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
const NEXT_TOKENS = [
  { prefix: "El coste de oportunidad es el valor de la mejor alternativa a la que", options: [["renuncias", 64], ["accedes", 14], ["eliges", 12], ["pierdes", 10]] },
  { prefix: "El coste de oportunidad es el valor de la mejor alternativa a la que renuncias", options: [["al", 58], ["cuando", 27], ["por", 11], ["para", 4]] },
  { prefix: "El coste de oportunidad es el valor de la mejor alternativa a la que renuncias al", options: [["elegir", 71], ["tomar", 18], ["decidir", 9], ["comprar", 2]] },
] as const;

export function SlideQueEs() {
  const [step, setStep] = useState(0);
  const cur = NEXT_TOKENS[Math.min(step, NEXT_TOKENS.length - 1)]!;
  const done = step >= NEXT_TOKENS.length;
  return (
    <SlideFrame
      section="1 · Fundamentos"
      title="Qué es la IA generativa"
      lead="Un modelo de lenguaje predice, pieza a pieza, el texto más probable. No busca en una base de datos: por eso redacta genial y a veces inventa con total seguridad."
    >
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Card>
          <p className="mb-3 text-sm font-semibold text-muted">Así escribe por dentro</p>
          <p className="min-h-[4.5rem] text-xl leading-relaxed text-white">
            {done ? NEXT_TOKENS[2].prefix + " elegir." : cur.prefix}
            {!done && <span className="ml-1 inline-block h-6 w-2 translate-y-1 animate-pulse bg-cyan" />}
          </p>
          {!done && (
            <ul className="mt-4 space-y-2">
              {cur.options.map(([w, p], i) => (
                <li key={w} className="grid grid-cols-[96px_1fr_44px] items-center gap-3">
                  <span className={i === 0 ? "font-bold text-gold" : "text-mist"}>{w}</span>
                  <span className="h-3 rounded-r-[4px] bg-navy-950/60">
                    <span className="block h-3 rounded-r-[4px]" style={{ width: `${p}%`, background: i === 0 ? "#E9B949" : "#2bb7c9" }} />
                  </span>
                  <span className="text-right text-sm tabular-nums text-mist">{p} %</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-5 flex gap-2">
            <button className="btn-cyan" onClick={() => setStep((s) => Math.min(s + 1, NEXT_TOKENS.length))} disabled={done}>
              <Sparkles size={18} /> Siguiente palabra
            </button>
            <button className="btn-ghost" onClick={() => setStep(0)}>
              Reiniciar
            </button>
          </div>
          <p className="mt-3 text-xs text-faint">Probabilidades ilustrativas.</p>
        </Card>
        <div className="grid gap-3 sm:grid-cols-2">
          {START_TIPS.map((t) => (
            <Card key={t.title} className="!p-4">
              <h3 className="font-bold text-white">{t.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-mist">{t.text}</p>
            </Card>
          ))}
        </div>
      </div>
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
export function SlideEcosistema() {
  const [id, setId] = useState<(typeof FAMILIES)[number]["id"]>("chatgpt");
  const f = FAMILIES.find((x) => x.id === id)!;
  return (
    <SlideFrame
      section="1 · Fundamentos"
      title="Ecosistema de modelos"
      lead="Cada marca tiene un modelo rápido para el día a día y otro que razona más. Datos revisados en diciembre de 2026."
    >
      <Segmented label="Marca" value={id} onChange={setId} options={FAMILIES.map((x) => ({ id: x.id, label: x.name }))} />
      <AnimatePresence mode="wait">
        <motion.div
          key={f.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
          className="mt-6 grid gap-5 lg:grid-cols-[1.3fr_1fr]"
        >
          <Card>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="display text-3xl" style={{ color: f.color }}>
                {f.name}
              </h2>
              <span className="text-sm text-muted">{f.maker}</span>
            </div>
            <p className="mt-2 text-lg text-mist">{f.tagline}</p>
            <ul className="mt-5 divide-y divide-line/60">
              {f.submodels.map((m) => (
                <li key={m.name} className="grid gap-1 py-3 sm:grid-cols-[200px_1fr]">
                  <span className="font-bold text-white">{m.name}</span>
                  <span className="text-mist">{m.role}</span>
                </li>
              ))}
            </ul>
          </Card>
          <div className="space-y-3">
            <Card className="!p-4">
              <h3 className="text-sm font-semibold text-muted">Razonamiento</h3>
              <p className="mt-1 text-ink">{f.reasoning}</p>
            </Card>
            <Card className="!p-4">
              <h3 className="text-sm font-semibold text-muted">Puntos fuertes</h3>
              <ul className="mt-1 space-y-1">
                {f.strengths.map((s) => (
                  <li key={s} className="text-ink">
                    <span className="mr-2 text-gold">✓</span>
                    {s}
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="!p-4">
              <h3 className="text-sm font-semibold text-muted">¿Gratis?</h3>
              <p className="mt-1 text-ink">{f.freePlan}</p>
              <h3 className="mt-3 text-sm font-semibold text-muted">Contexto</h3>
              <p className="mt-1 text-ink">{f.context}</p>
            </Card>
          </div>
        </motion.div>
      </AnimatePresence>
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
export function SlideRazonamiento() {
  const [lvl, setLvl] = useState<(typeof EFFORT_LEVELS)[number]["id"]>("medio");
  const L = EFFORT_LEVELS.find((x) => x.id === lvl)!;
  const idx = EFFORT_LEVELS.findIndex((x) => x.id === lvl);
  return (
    <SlideFrame
      section="1 · Fundamentos"
      title="Niveles de esfuerzo"
      lead="Más razonamiento no siempre es mejor: tarda más y gasta antes tu límite. Elige según la tarea."
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <Card>
          <Segmented
            label="Nivel"
            value={lvl}
            onChange={setLvl}
            options={EFFORT_LEVELS.map((x) => ({ id: x.id, label: x.label }))}
          />
          <div className="mt-6">
            <div className="flex items-center justify-between text-sm text-muted">
              <span className="flex items-center gap-1.5">
                <Zap size={15} /> Rapidez
              </span>
              <span className="flex items-center gap-1.5">
                Profundidad <Gauge size={15} />
              </span>
            </div>
            <div className="mt-2 h-4 rounded-full bg-navy-950/70">
              <motion.div
                className="h-4 rounded-full"
                style={{ background: "linear-gradient(90deg,#5FE3F0,#E9B949)" }}
                animate={{ width: `${L.gauge * 100}%` }}
                transition={{ type: "spring", damping: 20 }}
              />
            </div>
          </div>
          <p className="mt-6 flex items-center gap-2 text-2xl font-bold text-white">
            <Clock size={22} className="text-cyan" /> {L.time}
          </p>
          <p className="mt-2 text-lg text-mist">{L.what}</p>
          <h3 className="mt-5 text-sm font-semibold text-muted">Úsalo para</h3>
          <ul className="mt-2 space-y-1.5">
            {L.when.map((w) => (
              <li key={w} className="text-ink">
                <span className="mr-2 text-gold">→</span>
                {w}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">{L.cost}</p>
        </Card>
        <Card className="overflow-x-auto">
          <h3 className="mb-3 font-bold text-white">Cómo se llama en cada herramienta</h3>
          <table className="w-full min-w-[420px] text-left">
            <thead>
              <tr className="text-sm text-muted">
                <th className="py-2 pr-3 font-semibold">Herramienta</th>
                {EFFORT_LEVELS.map((e, i) => (
                  <th key={e.id} className={`py-2 pr-3 font-semibold ${i === idx ? "text-cyan" : ""}`}>
                    {e.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {EFFORT_NAMES.map((r) => (
                <tr key={r.tool} className="border-t border-line/60">
                  <td className="py-2.5 pr-3 font-bold text-white">{r.tool}</td>
                  {r.levels.map((l, i) => (
                    <td key={i} className={`py-2.5 pr-3 ${i === idx ? "font-semibold text-cyan" : "text-mist"}`}>
                      {l}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
const SAMPLE =
  "La elasticidad precio de la demanda mide la sensibilidad de la cantidad demandada ante variaciones del precio. Si |Ep| > 1, la demanda es elástica.";

function tokenize(text: string): string[] {
  return text.match(/\s?[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{1,4}|\s?\d{1,3}|\s?[^\sA-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ]|\s+/g) ?? [];
}

const fmt = (n: number) => n.toLocaleString("es-ES");

export function SlideTokens() {
  const [text, setText] = useState(SAMPLE);
  const [pages, setPages] = useState(120);
  const pieces = useMemo(() => tokenize(text.slice(0, 600)), [text]);
  const estimate = Math.max(pieces.length, Math.round(text.length / CHARS_PER_TOKEN_ES));
  const need = pages * TOKENS_PER_PAGE;
  return (
    <SlideFrame
      section="1 · Fundamentos"
      title="Tokens y ventana de contexto"
      lead="La IA no lee palabras: lee tokens, trozos de unos 3-4 caracteres. La ventana de contexto es cuántos tokens puede tener en cuenta a la vez."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <label htmlFor="tok" className="label">
            Pega un trozo de tus apuntes
          </label>
          <textarea id="tok" className="field h-28 resize-none text-sm" value={text} onChange={(e) => setText(e.target.value)} />
          <div className="mt-3 flex flex-wrap gap-[3px] text-sm leading-6" aria-label="Texto troceado en tokens">
            {pieces.map((p, i) => (
              <span key={i} className="rounded px-[3px]" style={{ background: ["#1a3266", "#123b4d", "#3a3415", "#2a2350"][i % 4] }}>
                {p.replace(/ /g, " ")}
              </span>
            ))}
          </div>
          <p className="mt-4 text-lg text-white">
            ≈ <b className="text-gold">{fmt(estimate)}</b> tokens · {fmt(text.length)} caracteres
          </p>
          <p className="text-xs text-faint">Estimación para español. Cada modelo trocea un poco distinto.</p>
        </Card>
        <Card>
          <label htmlFor="pages" className="label">
            ¿Cuántas páginas de apuntes quieres subir? <b className="text-white">{pages}</b>
          </label>
          <input
            id="pages"
            type="range"
            min={5}
            max={1500}
            step={5}
            value={pages}
            onChange={(e) => setPages(Number(e.target.value))}
            className="w-full accent-[#E9B949]"
          />
          <p className="mt-2 text-white">
            Necesitas ≈ <b className="text-gold">{fmt(need)}</b> tokens <span className="text-muted">(~{TOKENS_PER_PAGE} por página)</span>
          </p>
          <ul className="mt-4 space-y-3">
            {CONTEXT_WINDOWS.map((c) => {
              const pct = Math.min(100, (need / c.tokens) * 100);
              const fits = need <= c.tokens;
              return (
                <li key={c.name}>
                  <div className="flex justify-between text-sm">
                    <span className="text-mist">{c.name}</span>
                    <span className={fits ? "text-ok" : "text-bad"}>{fits ? `Cabe (${Math.round(pct)} %)` : "No cabe"}</span>
                  </div>
                  <div className="mt-1 h-3 rounded-r-[4px] bg-navy-950/60">
                    <motion.div
                      className="h-3 rounded-r-[4px]"
                      style={{ background: fits ? c.color : "#ff8a8a" }}
                      animate={{ width: `${pct}%` }}
                      transition={{ type: "spring", damping: 24 }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-sm text-mist">
            Que quepa no significa que lo use bien: con textos enormes se fija menos en el medio. Sube el tema que toca y dile qué buscar.
          </p>
        </Card>
      </div>
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
export function SlideMatriz() {
  const [id, setId] = useState(TASKS[0]!.id);
  const t = TASKS.find((x) => x.id === id)!;
  return (
    <SlideFrame section="1 · Fundamentos" title="Qué modelo para cada tarea" lead="Pulsa la tarea que tienes delante.">
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="grid gap-2" role="tablist" aria-label="Tarea">
          {TASKS.map((x) => (
            <button
              key={x.id}
              role="tab"
              aria-selected={x.id === id}
              onClick={() => setId(x.id)}
              className={`rounded-xl border px-4 py-3 text-left transition-colors ${
                x.id === id ? "border-gold bg-gold/10" : "border-line bg-navy-800/60 hover:border-cyan/50"
              }`}
            >
              <span className={`block font-bold ${x.id === id ? "text-gold" : "text-white"}`}>{x.label}</span>
              <span className="block text-sm text-muted">{x.example}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={t.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
            <Card className="h-full">
              <p className="text-sm font-semibold text-muted">Nuestra recomendación</p>
              <h2 className="display mt-1 text-3xl text-white">{t.pick}</h2>
              <p className="mt-3 text-lg text-mist">{t.pickWhy}</p>
              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-semibold text-muted">Alternativa</dt>
                  <dd className="mt-1 text-ink">{t.alt}</dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold text-muted">Nivel de esfuerzo</dt>
                  <dd className="mt-1 text-ink">{t.mode}</dd>
                </div>
              </dl>
              <p className="mt-6 rounded-xl border border-gold/40 bg-gold/5 p-4 text-ink">
                <b className="text-gold">Truco: </b>
                {t.tip}
              </p>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
export function SlideRanking() {
  const [profile, setProfile] = useState("ade");
  const ranking = useMemo(() => rankFor(profile), [profile]);
  const p = PROFILES.find((x) => x.id === profile)!;
  const top = Object.entries(p.weights)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([k]) => TASK_LABELS[k as keyof typeof TASK_LABELS]);
  return (
    <SlideFrame
      section="1 · Fundamentos"
      title="Ranking por carrera y profesión"
      lead="Puntuación orientativa del stand: valoramos cada modelo por tarea y lo ponderamos según lo que más pesa en cada perfil."
    >
      <div className="space-y-3">
        {(["Carrera", "Profesión"] as const).map((g) => (
          <div key={g} className="flex flex-wrap items-center gap-2">
            <span className="w-24 text-sm font-semibold text-muted">{g}</span>
            {PROFILES.filter((x) => x.group === g).map((x) => (
              <button
                key={x.id}
                onClick={() => setProfile(x.id)}
                aria-pressed={x.id === profile}
                className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
                  x.id === profile ? "border-gold bg-gold text-navy-950" : "border-line bg-navy-800/70 text-mist hover:border-cyan/60"
                }`}
              >
                {x.label}
              </button>
            ))}
          </div>
        ))}
      </div>
      <Card className="mt-6">
        <p className="mb-4 text-mist">
          En <b className="text-white">{p.label}</b> pesa sobre todo: <b className="text-white">{top.join(" y ")}</b>.
        </p>
        <ul className="space-y-3">
          {ranking.map((m, i) => (
            <motion.li layout key={m.id} className="grid grid-cols-[28px_110px_1fr_48px] items-center gap-3" transition={{ type: "spring", damping: 26 }}>
              <span className="text-lg font-bold tabular-nums text-muted">{i + 1}</span>
              <span className="font-bold text-white">{m.name}</span>
              <span className="h-6 rounded-r-[4px] bg-navy-950/60">
                <motion.span
                  className="block h-6 rounded-r-[4px]"
                  style={{ background: m.color }}
                  animate={{ width: `${m.score}%` }}
                  transition={{ type: "spring", damping: 24 }}
                />
              </span>
              <span className="text-right text-lg font-bold tabular-nums text-white">{m.score}</span>
            </motion.li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-faint">Sobre 100. Valoración del stand ({DATA_REVIEWED}), no un benchmark oficial.</p>
      </Card>
    </SlideFrame>
  );
}
