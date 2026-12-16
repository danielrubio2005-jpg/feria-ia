"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Gift, X, FileText, FileDown, Bot, MailCheck, AlertTriangle } from "lucide-react";
import { GIFT_FILES } from "@/content/gift";
import { getFlag, getSessionId, postJson, setFlag } from "@/lib/client";

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;

type State = { phase: "form" | "sending" | "done"; status?: string; error?: string; email?: string };

export function GiftLinks() {
  return (
    <div className="grid gap-2">
      <a href="/asistente" target="_blank" rel="noreferrer" className="btn-gold !justify-start text-sm">
        <Bot size={18} /> Abrir asistente
      </a>
      <a href={GIFT_FILES[0].path} download className="btn-ghost !justify-start text-sm">
        <FileText size={18} /> Plantilla PDF
      </a>
      <a href={GIFT_FILES[1].path} download className="btn-ghost !justify-start text-sm">
        <FileDown size={18} /> Plantilla Word
      </a>
    </div>
  );
}

export function GiftForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<State>({ phase: "form" });

  useEffect(() => {
    const sent = getFlag("aci_gift_email");
    if (sent) setState({ phase: "done", status: "enviado", email: sent });
  }, []);

  const valid = EMAIL_RE.test(email.trim());

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || !consent || state.phase === "sending") return;
    setState({ phase: "sending" });
    const res = await postJson<{ status: string; error?: string }>("/api/gift", {
      email: email.trim(),
      consent,
      sessionId: getSessionId(),
    });
    if (!res.ok) {
      setState({ phase: "form", error: res.error });
      return;
    }
    if (res.status === "enviado") setFlag("aci_gift_email", email.trim());
    setState({ phase: "done", status: res.status, email: email.trim() });
  }

  if (state.phase === "done") {
    return (
      <div className="space-y-4">
        {state.status === "enviado" ? (
          <p className="flex items-start gap-2 text-mist">
            <MailCheck className="mt-0.5 shrink-0 text-ok" size={20} />
            <span>
              Enviado a <b className="text-white">{state.email}</b>. Si no lo ves en 2 minutos, mira en Spam o Promociones.
            </span>
          </p>
        ) : (
          <p className="flex items-start gap-2 text-mist">
            <AlertTriangle className="mt-0.5 shrink-0 text-gold" size={20} />
            <span>
              Hemos guardado tu correo, pero el envío ha fallado. Te lo reenviaremos. Mientras, descárgalo aquí mismo.
            </span>
          </p>
        )}
        <GiftLinks />
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div>
        <label htmlFor="gift-email" className="label">
          Tu correo (Gmail o el de la universidad)
        </label>
        <input
          id="gift-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          className="field text-lg"
          placeholder="nombre@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={email.length > 4 && !valid}
          required
        />
        {email.length > 4 && !valid && <p className="mt-1 text-sm text-bad">Revisa el correo: parece que falta algo.</p>}
      </div>
      <label className="flex items-start gap-3 text-sm text-mist">
        <input
          type="checkbox"
          className="mt-1 h-5 w-5 accent-[#E9B949]"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
        />
        <span>Acepto recibir este correo con los regalos. Solo lo usaremos para enviártelos.</span>
      </label>
      {state.error && <p className="text-sm text-bad">{state.error}</p>}
      <button type="submit" className="btn-gold w-full text-lg" disabled={!valid || !consent || state.phase === "sending"}>
        <Gift size={20} />
        {state.phase === "sending" ? "Enviando…" : "Enviarme el regalo"}
      </button>
      {!compact && <p className="text-xs text-faint">Recibirás el enlace al asistente y la plantilla en PDF y Word.</p>}
    </form>
  );
}

export function GiftModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    ref.current?.querySelector<HTMLInputElement>("input")?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-abyss/80 p-3 backdrop-blur-sm sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby="gift-title"
            className="glass-strong glow-gold relative w-full max-w-lg rounded-[22px] p-6 sm:p-8"
            initial={{ y: 40, scale: 0.96 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: "spring", damping: 24, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={onClose} className="absolute top-4 right-4 rounded-lg p-2 text-muted hover:text-white" aria-label="Cerrar">
              <X size={20} />
            </button>
            <div className="mb-5 flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold text-navy-950">
                <Gift size={26} />
              </span>
              <div>
                <h2 id="gift-title" className="display text-2xl">
                  Tu regalo
                </h2>
                <p className="text-sm text-muted">Asistente de Económicas + plantilla de prompts</p>
              </div>
            </div>
            <GiftForm />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function GiftButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      className="btn-gold fixed right-4 bottom-4 z-40 !rounded-2xl !px-5 !py-3.5 text-base shadow-[0_10px_40px_rgba(233,185,73,0.35)] sm:right-6 sm:bottom-6"
      initial={{ y: 80 }}
      animate={{ y: 0 }}
      transition={{ delay: 0.6, type: "spring", damping: 18 }}
    >
      <Gift size={20} /> Abrir regalo
    </motion.button>
  );
}
