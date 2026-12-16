"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Wand2 } from "lucide-react";
import { COMPARISONS, LIBRARY, PIECES } from "@/content/prompts";
import { CopyButton } from "../ui/CopyButton";
import { Markdown } from "../Markdown";
import { Card, Segmented, SlideFrame } from "./SlideFrame";

/* ------------------------------------------------------------------ */
export function SlideAmateurPro() {
  const [id, setId] = useState<(typeof COMPARISONS)[number]["id"]>(COMPARISONS[0].id);
  const [pro, setPro] = useState(false);
  const c = COMPARISONS.find((x) => x.id === id)!;
  return (
    <SlideFrame
      section="2 · Prompts"
      title="Amateur contra profesional"
      lead="Misma IA, misma duda. Lo único que cambia es cómo se pide."
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Asignatura" value={id} onChange={(v) => { setId(v); setPro(false); }} options={COMPARISONS.map((x) => ({ id: x.id, label: x.subject }))} />
        <div role="tablist" aria-label="Versión" className="flex rounded-full border border-line bg-navy-900 p-1">
          {[
            [false, "Amateur"],
            [true, "Profesional"],
          ].map(([v, l]) => (
            <button
              key={String(v)}
              role="tab"
              aria-selected={pro === v}
              onClick={() => setPro(v as boolean)}
              className={`rounded-full px-5 py-2 text-sm font-bold transition-colors ${
                pro === v ? (v ? "bg-gold text-navy-950" : "bg-bad/90 text-navy-950") : "text-mist"
              }`}
            >
              {l as string}
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={`${id}-${pro}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="mt-6 grid gap-5 lg:grid-cols-2"
        >
          <Card className={pro ? "glow-gold" : ""}>
            <p className="mb-2 text-sm font-semibold text-muted">El prompt</p>
            <p className={`prompt-text !text-[15px] ${pro ? "" : "text-xl !text-white"}`}>{pro ? c.pro : `«${c.amateur}»`}</p>
            {pro && (
              <div className="mt-4">
                <CopyButton text={c.pro} label="Copiar prompt" />
              </div>
            )}
          </Card>
          <Card>
            <p className="mb-2 text-sm font-semibold text-muted">Lo que suele devolver</p>
            {pro ? (
              <Markdown>{c.proOut}</Markdown>
            ) : (
              <p className="text-lg leading-relaxed text-mist italic">{c.amateurOut}</p>
            )}
            {!pro && <p className="mt-4 text-sm text-bad">Genérico, sin nivel, sin ejercicio y sin forma de comprobar que lo entiendes.</p>}
          </Card>
        </motion.div>
      </AnimatePresence>
      <p className="mt-3 text-xs text-faint">Respuestas de ejemplo resumidas.</p>
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
export function SlideFramework() {
  const [values, setValues] = useState<Record<string, string>>({});
  const assembled = useMemo(
    () =>
      PIECES.map((p) => (values[p.id] ?? "").trim())
        .filter(Boolean)
        .join("\n\n"),
    [values],
  );
  const filled = PIECES.filter((p) => (values[p.id] ?? "").trim()).length;
  return (
    <SlideFrame
      section="2 · Prompts"
      title="Las 5 piezas del prompt profesional"
      lead="Rellena cada pieza con tu asignatura. A la derecha se monta el prompt listo para copiar."
      wide
    >
      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <ol className="space-y-3">
          {PIECES.map((p, i) => (
            <li key={p.id} className="glass rounded-[var(--radius-card)] p-4">
              <div className="flex items-start gap-3">
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full font-bold tabular-nums ${
                    (values[p.id] ?? "").trim() ? "bg-gold text-navy-950" : "border border-cyan/40 text-cyan"
                  }`}
                >
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <label htmlFor={`piece-${p.id}`} className="font-bold text-white">
                      {p.name}
                    </label>
                    <button
                      type="button"
                      className="text-sm font-semibold text-cyan hover:text-white"
                      onClick={() => setValues((v) => ({ ...v, [p.id]: p.example }))}
                    >
                      Usar ejemplo
                    </button>
                  </div>
                  <p className="text-sm text-muted">{p.question}</p>
                  <textarea
                    id={`piece-${p.id}`}
                    rows={2}
                    className="field mt-2 resize-y !py-2 text-sm"
                    placeholder={p.placeholder}
                    value={values[p.id] ?? ""}
                    onChange={(e) => setValues((v) => ({ ...v, [p.id]: e.target.value }))}
                  />
                </div>
              </div>
            </li>
          ))}
        </ol>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Card className={filled === PIECES.length ? "glow-gold" : ""}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="font-bold text-white">Tu prompt</p>
              <span className="text-sm tabular-nums text-muted">
                {filled}/{PIECES.length} piezas
              </span>
            </div>
            <pre className="prompt-text max-h-[46vh] min-h-48 overflow-auto rounded-xl bg-navy-950/70 p-4 scrollbar-thin">
              {assembled || "Empieza por el Rol o pulsa «Usar ejemplo» en cada pieza."}
            </pre>
            <div className="mt-4 flex flex-wrap gap-2">
              <CopyButton text={assembled} label="Copiar prompt" className="btn-gold !py-2.5 text-sm" />
              <button
                type="button"
                className="btn-ghost !py-2.5 text-sm"
                onClick={() => setValues(Object.fromEntries(PIECES.map((p) => [p.id, p.example])))}
              >
                <Wand2 size={16} /> Rellenar ejemplo completo
              </button>
            </div>
            <p className="mt-4 text-sm text-mist">
              La pieza 5 es la que casi nadie usa: obliga a la IA a revisarse y a comprobar que lo has entendido.
            </p>
          </Card>
        </div>
      </div>
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
export function SlideBiblioteca() {
  const [subject, setSubject] = useState(LIBRARY[0]!.id);
  const [open, setOpen] = useState<string | null>(null);
  const s = LIBRARY.find((x) => x.id === subject)!;
  return (
    <SlideFrame
      section="2 · Prompts"
      title="Biblioteca de prompts por asignatura"
      lead="Copia, sustituye lo que va entre [corchetes] y pégalo en tu IA favorita."
      wide
    >
      <Segmented label="Asignatura" value={subject} onChange={(v) => { setSubject(v); setOpen(null); }} options={LIBRARY.map((x) => ({ id: x.id, label: x.name }))} />
      <p className="mt-3 text-sm text-muted">{s.topics}</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {s.prompts.map((p) => {
          const isOpen = open === p.id;
          return (
            <Card key={p.id} className="flex flex-col">
              <h3 className="text-lg font-bold text-white">{p.title}</h3>
              <p className="mt-1 text-sm text-muted">{p.use}</p>
              <div className={`relative mt-3 overflow-hidden rounded-xl bg-navy-950/70 ${isOpen ? "" : "max-h-40"}`}>
                <pre className="prompt-text p-3">{p.text}</pre>
                {!isOpen && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-navy-950 to-transparent" />}
              </div>
              <div className="mt-3 flex flex-wrap gap-2 pt-1">
                <CopyButton text={p.text} label="Copiar" className="btn-gold !px-3 !py-2 text-sm" />
                <button type="button" className="btn-ghost !px-3 !py-2 text-sm" onClick={() => setOpen(isOpen ? null : p.id)} aria-expanded={isOpen}>
                  <ChevronDown size={16} className={isOpen ? "rotate-180" : ""} /> {isOpen ? "Ver menos" : "Ver entero"}
                </button>
              </div>
            </Card>
          );
        })}
      </div>
    </SlideFrame>
  );
}
