"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Lock } from "lucide-react";
import { SCALE_LABELS, SURVEY_MODELS } from "@/content/survey";
import { getSessionId, postJson, setFlag } from "@/lib/client";
import { Scale } from "../ui/Scale";
import { Brand } from "../ui/Brand";

/** Encuesta de acceso obligatoria (sin opción de saltar) */
export function SurveyGate({ onDone }: { onDone: () => void }) {
  const [usedAi, setUsedAi] = useState<boolean | null>(null);
  const [models, setModels] = useState<string[]>([]);
  const [interest, setInterest] = useState<number | null>(null);
  const [danger, setDanger] = useState<number | null>(null);
  const [uc, setUc] = useState<number | null>(null);
  const [us, setUs] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const complete =
    usedAi !== null && (!usedAi || models.length > 0) && interest !== null && danger !== null && uc !== null && us !== null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!complete || sending) return;
    setSending(true);
    setError("");
    const res = await postJson("/api/survey", {
      sessionId: getSessionId(),
      usedAi,
      models: usedAi ? models : [],
      interest,
      danger,
      usefulCompanies: uc,
      usefulStudents: us,
    });
    setSending(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setFlag("aci_survey_done", "1");
    onDone();
  }

  const q = "glass rounded-[var(--radius-card)] p-5";
  return (
    <motion.form
      onSubmit={submit}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative mx-auto w-full max-w-2xl space-y-4 px-4 py-8"
    >
      <Brand />
      <div>
        <h1 className="display mt-6 text-4xl text-white">Antes de entrar, 30 segundos</h1>
        <p className="mt-2 flex items-center gap-2 text-mist">
          <Lock size={16} className="text-gold" /> Es anónima y obligatoria. Proyectaremos los resultados de la sala.
        </p>
      </div>

      <fieldset className={q}>
        <legend className="mb-3 font-bold text-white">¿Has utilizado alguna vez la Inteligencia Artificial?</legend>
        <div className="flex gap-2">
          {[
            [true, "Sí"],
            [false, "No"],
          ].map(([v, l]) => (
            <button
              key={String(v)}
              type="button"
              aria-pressed={usedAi === v}
              onClick={() => setUsedAi(v as boolean)}
              className={`flex-1 rounded-xl border py-3 text-lg font-bold ${
                usedAi === v ? "border-gold bg-gold text-navy-950" : "border-line bg-navy-900 text-mist hover:border-cyan/60"
              }`}
            >
              {l as string}
            </button>
          ))}
        </div>
      </fieldset>

      {usedAi && (
        <fieldset className={q}>
          <legend className="mb-3 font-bold text-white">¿Qué modelos has usado? (marca todos)</legend>
          <div className="flex flex-wrap gap-2">
            {SURVEY_MODELS.map((m) => {
              const on = models.includes(m);
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setModels((xs) => (on ? xs.filter((x) => x !== m) : [...xs, m]))}
                  className={`rounded-full border px-4 py-2 font-semibold ${
                    on ? "border-cyan bg-cyan text-navy-950" : "border-line bg-navy-900 text-mist hover:border-cyan/60"
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <fieldset className={q}>
        <legend className="mb-3 font-bold text-white">¿Te interesa el mundo de la IA?</legend>
        <Scale name="Interés" value={interest} onChange={setInterest} labels={SCALE_LABELS.interest} />
      </fieldset>

      <fieldset className={q}>
        <legend className="mb-3 font-bold text-white">¿Crees que la IA supone un peligro para la humanidad?</legend>
        <Scale name="Peligro" value={danger} onChange={setDanger} labels={SCALE_LABELS.danger} />
      </fieldset>

      <fieldset className={q}>
        <legend className="mb-3 font-bold text-white">¿Crees que ayuda realmente…</legend>
        <p className="mb-2 text-sm text-mist">…a las empresas a trabajar?</p>
        <Scale name="Útil para empresas" value={uc} onChange={setUc} labels={SCALE_LABELS.useful} />
        <p className="mt-4 mb-2 text-sm text-mist">…a los estudiantes a estudiar?</p>
        <Scale name="Útil para estudiantes" value={us} onChange={setUs} labels={SCALE_LABELS.useful} />
      </fieldset>

      {error && <p className="text-bad">{error}</p>}
      <button type="submit" className="btn-gold w-full text-lg" disabled={!complete || sending}>
        {sending ? "Guardando…" : "Entrar al stand"} <ArrowRight size={20} />
      </button>
      {!complete && <p className="text-center text-sm text-muted">Responde todas las preguntas para continuar.</p>}
    </motion.form>
  );
}
