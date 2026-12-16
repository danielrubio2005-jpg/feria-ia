"use client";
import { Fragment, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Bot,
  Braces,
  Brain,
  Check,
  CheckCircle2,
  Dices,
  FileText,
  GalleryVerticalEnd,
  HelpCircle,
  Layers,
  ListChecks,
  MessageCircleWarning,
  PenLine,
  Puzzle,
  RotateCcw,
  SearchCheck,
  Send,
  Sparkles,
  Target,
  Trophy,
  X,
  XCircle,
} from "lucide-react";
import { eventConfig, siteUrl, shortUrl } from "@config/event";
import { CURIOSITIES, MISTAKES, TRICKS } from "@/content/tricks";
import { QUIZ } from "@/content/quiz";
import { getFlag, getSessionId, postJson, setFlag } from "@/lib/client";
import { CopyButton } from "../ui/CopyButton";
import { Rich } from "../ui/Rich";
import { QR } from "../ui/QR";
import { Scale, Stars } from "../ui/Scale";
import { GiftForm } from "../GiftModal";
import { Card, SlideFrame } from "./SlideFrame";

/* ------------------------------------------------------------------ */
const TRICK_ICONS = {
  list: ListChecks,
  question: HelpCircle,
  search: SearchCheck,
  braces: Braces,
  layers: Layers,
  target: Target,
  pen: PenLine,
  cards: GalleryVerticalEnd,
} as const;

export function SlideTrucos() {
  const [flipped, setFlipped] = useState<string | null>(null);
  return (
    <SlideFrame section="3 · Trucos" title="Trucos que sorprenden" lead="Pulsa una carta para ver el prompt." wide>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {TRICKS.map((t, i) => {
          const on = flipped === t.id;
          const Icon = TRICK_ICONS[t.icon];
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 12, rotate: -1 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`flip h-[250px] ${on ? "is-flipped" : ""}`}
            >
              <div className="flip-inner relative h-full w-full">
                <button
                  type="button"
                  onClick={() => setFlipped(t.id)}
                  className="flip-face absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[var(--radius-card)] border p-5 text-left"
                  style={{ borderColor: t.color + "66", background: `linear-gradient(160deg, ${t.color}22, rgba(10,23,51,0.92) 55%)` }}
                  aria-label={`Ver truco: ${t.name}`}
                  tabIndex={on ? -1 : 0}
                >
                  <span className="grid h-12 w-12 place-items-center rounded-2xl" style={{ background: t.color + "2e", color: t.color }}>
                    <Icon size={24} />
                  </span>
                  <span>
                    <span className="block text-xl leading-tight font-extrabold text-white" style={{ fontStretch: "106%" }}>
                      {t.name}
                    </span>
                    <Rich text={t.hook} className="mt-2 block text-sm text-mist" />
                  </span>
                  <span className="text-xs font-semibold" style={{ color: t.color }}>
                    Dar la vuelta ↻
                  </span>
                </button>
                <div
                  className="flip-face flip-back glass-strong absolute inset-0 flex flex-col rounded-[var(--radius-card)] border-2 p-4"
                  style={{ borderColor: t.color }}
                >
                  <pre className="prompt-text min-h-0 flex-1 overflow-auto !text-[12px] scrollbar-thin">{t.prompt}</pre>
                  <p className="mt-2 text-xs text-muted">Cuándo: {t.when}</p>
                  <div className="mt-2 flex gap-2">
                    <CopyButton text={t.prompt} className="btn-gold !px-3 !py-1.5 text-sm" />
                    <button type="button" className="btn-ghost !px-3 !py-1.5 text-sm" onClick={() => setFlipped(null)} tabIndex={on ? 0 : -1}>
                      <RotateCcw size={14} /> Volver
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </SlideFrame>
  );
}

/* Errores: pantalla dividida «suspende» / «aprueba» */
export function SlideErrores() {
  return (
    <SlideFrame section="3 · Trucos" title="Lo que suspende vs. lo que aprueba" wide>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-3 gap-y-2.5">
        <p className="flex items-center gap-2 pb-1 text-lg font-bold text-bad">
          <XCircle size={22} /> Suspende
        </p>
        <span />
        <p className="flex items-center gap-2 pb-1 text-lg font-bold text-ok">
          <CheckCircle2 size={22} /> Aprueba
        </p>
        {MISTAKES.map((m, i) => (
          <Fragment key={m.bad}>
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-2xl border border-bad/40 bg-bad/10 px-4 py-3 font-semibold text-white"
            >
              {m.bad}
            </motion.div>
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 + i * 0.08 }} className="text-gold">
              <ArrowRight size={22} />
            </motion.span>
            <motion.div
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.08 }}
              className="rounded-2xl border border-ok/40 bg-ok/10 px-4 py-3 text-mist"
            >
              <Rich text={m.fix} />
            </motion.div>
          </Fragment>
        ))}
      </div>
    </SlideFrame>
  );
}

