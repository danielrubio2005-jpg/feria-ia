"use client";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { RotateCcw, Send, Trophy, X, Check, Bot, FileText } from "lucide-react";
import { eventConfig, siteUrl, shortUrl } from "@config/event";
import { CURIOSITIES, MISTAKES, TRICKS } from "@/content/tricks";
import { QUIZ } from "@/content/quiz";
import { getFlag, getSessionId, postJson, setFlag } from "@/lib/client";
import { CopyButton } from "../ui/CopyButton";
import { QR } from "../ui/QR";
import { Scale, Stars } from "../ui/Scale";
import { GiftForm } from "../GiftModal";
import { Card, SlideFrame } from "./SlideFrame";

/* ------------------------------------------------------------------ */
export function SlideTrucos() {
  const [flipped, setFlipped] = useState<string | null>(null);
  return (
    <SlideFrame section="3 · Trucos" title="Trucos que sorprenden" lead="Pulsa una tarjeta para darle la vuelta y copiar el prompt." wide>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {TRICKS.map((t) => {
          const on = flipped === t.id;
          return (
            <div key={t.id} className={`flip h-[290px] ${on ? "is-flipped" : ""}`}>
              <div className="flip-inner relative h-full w-full">
                <button
                  type="button"
                  onClick={() => setFlipped(t.id)}
                  className="flip-face glass absolute inset-0 flex flex-col justify-between rounded-[var(--radius-card)] p-5 text-left hover:border-cyan/50"
                  aria-label={`Ver truco: ${t.name}`}
                  tabIndex={on ? -1 : 0}
                >
                  <span>
                    <span className="block text-xl leading-tight font-extrabold text-white" style={{ fontStretch: "108%" }}>
                      {t.name}
                    </span>
                    <span className="mt-3 block text-mist">{t.hook}</span>
                  </span>
                  <span className="text-sm font-semibold text-gold">Dar la vuelta</span>
                </button>
                <div className="flip-face flip-back glass-strong glow-gold absolute inset-0 flex flex-col rounded-[var(--radius-card)] p-4">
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
            </div>
          );
        })}
      </div>
    </SlideFrame>
  );
}

export function SlideErrores() {
  return (
    <SlideFrame section="3 · Trucos" title="Errores que hacen suspender" lead="La IA no suspende: suspende quien entrega sin revisar.">
      <ul className="grid gap-3 lg:grid-cols-2">
        {MISTAKES.map((m) => (
          <li key={m.bad} className="glass rounded-[var(--radius-card)] p-5">
            <p className="flex items-start gap-2 text-lg font-bold text-white">
              <X className="mt-1 shrink-0 text-bad" size={20} /> {m.bad}
            </p>
            <p className="mt-2 flex items-start gap-2 text-mist">
              <Check className="mt-0.5 shrink-0 text-ok" size={18} /> {m.fix}
            </p>
          </li>
        ))}
      </ul>
    </SlideFrame>
  );
}

export function SlideCuriosidades() {
  return (
    <SlideFrame section="3 · Trucos" title="Cómo «piensan» los LLM" lead="Cinco curiosidades que explican sus aciertos y sus fallos.">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {CURIOSITIES.map((c, i) => (
          <Card key={c.title} className={i === 0 ? "md:col-span-2 xl:col-span-1" : ""}>
            <h3 className="text-xl font-extrabold text-white" style={{ fontStretch: "108%" }}>
              {c.title}
            </h3>
            <p className="mt-2 leading-relaxed text-mist">{c.text}</p>
          </Card>
        ))}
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
