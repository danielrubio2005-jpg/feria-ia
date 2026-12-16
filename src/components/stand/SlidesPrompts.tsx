"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BarChart3, BookOpen, ChevronDown, Megaphone, Sigma, TrendingUp, Wand2, X, ThumbsDown, ThumbsUp, Hammer } from "lucide-react";
import { COMPARISONS, LIBRARY, PIECES } from "@/content/prompts";
import { CopyButton } from "../ui/CopyButton";
import { Rich } from "../ui/Rich";
import { Markdown } from "../Markdown";
import { ChatMock } from "./ChatMock";
import { ISLMChart } from "./Diagrams";
import { Segmented, SlideFrame } from "./SlideFrame";

/* ------------------------------------------------------------------ */
/* AMATEUR vs PRO: dos chats lado a lado */
export function SlideAmateurPro() {
  const [id, setId] = useState<(typeof COMPARISONS)[number]["id"]>(COMPARISONS[0].id);
  const [full, setFull] = useState(false);
  const c = COMPARISONS.find((x) => x.id === id)!;
  return (
    <SlideFrame section="2 · Prompts" title="Misma duda, dos resultados" wide>
      <Segmented
        label="Asignatura"
        value={id}
        onChange={(v) => {
          setId(v);
          setFull(false);
        }}
        options={COMPARISONS.map((x) => ({ id: x.id, label: x.subject }))}
      />
      <AnimatePresence mode="wait">
        <motion.div
          key={id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="mt-5 grid gap-5 lg:grid-cols-2"
        >
          <div>
            <p className="mb-2 flex items-center gap-2 font-bold text-bad">
              <ThumbsDown size={18} /> Amateur
            </p>
            <ChatMock user={`«${c.amateur}»`} tone="bad" label={<span className="text-xs text-bad">genérico</span>}>
              <p className="text-mist italic">{c.amateurOut}</p>
            </ChatMock>
            <div className="mt-3 flex flex-wrap gap-2 text-sm">
              {["Sin nivel", "Sin ejemplo", "Sin comprobar"].map((t) => (
                <span key={t} className="chip !border-bad/50">
                  <X size={14} className="text-bad" /> {t}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 flex items-center gap-2 font-bold text-gold">
              <ThumbsUp size={18} /> Profesional
            </p>
            <ChatMock
              tone="good"
              user={
                <span>
                  <span className={full ? "" : "line-clamp-2"}>{c.pro}</span>
                  <button className="mt-1 block text-xs font-semibold text-cyan underline" onClick={() => setFull((v) => !v)}>
                    {full ? "Ver menos" : "Ver prompt completo"}
                  </button>
                </span>
              }
              label={<span className="text-xs text-gold">a medida</span>}
            >
              <div className={c.chart ? "grid items-center gap-3 sm:grid-cols-[1fr_1fr]" : ""}>
                {c.chart === "islm" && <ISLMChart className="w-full max-w-[280px]" />}
                <Markdown>{c.proOut}</Markdown>
              </div>
            </ChatMock>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <CopyButton text={c.pro} label="Copiar prompt" className="btn-gold !px-3 !py-1.5 text-sm" />
              {["Nivel", "Formato", "Verificación"].map((t) => (
                <span key={t} className="chip !border-gold/50">
                  <span className="text-gold">+</span> {t}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
      <p className="mt-3 text-xs text-faint">Respuestas de ejemplo resumidas.</p>
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
/* LAS 5 PIEZAS: línea de pasos + prompt coloreado + constructor opcional */
export function SlideFramework() {
  const [hover, setHover] = useState<string | null>(null);
  const [builder, setBuilder] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const assembled = useMemo(
    () =>
      PIECES.map((p) => (values[p.id] ?? "").trim())
        .filter(Boolean)
        .join("\n\n"),
    [values],
  );
  const example = PIECES.map((p) => p.example).join(" ");
  return (
    <SlideFrame section="2 · Prompts" title="La fórmula de las 5 piezas" wide>
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <ol className="relative space-y-2.5">
          <span className="absolute top-5 bottom-5 left-[19px] w-px bg-gradient-to-b from-cyan via-gold to-ok opacity-50" aria-hidden />
          {PIECES.map((p, i) => (
            <motion.li
              key={p.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              onMouseEnter={() => setHover(p.id)}
              onMouseLeave={() => setHover(null)}
              className={`relative flex items-center gap-4 rounded-2xl border px-3 py-3 transition-colors ${hover === p.id ? "bg-navy-700/60" : "border-transparent"}`}
              style={{ borderColor: hover === p.id ? p.color : "transparent" }}
            >
              <span
                className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full text-lg font-extrabold text-navy-950"
                style={{ background: p.color }}
              >
                {i + 1}
              </span>
              <span>
                <span className="block text-lg font-bold text-white">{p.name}</span>
                <Rich text={p.line} className="text-mist" />
              </span>
            </motion.li>
          ))}
        </ol>

        <div className="space-y-3">
          <div className="glass rounded-[var(--radius-card)] p-5">
            <p className="mb-3 text-sm font-semibold text-muted">Así queda un prompt completo</p>
            <p className="text-[17px] leading-relaxed">
              {PIECES.map((p) => (
                <span
                  key={p.id}
                  onMouseEnter={() => setHover(p.id)}
                  onMouseLeave={() => setHover(null)}
                  className="rounded px-0.5 transition-colors"
                  style={{
                    color: "#eaf1ff",
                    background: hover === p.id ? p.color + "55" : p.color + "1f",
                    boxShadow: `inset 0 -2px 0 ${p.color}`,
                  }}
                >
                  {p.example}{" "}
                </span>
              ))}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <CopyButton text={example} label="Copiar ejemplo" className="btn-ghost !px-3 !py-2 text-sm" />
              <button className="btn-gold !px-3 !py-2 text-sm" onClick={() => setBuilder((v) => !v)} aria-expanded={builder}>
                <Hammer size={16} /> {builder ? "Cerrar constructor" : "Construye el tuyo"}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {builder && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="glass space-y-2 rounded-[var(--radius-card)] p-4">
                  {PIECES.map((p) => (
                    <div key={p.id} className="flex items-start gap-2">
                      <span className="mt-2.5 h-3 w-3 shrink-0 rounded-full" style={{ background: p.color }} aria-hidden />
                      <textarea
                        rows={1}
                        aria-label={p.name}
                        className="field resize-y !py-2 text-sm"
                        placeholder={`${p.name}: ${p.placeholder}`}
                        value={values[p.id] ?? ""}
                        onChange={(e) => setValues((v) => ({ ...v, [p.id]: e.target.value }))}
                      />
                    </div>
                  ))}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <CopyButton text={assembled} label="Copiar mi prompt" className="btn-gold !px-3 !py-2 text-sm" />
                    <button
                      type="button"
                      className="btn-ghost !px-3 !py-2 text-sm"
                      onClick={() => setValues(Object.fromEntries(PIECES.map((p) => [p.id, p.example])))}
                    >
                      <Wand2 size={15} /> Rellenar ejemplo
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <p className="text-sm text-mist">
            <Rich text="La pieza 5 es la que **casi nadie usa** y la que **más nota** da." />
          </p>
        </div>
      </div>
    </SlideFrame>
  );
}

/* ------------------------------------------------------------------ */
/* BIBLIOTECA: carril vertical de asignaturas + tarjetas compactas */
const SUBJECT_ICONS: Record<string, typeof Sigma> = {
  mates: Sigma,
  economia: TrendingUp,
  estadistica: BarChart3,
  contabilidad: BookOpen,
  marketing: Megaphone,
};

export function SlideBiblioteca() {
  const [subject, setSubject] = useState(LIBRARY[0]!.id);
  const [open, setOpen] = useState<string | null>(null);
  const s = LIBRARY.find((x) => x.id === subject)!;
  return (
    <SlideFrame section="2 · Prompts" title="Biblioteca de prompts" lead="Copia, cambia lo que va entre [corchetes] y listo." wide>
      <div className="grid gap-5 lg:grid-cols-[230px_1fr]">
        <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible" role="tablist" aria-label="Asignatura">
          {LIBRARY.map((x) => {
            const Icon = SUBJECT_ICONS[x.id] ?? BookOpen;
            const on = x.id === subject;
            return (
              <button
                key={x.id}
                role="tab"
                aria-selected={on}
                onClick={() => {
                  setSubject(x.id);
                  setOpen(null);
                }}
                className={`flex shrink-0 items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                  on ? "border-cyan bg-cyan/10" : "border-line bg-navy-800/60 hover:border-cyan/50"
                }`}
              >
                <Icon size={22} className={on ? "text-cyan" : "text-muted"} />
                <span className="font-bold text-white">{x.name}</span>
              </button>
            );
          })}
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {s.prompts.map((p, i) => {
            const isOpen = open === p.id;
            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className={`glass flex flex-col rounded-[var(--radius-card)] p-5 ${isOpen ? "md:col-span-3" : ""}`}
              >
                <span className="text-xs font-bold text-cyan">{s.name}</span>
                <h3 className="mt-1 text-lg leading-tight font-bold text-white">{p.title}</h3>
                <p className="mt-1 text-sm text-muted">{p.use}</p>
                {isOpen && <pre className="prompt-text mt-3 max-h-[40vh] overflow-auto rounded-xl bg-navy-950/70 p-3 scrollbar-thin">{p.text}</pre>}
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <CopyButton text={p.text} label="Copiar" className="btn-gold !px-3 !py-2 text-sm" />
                  <button type="button" className="btn-ghost !px-3 !py-2 text-sm" onClick={() => setOpen(isOpen ? null : p.id)} aria-expanded={isOpen}>
                    <ChevronDown size={16} className={isOpen ? "rotate-180" : ""} /> {isOpen ? "Ocultar" : "Ver prompt"}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </SlideFrame>
  );
}