/* Curiosidades: bento con micro-interacciones */
const VARIANTS = [
  "La inflación es la **subida generalizada** de precios.",
  "Hay inflación cuando **suben los precios** de casi todo.",
  "Es la **pérdida de poder de compra** del dinero.",
];

export function SlideCuriosidades() {
  const [variant, setVariant] = useState(0);
  const [split, setSplit] = useState(false);
  const c = Object.fromEntries(CURIOSITIES.map((x) => [x.id, x]));
  const tile = "glass rounded-[var(--radius-card)] p-5";
  return (
    <SlideFrame section="3 · Trucos" title="Cómo «piensan» por dentro" wide>
      <div className="grid gap-4 md:grid-cols-3 md:grid-rows-[auto_auto]">
        <div className={`${tile} md:row-span-2 flex flex-col`}>
          <Sparkles className="text-gold" size={28} />
          <h3 className="mt-3 text-2xl font-extrabold text-white" style={{ fontStretch: "106%" }}>
            {c.prediccion!.title}
          </h3>
          <Rich text={c.prediccion!.text} className="mt-2 block text-mist" />
          <div className="mt-auto pt-6">
            <p className="text-sm text-muted">«La oferta y la…»</p>
            {[
              ["demanda", 91],
              ["competencia", 5],
              ["inflación", 4],
            ].map(([w, p], i) => (
              <div key={w as string} className="mt-2 grid grid-cols-[100px_1fr_40px] items-center gap-2 text-sm">
                <span className={i === 0 ? "font-bold text-gold" : "text-mist"}>{w}</span>
                <span className="h-2.5 rounded-r-[4px] bg-navy-950/70">
                  <motion.span
                    className="block h-2.5 rounded-r-[4px]"
                    style={{ background: i === 0 ? "#E9B949" : "#2bb7c9" }}
                    initial={{ width: 0 }}
                    animate={{ width: `${p}%` }}
                    transition={{ delay: 0.3 + i * 0.1, type: "spring", damping: 22 }}
                  />
                </span>
                <span className="text-right text-muted tabular-nums">{p} %</span>
              </div>
            ))}
          </div>
        </div>

        <button className={`${tile} text-left hover:border-cyan/50`} onClick={() => setSplit((v) => !v)} aria-pressed={split}>
          <Puzzle className="text-cyan" size={26} />
          <h3 className="mt-3 text-xl font-extrabold text-white">{c.tokens!.title}</h3>
          <div className="mt-3 flex flex-wrap gap-1 text-lg font-semibold text-white">
            {(split ? ["fer", "roc", "arr", "il"] : ["ferrocarril"]).map((p, i) => (
              <motion.span
                layout
                key={p}
                className="rounded-md px-2 py-0.5"
                style={{ background: split ? ["#1f4b8f", "#0f5560", "#5a4a12", "#3b2f75"][i] : "#13254f" }}
              >
                {p}
              </motion.span>
            ))}
          </div>
          <Rich text={c.tokens!.text} className="mt-2 block text-sm text-mist" />
          <span className="mt-1 block text-xs text-cyan">{split ? "Pulsa para juntar" : "Pulsa para trocear"}</span>
        </button>

        <div className={tile}>
          <Dices className="text-cyan" size={26} />
          <h3 className="mt-3 text-xl font-extrabold text-white">{c.azar!.title}</h3>
          <AnimatePresence mode="wait">
            <motion.p key={variant} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 min-h-[3rem] text-mist">
              <Rich text={VARIANTS[variant]!} />
            </motion.p>
          </AnimatePresence>
          <button className="btn-ghost mt-2 !px-3 !py-1.5 text-sm" onClick={() => setVariant((v) => (v + 1) % VARIANTS.length)}>
            <RotateCcw size={14} /> Regenerar
          </button>
        </div>

        <div className={tile}>
          <Brain className="text-cyan" size={26} />
          <h3 className="mt-3 text-xl font-extrabold text-white">{c.medio!.title}</h3>
          <div className="mt-3 flex h-3 overflow-hidden rounded-full" aria-hidden>
            <span className="w-1/4 bg-ok" />
            <span className="w-1/2 bg-bad/60" />
            <span className="w-1/4 bg-ok" />
          </div>
          <Rich text={c.medio!.text} className="mt-2 block text-sm text-mist" />
        </div>

        <div className={tile}>
          <MessageCircleWarning className="text-gold" size={26} />
          <h3 className="mt-3 text-xl font-extrabold text-white">{c.razon!.title}</h3>
          <Rich text={c.razon!.text} className="mt-2 block text-sm text-mist" />
        </div>
      </div>
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
export function SlideRegalo() {
  return (
    <SlideFrame section="Regalo" title="Tu regalo" lead="Déjanos tu correo y te enviamos las dos cosas al momento.">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          <Card>
            <h3 className="flex items-center gap-2 text-lg font-bold text-white">
              <Bot className="text-cyan" size={22} /> Asistente IA de Económicas
            </h3>
            <p className="mt-2 text-mist">
              Solo habla de Matemáticas, Economía, Estadística, Contabilidad, Finanzas y Marketing. Con modo «Tutor paso a paso» que te guía sin
              darte el resultado a la primera.
            </p>
          </Card>
          <Card>
            <h3 className="flex items-center gap-2 text-lg font-bold text-white">
              <FileText className="text-cyan" size={22} /> Plantilla de prompts para exámenes
            </h3>
            <p className="mt-2 text-mist">Las 5 piezas con huecos para rellenar y prompts listos para cada tipo de examen. En PDF y en Word editable.</p>
          </Card>
        </div>
        <Card className="glow-gold">
          <GiftForm />
        </Card>
      </div>
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
export function SlideTest() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ score: number; total: number } | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = getFlag("aci_quiz");
    if (saved) {
      try {
        const s = JSON.parse(saved);
        setAnswers(s.answers ?? {});
        setResult(s.result ?? null);
      } catch {
        /* nada */
      }
    }
  }, []);

  const answered = Object.keys(answers).length;
  const correctSoFar = QUIZ.filter((q) => answers[q.id] === q.correct).length;

  async function finish() {
    setSending(true);
    setError("");
    const res = await postJson<{ score: number; total: number }>("/api/quiz", { sessionId: getSessionId(), answers });
    setSending(false);
    const r = res.ok ? { score: res.score, total: res.total } : { score: correctSoFar, total: QUIZ.length };
    if (!res.ok) setError("No se ha podido guardar en el servidor, pero aquí tienes tu nota.");
    setResult(r);
    setFlag("aci_quiz", JSON.stringify({ answers, result: r }));
  }

  return (
    <SlideFrame section="5 · Test" title="Test rápido" lead={`${QUIZ.length} preguntas sobre lo que acabas de ver. Corrección al instante.`}>
      {result && (
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass glow-gold mb-6 flex items-center gap-5 rounded-[var(--radius-card)] p-6">
          <Trophy className="shrink-0 text-gold" size={44} />
          <div>
            <p className="display text-4xl text-white tabular-nums">
              {result.score}/{result.total}
            </p>
            <p className="text-mist">
              {result.score === result.total
                ? "Matrícula de honor. Ya puedes dar tú el stand."
                : result.score >= Math.ceil(result.total * 0.7)
                  ? "Muy bien. Repasa las que has fallado abajo."
                  : "Aprobar es cuestión de práctica. Lee las explicaciones de abajo."}
            </p>
            {error && <p className="mt-1 text-sm text-muted">{error}</p>}
          </div>
        </motion.div>
      )}
      <ol className="grid gap-4 lg:grid-cols-2">
        {QUIZ.map((q, i) => {
          const chosen = answers[q.id];
          const locked = Boolean(chosen);
          return (
            <li key={q.id} className="glass rounded-[var(--radius-card)] p-5">
              <p className="font-bold text-white">
                <span className="mr-2 text-cyan tabular-nums">{i + 1}.</span>
                {q.question}
              </p>
              <div className="mt-3 grid gap-2">
                {q.options.map((o) => {
                  const isChosen = chosen === o.id;
                  const isCorrect = o.id === q.correct;
                  let cls = "border-line bg-navy-900 text-mist hover:border-cyan/60";
                  if (locked && isCorrect) cls = "border-ok bg-ok/10 text-white";
                  else if (locked && isChosen) cls = "border-bad bg-bad/10 text-white";
                  else if (locked) cls = "border-line/50 bg-navy-900/50 text-faint";
                  return (
                    <button
                      key={o.id}
                      type="button"
                      disabled={locked}
                      onClick={() => setAnswers((a) => ({ ...a, [q.id]: o.id }))}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-left transition-colors ${cls}`}
                    >
                      <span>{o.text}</span>
                      {locked && isCorrect && <Check size={18} className="shrink-0 text-ok" />}
                      {locked && isChosen && !isCorrect && <X size={18} className="shrink-0 text-bad" />}
                    </button>
                  );
                })}
              </div>
              {locked && <p className="mt-3 text-sm leading-relaxed text-mist">{q.explanation}</p>}
            </li>
          );
        })}
      </ol>
      {!result && (
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button className="btn-gold" disabled={answered < QUIZ.length || sending} onClick={finish}>
            <Send size={18} /> {sending ? "Guardando…" : "Ver mi nota"}
          </button>
          <span className="text-muted tabular-nums">
            {answered}/{QUIZ.length} respondidas · {correctSoFar} aciertos
          </span>
        </div>
      )}
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
export function SlideValoracion() {
  const [rating, setRating] = useState<number | null>(null);
  const [useful, setUseful] = useState<number | null>(null);
  const [nps, setNps] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [state, setState] = useState<"form" | "sending" | "done">("form");
  const [error, setError] = useState("");

  useEffect(() => {
    if (getFlag("aci_feedback")) setState("done");
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!rating || !useful || nps === null) return;
    setState("sending");
    const res = await postJson("/api/feedback", { sessionId: getSessionId(), rating, useful, nps, comment });
    if (!res.ok) {
      setError(res.error);
      setState("form");
      return;
    }
    setFlag("aci_feedback", "1");
    setState("done");
  }

  if (state === "done")
    return (
      <SlideFrame section="6 · Valoración" title="¡Gracias por tu valoración!" lead="Nos ayuda muchísimo a mejorar el stand.">
        <Card className="max-w-xl">
          <p className="text-mist">Si aún no lo has hecho, abre tu regalo con el botón dorado de abajo a la derecha.</p>
        </Card>
      </SlideFrame>
    );

  return (
    <SlideFrame section="6 · Valoración" title="¿Qué te ha parecido?" lead="Tres respuestas rápidas y un comentario si te apetece.">
      <form onSubmit={submit} className="grid max-w-3xl gap-4">
        <Card>
          <p className="mb-2 font-bold text-white">¿Te ha gustado nuestro stand?</p>
          <Stars value={rating} onChange={setRating} />
        </Card>
        <Card>
          <p className="mb-3 font-bold text-white">¿Te ha parecido curioso y útil?</p>
          <Scale name="Curioso y útil" value={useful} onChange={setUseful} labels={["Nada", "Muchísimo"]} />
        </Card>
        <Card>
          <p className="mb-3 font-bold text-white">¿Lo recomendarías a otros compañeros?</p>
          <Scale name="Recomendación" value={nps} onChange={setNps} min={0} max={10} labels={["Nunca", "Seguro que sí"]} />
        </Card>
        <Card>
          <label htmlFor="comment" className="mb-2 block font-bold text-white">
            Comentario <span className="font-normal text-muted">(opcional)</span>
          </label>
          <textarea id="comment" className="field h-24 resize-none" maxLength={600} value={comment} onChange={(e) => setComment(e.target.value)} />
        </Card>
        {error && <p className="text-bad">{error}</p>}
        <button type="submit" className="btn-gold w-fit" disabled={!rating || !useful || nps === null || state === "sending"}>
          <Send size={18} /> {state === "sending" ? "Enviando…" : "Enviar valoración"}
        </button>
      </form>
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
export function SlideCierre() {
  return (
    <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 pt-12 pb-28 sm:px-8 lg:grid-cols-[1.3fr_1fr] lg:pt-20">
      <div>
        <h1 className="display text-[clamp(2.6rem,6vw,5rem)] text-white">Gracias. Ahora, a aprobar.</h1>
        <p className="mt-6 max-w-xl text-xl text-mist">
          El asistente de Económicas se queda contigo. Úsalo con cabeza: la IA te ayuda a estudiar, el examen lo apruebas tú.
        </p>
        <p className="mt-8 text-muted">
          {eventConfig.speakers.join(" y ")} · {eventConfig.standName}
        </p>
      </div>
      <Card className="flex flex-col items-center text-center">
        <QR value={`${siteUrl()}/asistente`} size={220} />
        <p className="mt-4 text-lg font-bold text-white">Asistente de Económicas</p>
        <p className="font-mono text-sm text-cyan">{shortUrl("/asistente")}</p>
      </Card>
    </div>
  );
}
