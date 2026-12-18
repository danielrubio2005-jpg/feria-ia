"use client";
import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  QrCode,
  RefreshCw,
  Unlock,
  Users,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { eventConfig, siteUrl, shortUrl } from "@config/event";
import { SLIDES, slideIndex } from "@/content/slides-meta";
import { QUIZ } from "@/content/quiz";
import { SCALE_LABELS } from "@/content/survey";
import { useLive, usePresence } from "@/hooks/useLive";
import { getSessionId, postJson } from "@/lib/client";
import { whatsappMessage } from "@/lib/whatsapp";
import type { GiftLead, LiveState, Registration, SurveySummary } from "@/lib/types";
import { Brand } from "../ui/Brand";
import { CopyButton } from "../ui/CopyButton";
import { QR } from "../ui/QR";
import { Columns, HBars, Stat } from "../Bars";

type Stats = {
  ok: true;
  health: { storage: string; supabase: boolean; mail: string | null; ai: string; aiModel: string; chatToday: number | null; aiDaily: number };
  live: LiveState;
  registrations: { capacity: number; list: Registration[] };
  survey: SurveySummary;
  quiz: {
    count: number;
    avgScore: number;
    avgPct: number;
    total: number;
    perQuestion: { id: string; label: string; question: string; pct: number }[];
    distribution: { score: number; count: number }[];
  };
  feedback: {
    count: number;
    avgRating: number;
    avgUseful: number;
    recommendPct: number;
    nps: number;
    ratingDist: number[];
    comments: { at: string; rating: number; text: string }[];
  };
  leads: { list: GiftLead[]; sent: number; errors: number };
};

type Tab = "directo" | "difusion" | "estadisticas" | "regalos";

const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("es-ES", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—";

/* ================================================================== */
export function AdminApp() {
  const [auth, setAuth] = useState<"checking" | "out" | "in">("checking");
  const [configured, setConfigured] = useState(true);

  useEffect(() => {
    fetch("/api/admin/login", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setConfigured(d.configured);
        setAuth(d.admin ? "in" : "out");
      })
      .catch(() => setAuth("out"));
  }, []);

  if (auth === "checking") return <div className="min-h-dvh" />;
  if (auth === "out") return <Login configured={configured} onIn={() => setAuth("in")} />;
  return <Dashboard onOut={() => setAuth("out")} />;
}

function Login({ configured, onIn }: { configured: boolean; onIn: () => void }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <form
        className="glass-strong w-full max-w-sm space-y-4 rounded-[22px] p-7"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          const res = await postJson("/api/admin/login", { pin }, 0);
          setBusy(false);
          if (res.ok) onIn();
          else setError(res.error);
        }}
      >
        <Brand />
        <h1 className="display text-3xl text-white">Panel del stand</h1>
        {!configured && (
          <p className="rounded-xl border border-gold/50 bg-gold/10 p-3 text-sm text-ink">
            Falta la variable <b>ADMIN_PIN</b> en Vercel. Añádela y vuelve a desplegar.
          </p>
        )}
        <div>
          <label htmlFor="pin" className="label">
            PIN
          </label>
          <input id="pin" type="password" autoComplete="current-password" className="field text-lg tracking-widest" value={pin} onChange={(e) => setPin(e.target.value)} autoFocus />
        </div>
        {error && <p className="text-sm text-bad">{error}</p>}
        <button className="btn-gold w-full" disabled={!pin || busy}>
          <KeyRound size={18} /> {busy ? "Comprobando…" : "Entrar"}
        </button>
      </form>
    </main>
  );
}

