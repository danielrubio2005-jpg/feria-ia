"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Lock, Unlock, WifiOff, Radio } from "lucide-react";
import { shortUrl, siteUrl } from "@config/event";
import { FIRST_SLIDE_ID, SLIDES, slideIndex } from "@/content/slides-meta";
import { useLive, usePresence, type ConnStatus } from "@/hooks/useLive";
import { getFlag, getSessionId } from "@/lib/client";
import { Brand } from "../ui/Brand";
import { NetworkBackdrop } from "../ui/NetworkBackdrop";
import { QR } from "../ui/QR";
import { GiftButton, GiftModal } from "../GiftModal";
import { SurveyGate } from "./SurveyGate";
import { SLIDE_COMPONENTS } from "./registry";

function SyncBadge({ locked, conn }: { locked: boolean; conn: ConnStatus }) {
  if (conn === "offline")
    return (
      <span className="chip !border-bad/60 !text-bad">
        <WifiOff size={14} /> Sin conexión: reconectando…
      </span>
    );
  return locked ? (
    <span className="chip" title="La pantalla sigue al ponente">
      <Lock size={14} className="text-gold" /> Sigues al ponente
    </span>
  ) : (
    <span className="chip !border-cyan/60" title="Puedes moverte con las flechas">
      <Unlock size={14} className="text-cyan" /> Navegación libre
    </span>
  );
}

export function StandApp({ projector = false }: { projector?: boolean }) {
  const [gate, setGate] = useState<"checking" | "survey" | "ready">("checking");
  const [clientId, setClientId] = useState("");
  const [giftOpen, setGiftOpen] = useState(false);
  const [localId, setLocalId] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const dir = useRef(1);
  const prevIdx = useRef(0);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setClientId(getSessionId());
    setGate(projector || getFlag("aci_survey_done") ? "ready" : "survey");
  }, [projector]);

  const { live, conn } = useLive();
  usePresence(projector ? "projector" : "student", clientId, gate === "ready" && Boolean(clientId));

  const locked = projector ? true : (live?.locked ?? true);
  const followId = live?.slideId ?? FIRST_SLIDE_ID;
  useEffect(() => {
    if (locked) setLocalId(null);
  }, [locked]);
  const currentId = locked ? followId : (localId ?? followId);
  const idx = slideIndex(currentId);
  const meta = SLIDES[idx]!;
  const Slide = SLIDE_COMPONENTS[meta.id]!;

  useEffect(() => {
    dir.current = idx >= prevIdx.current ? 1 : -1;
    prevIdx.current = idx;
    scroller.current?.scrollTo({ top: 0 });
  }, [idx]);

  const flash = useCallback((m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 2200);
  }, []);

  const go = useCallback(
    (delta: number) => {
      if (locked) {
        flash("El ponente controla la presentación ahora mismo");
        return;
      }
      const next = Math.min(SLIDES.length - 1, Math.max(0, idx + delta));
      setLocalId(SLIDES[next]!.id);
    },
    [locked, idx, flash],
  );

  useEffect(() => {
    if (projector) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, projector]);

  const sections = useMemo(() => SLIDES.map((s) => s.section), []);

  if (gate === "checking") return <div className="min-h-dvh bg-navy-950" />;

  if (gate === "survey")
    return (
      <main className="relative min-h-dvh overflow-hidden">
        <NetworkBackdrop />
        <SurveyGate onDone={() => setGate("ready")} />
      </main>
    );

  return (
    <main className="relative flex h-dvh flex-col overflow-hidden">
      <NetworkBackdrop />
      <header className="relative z-10 flex items-center justify-between gap-3 border-b border-line/50 bg-navy-950/70 px-4 py-3 backdrop-blur sm:px-6">
        <div className="flex min-w-0 items-center gap-4">
          <Brand size={26} />
          <span className="hidden truncate text-sm text-muted md:inline">{sections[idx]}</span>
        </div>
        <div className="flex items-center gap-3">
          {projector ? (
            <span className="chip">
              <Radio size={14} className="text-cyan" /> Entra en <b className="font-mono text-white">{shortUrl("/stand")}</b>
            </span>
          ) : (
            <SyncBadge locked={locked} conn={conn} />
          )}
          <span className="text-sm tabular-nums text-muted">
            {idx + 1}/{SLIDES.length}
          </span>
        </div>
      </header>
      <div className="relative z-10 h-1 bg-navy-900">
        <motion.div className="h-1 bg-gold" animate={{ width: `${((idx + 1) / SLIDES.length) * 100}%` }} transition={{ type: "spring", damping: 30 }} />
      </div>

      <div ref={scroller} className="relative z-10 min-h-0 flex-1 overflow-y-auto scrollbar-thin">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={meta.id}
            initial={{ opacity: 0, x: 40 * dir.current }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 * dir.current }}
            transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <Slide />
          </motion.div>
        </AnimatePresence>
      </div>

      {!projector && (
        <nav className="absolute bottom-4 left-4 z-30 flex items-center gap-2 sm:bottom-6 sm:left-6" aria-label="Navegación de diapositivas">
          <button className="btn-ghost !p-3" onClick={() => go(-1)} aria-label="Anterior" disabled={!locked && idx === 0}>
            <ChevronLeft size={20} />
          </button>
          <button className="btn-ghost !p-3" onClick={() => go(1)} aria-label="Siguiente" disabled={!locked && idx === SLIDES.length - 1}>
            <ChevronRight size={20} />
          </button>
          {!locked && localId && localId !== followId && (
            <button className="btn-ghost !py-2.5 text-sm" onClick={() => setLocalId(null)}>
              Ir donde está el ponente
            </button>
          )}
        </nav>
      )}

      {!projector && <GiftButton onClick={() => setGiftOpen(true)} />}
      <GiftModal open={giftOpen} onClose={() => setGiftOpen(false)} />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="glass-strong absolute bottom-24 left-1/2 z-40 -translate-x-1/2 rounded-xl px-4 py-2.5 text-sm text-white"
            role="status"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {live?.showQr && (
          <motion.div
            className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-navy-950/95 p-6 text-center backdrop-blur"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <p className="display text-4xl text-white sm:text-5xl">Entra desde tu portátil</p>
            <div className="rounded-3xl bg-white p-4">
              <QR value={`${siteUrl()}/stand`} size={projector ? 420 : 300} />
            </div>
            <p className="font-mono text-3xl font-bold text-gold sm:text-4xl">{shortUrl("/stand")}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