/* ================================================================== */
function Dashboard({ onOut }: { onOut: () => void }) {
  const [tab, setTab] = useState<Tab>("directo");
  const [stats, setStats] = useState<Stats | null>(null);
  const [statsError, setStatsError] = useState("");
  const [clientId, setClientId] = useState("");
  const { live, conn, accept } = useLive();
  useEffect(() => setClientId(getSessionId()), []);
  const students = usePresence("presenter", clientId, Boolean(clientId));

  const loadStats = useCallback(async () => {
    try {
      const r = await fetch("/api/admin/stats", { cache: "no-store" });
      if (r.status === 401) return onOut();
      const d = await r.json();
      if (d.ok) {
        setStats(d);
        setStatsError("");
      } else setStatsError(d.error);
    } catch {
      setStatsError("Sin conexión con el servidor.");
    }
  }, [onOut]);

  useEffect(() => {
    loadStats();
    const id = setInterval(loadStats, tab === "directo" ? 15000 : 5000);
    return () => clearInterval(id);
  }, [loadStats, tab]);

  const tabs: { id: Tab; label: string }[] = [
    { id: "directo", label: "Directo" },
    { id: "difusion", label: "Difusión" },
    { id: "estadisticas", label: "Estadísticas" },
    { id: "regalos", label: "Regalos" },
  ];

  return (
    <main className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-line/60 bg-navy-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-5">
            <Brand size={26} />
            <nav className="flex gap-1" role="tablist">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={`rounded-lg px-3.5 py-2 text-sm font-semibold ${tab === t.id ? "bg-navy-700 text-white" : "text-muted hover:text-white"}`}
                >
                  {t.label}
                </button>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="chip">
              <Users size={14} className="text-cyan" /> <b className="tabular-nums text-white">{students}</b> conectados
            </span>
            <span className={`chip ${conn === "live" ? "!border-ok/50" : conn === "offline" ? "!border-bad/60" : ""}`}>
              {conn === "live" ? "Tiempo real" : conn === "offline" ? "Sin conexión" : conn === "polling" ? "Sondeo" : "Conectando"}
            </span>
            <button
              className="btn-ghost !px-3 !py-2 text-sm"
              onClick={async () => {
                await fetch("/api/admin/login", { method: "DELETE" });
                onOut();
              }}
            >
              <LogOut size={15} /> Salir
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1400px] px-4 py-6">
        {stats && <HealthBanner h={stats.health} />}
        {statsError && <p className="mb-4 rounded-xl border border-bad/50 bg-bad/10 p-3 text-sm">{statsError}</p>}
        {tab === "directo" && <Directo live={live} accept={accept} students={students} />}
        {tab === "difusion" && <Difusion stats={stats} />}
        {tab === "estadisticas" && (
          <>
            <Estadisticas stats={stats} />
            <ResetPanel onDone={loadStats} />
          </>
        )}
        {tab === "regalos" && <Regalos stats={stats} reload={loadStats} />}
      </div>
    </main>
  );
}

function HealthBanner({ h }: { h: Stats["health"] }) {
  const issues: string[] = [];
  if (h.storage === "memory") issues.push("MODO DEMO: sin Supabase, los datos se pierden y no hay sincronización entre portátiles");
  if (!h.mail) issues.push("Correo sin configurar: el regalo no se enviará por email");
  if (h.ai === "sin clave") issues.push("Asistente sin clave de IA: solo funcionará con la clave del alumno");
  if (issues.length === 0)
    return (
      <p className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted">
        <CheckCircle2 size={16} className="text-ok" /> Todo conectado · Supabase · correo {h.mail} · IA {h.ai} ({h.aiModel}) · mensajes hoy{" "}
        {h.chatToday ?? "—"}/{h.aiDaily}
      </p>
    );
  return (
    <div className="mb-4 space-y-1 rounded-xl border border-gold/50 bg-gold/10 p-3 text-sm">
      {issues.map((i) => (
        <p key={i} className="flex items-start gap-2">
          <AlertTriangle size={16} className="mt-0.5 shrink-0 text-gold" /> {i}
        </p>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
function Directo({ live, accept, students }: { live: LiveState | null; accept: (s: LiveState) => void; students: number }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [bigQr, setBigQr] = useState(false);
  const idx = live ? slideIndex(live.slideId) : 0;
  const meta = SLIDES[idx]!;

  const update = useCallback(
    async (patch: Partial<Pick<LiveState, "slideId" | "locked" | "showQr">>) => {
      setBusy(true);
      setErr("");
      const res = await postJson<{ live: LiveState }>("/api/live", patch, 1);
      setBusy(false);
      if (res.ok) accept(res.live);
      else setErr(res.error);
    },
    [accept],
  );

  const goto = useCallback((i: number) => update({ slideId: SLIDES[Math.max(0, Math.min(SLIDES.length - 1, i))]!.id }), [update]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (["ArrowRight", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        goto(idx + 1);
      } else if (["ArrowLeft", "PageUp"].includes(e.key)) {
        e.preventDefault();
        goto(idx - 1);
      } else if (e.key.toLowerCase() === "l" && live) update({ locked: !live.locked });
      else if (e.key.toLowerCase() === "q" && live) update({ showQr: !live.showQr });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goto, idx, live, update]);

  let lastSection = "";
  return (
    <div className="grid gap-5 xl:grid-cols-[280px_1fr_320px]">
      <aside className="glass max-h-[calc(100dvh-140px)] overflow-y-auto rounded-[var(--radius-card)] p-3 scrollbar-thin">
        <ol>
          {SLIDES.map((s, i) => {
            const head = s.section !== lastSection ? s.section : null;
            lastSection = s.section;
            return (
              <li key={s.id}>
                {head && <p className="mt-3 mb-1 px-2 text-xs font-semibold text-muted first:mt-0">{head}</p>}
                <button
                  onClick={() => goto(i)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm ${
                    i === idx ? "bg-gold text-navy-950 font-bold" : "text-mist hover:bg-navy-700"
                  }`}
                >
                  <span className="truncate">
                    <span className="mr-2 tabular-nums opacity-70">{i + 1}</span>
                    {s.title}
                  </span>
                  <span className="shrink-0 text-xs tabular-nums opacity-70">{String(s.minutes).replace(".", ",")}′</span>
                </button>
              </li>
            );
          })}
        </ol>
      </aside>

      <section className="min-w-0 space-y-4">
        <div className="glass overflow-hidden rounded-[var(--radius-card)]">
          <div className="flex items-center justify-between gap-2 border-b border-line/60 px-4 py-2 text-sm text-muted">
            <span>Vista del proyector (lo mismo que ven los alumnos bloqueados)</span>
            <a href="/stand?modo=proyector" target="_blank" className="inline-flex items-center gap-1 text-cyan hover:text-white">
              Abrir en otra pestaña <ExternalLink size={14} />
            </a>
          </div>
          <div className="relative aspect-video w-full bg-navy-950">
            <iframe src="/stand?modo=proyector" title="Vista del proyector" className="absolute top-0 left-0 h-[200%] w-[200%] origin-top-left scale-50 border-0" />
          </div>
        </div>
        <div className="glass rounded-[var(--radius-card)] p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-bold text-white">
              {idx + 1}. {meta.title}
            </h2>
            <span className="text-sm text-muted">
              {meta.section} · {String(meta.minutes).replace(".", ",")} min
            </span>
          </div>
          <ul className="mt-3 space-y-2">
            {meta.notes.map((n) => (
              <li key={n} className="flex gap-2 text-lg leading-snug text-ink">
                <span className="text-gold">•</span> {n}
              </li>
            ))}
          </ul>
          {meta.interactive && live?.locked && (
            <p className="mt-4 rounded-lg border border-cyan/40 bg-cyan/5 p-3 text-sm text-ink">
              Diapositiva interactiva: libera la navegación (tecla L) para que la exploren.
            </p>
          )}
        </div>
      </section>

      <aside className="space-y-4">
        <div className="glass rounded-[var(--radius-card)] p-4">
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-ghost !py-5" onClick={() => goto(idx - 1)} disabled={busy || idx === 0}>
              <ChevronLeft /> Atrás
            </button>
            <button className="btn-gold !py-5" onClick={() => goto(idx + 1)} disabled={busy || idx === SLIDES.length - 1}>
              Siguiente <ChevronRight />
            </button>
          </div>
          <p className="mt-2 text-center text-xs text-muted">Teclas: ← → · L bloquear/liberar · Q mostrar QR</p>
        </div>
        <div className="glass rounded-[var(--radius-card)] p-4">
          <p className="mb-2 text-sm font-semibold text-muted">Pantallas de los alumnos</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => update({ locked: true })}
              className={`btn !px-3 !py-3 text-sm ${live?.locked ? "bg-gold text-navy-950" : "border border-line bg-navy-900 text-mist"}`}
            >
              <Lock size={16} /> Bloqueadas
            </button>
            <button
              onClick={() => update({ locked: false })}
              className={`btn !px-3 !py-3 text-sm ${live && !live.locked ? "bg-cyan text-navy-950" : "border border-line bg-navy-900 text-mist"}`}
            >
              <Unlock size={16} /> Libres
            </button>
          </div>
          <p className="mt-2 text-xs text-muted">
            {live?.locked ? "Avanzan contigo y no pueden moverse." : "Pueden navegar a su ritmo (formularios, prompts)."}
          </p>
        </div>
        <div className="glass rounded-[var(--radius-card)] p-4">
          <p className="text-sm font-semibold text-muted">Alumnos conectados ahora</p>
          <p className="display text-5xl text-white tabular-nums">{students}</p>
        </div>
        <div className="glass rounded-[var(--radius-card)] p-4">
          <p className="mb-2 text-sm font-semibold text-muted">Código QR de acceso</p>
          <div className="grid gap-2">
            <button onClick={() => update({ showQr: !live?.showQr })} className={`btn text-sm ${live?.showQr ? "bg-gold text-navy-950" : "border border-line bg-navy-900 text-mist"}`}>
              <QrCode size={16} /> {live?.showQr ? "Ocultar QR en el proyector" : "Mostrar QR en el proyector"}
            </button>
            <button onClick={() => setBigQr(true)} className="btn-ghost text-sm">
              QR gigante en esta pantalla
            </button>
            <button onClick={() => goto(slideIndex("sala"))} className="btn-ghost text-sm">
              Proyectar resultados de la encuesta
            </button>
          </div>
        </div>
        {err && <p className="text-sm text-bad">{err}</p>}
      </aside>

      {bigQr && (
        <button className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-navy-950/97 p-6" onClick={() => setBigQr(false)} aria-label="Cerrar QR">
          <p className="display text-5xl text-white">Entra desde tu portátil</p>
          <div className="rounded-3xl bg-white p-5">
            <QR value={`${siteUrl()}/stand`} size={460} />
          </div>
          <p className="font-mono text-4xl font-bold text-gold">{shortUrl("/stand")}</p>
          <p className="text-muted">Pulsa para cerrar</p>
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
function Difusion({ stats }: { stats: Stats | null }) {
  const msg = whatsappMessage();
  const regs = stats?.registrations.list ?? [];
  const cap = stats?.registrations.capacity ?? eventConfig.capacity;
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_1.2fr]">
      <div className="space-y-5">
        <div className="glass rounded-[var(--radius-card)] p-5">
          <h2 className="text-lg font-bold text-white">Folleto</h2>
          <p className="mt-1 text-sm text-mist">Edita fecha, hora y aula, y descárgalo en PNG o PDF.</p>
          <a href="/folleto" target="_blank" className="btn-gold mt-4 text-sm">
            Abrir editor del folleto <ExternalLink size={15} />
          </a>
        </div>
        <div className="glass rounded-[var(--radius-card)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-white">Mensaje para WhatsApp</h2>
            <div className="flex gap-2">
              <CopyButton text={msg} label="Copiar para WhatsApp" className="btn-gold !px-3 !py-2 text-sm" />
              <a className="btn-ghost !px-3 !py-2 text-sm" href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer">
                <MessageCircle size={15} /> Abrir WhatsApp
              </a>
            </div>
          </div>
          <pre className="mt-4 rounded-xl bg-navy-950/70 p-4 font-sans text-sm leading-relaxed whitespace-pre-wrap text-mist">{msg}</pre>
          <p className="mt-2 text-xs text-muted">Se actualiza solo con los datos de event.config.ts.</p>
        </div>
      </div>
      <div className="glass rounded-[var(--radius-card)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-white">
            Inscritos <span className="tabular-nums text-gold">{regs.length}</span>
            <span className="text-muted">/{cap} plazas</span>
          </h2>
          <a href="/api/admin/export?type=inscritos" className="btn-ghost !px-3 !py-2 text-sm">
            <Download size={15} /> CSV
          </a>
        </div>
        <div className="mt-3 h-2 rounded-full bg-navy-950/70">
          <div className="h-2 rounded-full bg-gold" style={{ width: `${Math.min(100, (regs.length / cap) * 100)}%` }} />
        </div>
        <div className="mt-4 max-h-[60vh] overflow-auto scrollbar-thin">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-navy-800 text-muted">
              <tr>
                <th className="py-2 pr-3">Nombre</th>
                <th className="py-2 pr-3">Grado</th>
                <th className="py-2 pr-3">Curso</th>
                <th className="py-2 pr-3">Correo</th>
                <th className="py-2">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {regs.map((r) => (
                <tr key={r.id} className="border-t border-line/50">
                  <td className="py-2 pr-3 text-white">{r.fullName}</td>
                  <td className="py-2 pr-3 text-mist">{r.degree}</td>
                  <td className="py-2 pr-3 text-mist">{r.course}</td>
                  <td className="py-2 pr-3 text-mist">{r.email}</td>
                  <td className="py-2 text-muted">{fmtDate(r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {regs.length === 0 && <p className="py-6 text-center text-muted">Aún no hay inscritos. Comparte el folleto y el mensaje.</p>}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
function Panel({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="glass rounded-[var(--radius-card)] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-white">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const csvBtn = (type: string) => (
  <a href={`/api/admin/export?type=${type}`} className="btn-ghost !px-3 !py-1.5 text-sm">
    <Download size={14} /> CSV
  </a>
);

function Estadisticas({ stats }: { stats: Stats | null }) {
  if (!stats) return <p className="text-muted">Cargando…</p>;
  const { survey: s, quiz: q, feedback: f } = stats;
  return (
    <div className="space-y-5">
      <Panel title="Encuesta de entrada" action={csvBtn("encuesta")}>
        <div className="grid gap-5 lg:grid-cols-[220px_1fr_1fr]">
          <div className="grid gap-3">
            <Stat value={s.total} label="respuestas" />
            <Stat value={`${s.usedAiPct} %`} label="ha usado IA" accent />
          </div>
          <div>
            <h3 className="mb-3 text-sm font-semibold text-muted">Modelos usados</h3>
            <HBars data={s.models.map((m) => ({ label: m.name, value: m.count }))} />
          </div>
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-muted">Interés por la IA (media {s.avgInterest})</h3>
              <Columns values={s.interest} labels={["1", "2", "3", "4", "5"]} height={60} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-muted">
                Peligro para la humanidad (media {s.avgDanger}) · 1 = {SCALE_LABELS.danger[0]}
              </h3>
              <Columns values={s.danger} labels={["1", "2", "3", "4", "5"]} height={60} color="#E9B949" />
            </div>
            <div>
              <h3 className="mb-2 text-sm font-semibold text-muted">¿Ayuda de verdad? (media 1-5)</h3>
              <HBars max={5} data={[{ label: "Empresas", value: s.avgUsefulCompanies }, { label: "Estudiantes", value: s.avgUsefulStudents }]} />
            </div>
          </div>
        </div>
      </Panel>

      <Panel title="Test de aprendizaje" action={csvBtn("test")}>
        <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
          <div className="grid gap-3">
            <Stat value={q.count} label="tests completados" />
            <Stat value={`${q.avgScore}/${q.total}`} label={`nota media (${q.avgPct} % de acierto)`} accent />
          </div>
          <div>
            <h3 className="mb-3 text-sm font-semibold text-muted">% de acierto por pregunta</h3>
            <HBars max={100} unit=" %" data={q.perQuestion.map((p) => ({ label: p.label, value: p.pct, hint: p.question }))} />
            <p className="mt-2 text-xs text-muted">
              {QUIZ.map((x, i) => `P${i + 1}: ${x.question}`).join(" · ")}
            </p>
          </div>
        </div>
      </Panel>

      <Panel title="Valoración del stand" action={csvBtn("valoracion")}>
        <div className="grid gap-5 lg:grid-cols-[220px_1fr_1.2fr]">
          <div className="grid gap-3">
            <Stat value={f.count} label="valoraciones" />
            <Stat value={`${f.avgRating} ★`} label="media de estrellas" accent />
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Stat value={`${f.recommendPct} %`} label="lo recomendaría (7-10)" />
              <Stat value={f.nps} label="NPS" />
            </div>
            <Stat value={`${f.avgUseful}/5`} label="curioso y útil" />
            <div>
              <h3 className="text-sm font-semibold text-muted">Estrellas</h3>
              <Columns values={f.ratingDist} labels={["1★", "2★", "3★", "4★", "5★"]} height={60} color="#E9B949" />
            </div>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-muted">Comentarios ({f.comments.length})</h3>
            <ul className="max-h-[360px] space-y-2 overflow-auto scrollbar-thin">
              {f.comments.map((c, i) => (
                <li key={i} className="rounded-xl bg-navy-950/60 p-3 text-sm">
                  <p className="text-ink">{c.text}</p>
                  <p className="mt-1 text-xs text-muted">
                    {"★".repeat(c.rating)} · {fmtDate(c.at)}
                  </p>
                </li>
              ))}
              {f.comments.length === 0 && <li className="text-muted">Sin comentarios todavía.</li>}
            </ul>
          </div>
        </div>
      </Panel>
    </div>
  );
}

/* ------------------------------------------------------------------ */
function ResetPanel({ onDone }: { onDone: () => void }) {
  const [confirm, setConfirm] = useState("");
  const [withRegs, setWithRegs] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  return (
    <section className="mt-5 rounded-[var(--radius-card)] border border-bad/50 bg-bad/5 p-5">
      <h2 className="text-lg font-bold text-white">Borrar datos de prueba</h2>
      <p className="mt-1 text-sm text-mist">
        Vacía encuestas, tests, valoraciones, correos del regalo, uso del asistente y conectados, y vuelve a la diapositiva 1. No se puede deshacer:
        exporta antes los CSV si los quieres guardar.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-mist">
          <input type="checkbox" className="h-4 w-4 accent-[#ff8a8a]" checked={withRegs} onChange={(e) => setWithRegs(e.target.checked)} />
          Borrar también los inscritos
        </label>
        <input
          className="field !w-44 !py-2 text-sm"
          placeholder="Escribe BORRAR"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          aria-label="Confirmación"
        />
        <button
          className="btn !py-2 text-sm bg-bad text-navy-950 hover:bg-white"
          disabled={confirm !== "BORRAR" || busy}
          onClick={async () => {
            setBusy(true);
            setMsg("");
            const res = await postJson("/api/admin/reset", { confirm, includeRegistrations: withRegs }, 0);
            setBusy(false);
            setMsg(res.ok ? "Datos borrados. Todo listo para la feria." : res.error);
            if (res.ok) {
              setConfirm("");
              onDone();
            }
          }}
        >
          {busy ? "Borrando…" : "Borrar datos de prueba"}
        </button>
      </div>
      {msg && <p className="mt-3 text-sm text-ink">{msg}</p>}
    </section>
  );
}

/* ------------------------------------------------------------------ */
function Regalos({ stats, reload }: { stats: Stats | null; reload: () => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const leads = stats?.leads.list ?? [];
  const label: Record<string, string> = { enviado: "Enviado", error: "Error", pendiente: "Pendiente", demo: "Demo (sin correo)" };
  const color: Record<string, string> = { enviado: "text-ok", error: "text-bad", pendiente: "text-gold", demo: "text-muted" };
  return (
    <Panel
      title={`Correos del regalo (${leads.length})`}
      action={
        <div className="flex gap-2">
          <button onClick={reload} className="btn-ghost !px-3 !py-1.5 text-sm">
            <RefreshCw size={14} /> Actualizar
          </button>
          {csvBtn("leads")}
        </div>
      }
    >
      <div className="mb-4 grid grid-cols-3 gap-3 sm:max-w-xl">
        <Stat value={leads.length} label="correos" />
        <Stat value={stats?.leads.sent ?? 0} label="enviados" accent />
        <Stat value={stats?.leads.errors ?? 0} label="con error" />
      </div>
      <div className="max-h-[60vh] overflow-auto scrollbar-thin">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-navy-800 text-muted">
            <tr>
              <th className="py-2 pr-3">Correo</th>
              <th className="py-2 pr-3">Estado</th>
              <th className="py-2 pr-3">Fecha</th>
              <th className="py-2 pr-3">Intentos</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {leads.map((l) => (
              <tr key={l.id} className="border-t border-line/50 align-top">
                <td className="py-2 pr-3 text-white">{l.email}</td>
                <td className={`py-2 pr-3 font-semibold ${color[l.status]}`}>
                  {label[l.status]}
                  {l.error && <span className="block max-w-xs truncate text-xs font-normal text-muted" title={l.error}>{l.error}</span>}
                </td>
                <td className="py-2 pr-3 text-muted">{fmtDate(l.sentAt ?? l.createdAt)}</td>
                <td className="py-2 pr-3 tabular-nums text-muted">{l.attempts}</td>
                <td className="py-2 text-right">
                  {l.status !== "enviado" && (
                    <button
                      className="btn-ghost !px-3 !py-1 text-xs"
                      disabled={busy === l.id}
                      onClick={async () => {
                        setBusy(l.id);
                        await postJson("/api/admin/gift-retry", { id: l.id }, 0);
                        setBusy(null);
                        reload();
                      }}
                    >
                      {busy === l.id ? "Enviando…" : "Reenviar"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {leads.length === 0 && <p className="py-6 text-center text-muted">Aún nadie ha abierto el regalo.</p>}
      </div>
    </Panel>
  );
}
