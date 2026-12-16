"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, GraduationCap, KeyRound, RotateCcw, Square, X } from "lucide-react";
import { getFlag, getSessionId, setFlag } from "@/lib/client";
import { Brand } from "./ui/Brand";
import { Markdown } from "./Markdown";

type Msg = { role: "user" | "model"; text: string; error?: boolean };
type Config = { mode: string; serverReady: boolean; allowByok: boolean; maxChars: number };

const SUBJECTS = [
  { id: "matematicas", label: "Matemáticas", starter: "Explícame paso a paso cómo resolver un problema de optimización con Lagrange y una restricción." },
  { id: "economia", label: "Economía", starter: "¿Qué ocurre en el modelo IS-LM si el banco central baja los tipos de interés?" },
  { id: "estadistica", label: "Estadística", starter: "¿Cómo interpreto un p-valor de 0,03 en un contraste bilateral al 5 %?" },
  { id: "contabilidad", label: "Contabilidad", starter: "Haz el asiento de una compra de mercaderías por 2.000 € + 21 % de IVA a pagar en 30 días." },
  { id: "finanzas", label: "Finanzas", starter: "Calcula el VAN de una inversión de 10.000 € con flujos de 4.000 € al año durante 3 años y una tasa del 5 %." },
  { id: "marketing", label: "Marketing", starter: "Ayúdame a hacer el DAFO de una cafetería que quiere abrir junto a la facultad." },
] as const;

const HISTORY_KEY = "aci_chat";
const KEY_KEY = "aci_user_key";

export function ChatApp() {
  const [config, setConfig] = useState<Config | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [subject, setSubject] = useState<string | null>(null);
  const [tutor, setTutor] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [userKey, setUserKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [notice, setNotice] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    fetch("/api/chat", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setConfig(d);
        if (d.mode === "byok" || (!d.serverReady && d.allowByok)) setShowKey(!getFlag(KEY_KEY));
      })
      .catch(() => setConfig({ mode: "server", serverReady: true, allowByok: true, maxChars: 1500 }));
    try {
      const saved = getFlag(HISTORY_KEY);
      if (saved) setMessages(JSON.parse(saved));
    } catch {
      /* nada */
    }
    setUserKey(getFlag(KEY_KEY) ?? "");
    setTutor(getFlag("aci_tutor") === "1");
  }, []);

  useEffect(() => {
    if (!streaming) setFlag(HISTORY_KEY, JSON.stringify(messages.slice(-30)));
    endRef.current?.scrollIntoView({ behavior: streaming ? "auto" : "smooth", block: "end" });
  }, [messages, streaming]);

  const maxChars = config?.maxChars ?? 1500;

  const send = useCallback(
    async (text: string) => {
      const t = text.trim();
      if (!t || streaming) return;
      if (t.length > maxChars) {
        setNotice(`Máximo ${maxChars} caracteres por mensaje. Divide la pregunta.`);
        return;
      }
      setNotice("");
      const history = [...messages.filter((m) => !m.error), { role: "user" as const, text: t }];
      setMessages([...history, { role: "model", text: "" }]);
      setInput("");
      setStreaming(true);
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            sessionId: getSessionId(),
            messages: history.map((m) => ({ role: m.role, text: m.text })),
            mode: tutor ? "tutor" : "normal",
            subject,
            userKey: userKey || undefined,
          }),
          signal: ctrl.signal,
        });
        const ct = res.headers.get("content-type") ?? "";
        if (!res.ok || ct.includes("application/json")) {
          const d = await res.json().catch(() => ({ error: "Error inesperado." }));
          setMessages([...history, { role: "model", text: d.error ?? "Error inesperado.", error: true }]);
          if (d.allowByok || d.code === "need_key") setShowKey(true);
          if (d.code === "byok_error") setNotice("Tu clave no funciona. Revísala o bórrala para usar la nuestra.");
          return;
        }
        const reader = res.body!.getReader();
        const dec = new TextDecoder();
        let acc = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += dec.decode(value, { stream: true });
          setMessages([...history, { role: "model", text: acc }]);
        }
      } catch (e) {
        if ((e as Error).name !== "AbortError")
          setMessages([...history, { role: "model", text: "Se ha perdido la conexión. Vuelve a enviar el mensaje.", error: true }]);
      } finally {
        setStreaming(false);
        abortRef.current = null;
        inputRef.current?.focus();
      }
    },
    [messages, streaming, maxChars, tutor, subject, userKey],
  );

  const off = config?.mode === "off";

  return (
    <main className="flex h-dvh flex-col">
      <header className="border-b border-line/60 bg-navy-950/90 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <a href="/" aria-label="Inicio">
              <Brand size={26} />
            </a>
            <span className="hidden text-sm text-muted sm:inline">Tutor de Ciencias Económicas</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setTutor((v) => {
                  setFlag("aci_tutor", v ? "0" : "1");
                  return !v;
                });
              }}
              aria-pressed={tutor}
              className={`btn !px-3 !py-2 text-sm ${tutor ? "bg-gold text-navy-950" : "border border-line bg-navy-900 text-mist hover:border-cyan/60"}`}
              title="La IA te guía paso a paso sin darte la solución a la primera"
            >
              <GraduationCap size={16} /> Tutor paso a paso {tutor ? "activado" : ""}
            </button>
            {config?.allowByok && (
              <button onClick={() => setShowKey((v) => !v)} className="btn-ghost !px-3 !py-2 text-sm" title="Usar tu propia clave">
                <KeyRound size={16} />
                <span className="hidden sm:inline">{userKey ? "Tu clave" : "Clave"}</span>
              </button>
            )}
            {messages.length > 0 && (
              <button
                onClick={() => {
                  abortRef.current?.abort();
                  setMessages([]);
                }}
                className="btn-ghost !px-3 !py-2 text-sm"
                title="Nueva conversación"
              >
                <RotateCcw size={16} />
              </button>
            )}
          </div>
        </div>
        <div className="mx-auto mt-3 flex max-w-4xl gap-2 overflow-x-auto pb-1 scrollbar-thin" role="group" aria-label="Asignatura">
          {SUBJECTS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSubject((cur) => (cur === s.id ? null : s.id))}
              aria-pressed={subject === s.id}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold ${
                subject === s.id ? "border-cyan bg-cyan text-navy-950" : "border-line bg-navy-800/70 text-mist hover:border-cyan/60"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </header>

      {showKey && (
        <div className="border-b border-line/60 bg-navy-900 px-4 py-4">
          <div className="mx-auto max-w-4xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-bold text-white">Usa tu propia clave (gratis)</p>
                <p className="mt-1 text-sm text-mist">
                  Crea una clave gratuita de Gemini en{" "}
                  <a className="text-cyan underline" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
                    aistudio.google.com/apikey
                  </a>{" "}
                  y pégala aquí. Se guarda solo en este navegador; nuestro servidor la usa para reenviar tu pregunta y no la almacena.
                </p>
              </div>
              <button onClick={() => setShowKey(false)} className="p-1 text-muted hover:text-white" aria-label="Cerrar">
                <X size={18} />
              </button>
            </div>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const k = (new FormData(e.currentTarget).get("k") as string).trim();
                setUserKey(k);
                setFlag(KEY_KEY, k);
                setShowKey(false);
                setNotice(k ? "Clave guardada. Ya puedes preguntar." : "");
              }}
            >
              <input name="k" type="password" autoComplete="off" defaultValue={userKey} placeholder="AIza… o sk-ant-…" className="field !py-2" />
              <button className="btn-gold !py-2 text-sm">Guardar</button>
              {userKey && (
                <button
                  type="button"
                  className="btn-ghost !py-2 text-sm"
                  onClick={() => {
                    setUserKey("");
                    setFlag(KEY_KEY, "");
                    setNotice("Clave borrada.");
                  }}
                >
                  Borrar
                </button>
              )}
            </form>
          </div>
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto scrollbar-thin">
        <div className="mx-auto max-w-4xl px-4 py-6">
          {messages.length === 0 && (
            <div className="py-6">
              <h1 className="display text-[clamp(2rem,6vw,3.2rem)] text-white">¿Qué estás estudiando?</h1>
              <p className="mt-3 max-w-2xl text-lg text-mist">
                Solo respondo dudas de Ciencias Económicas. Activa <b className="text-white">Tutor paso a paso</b> si quieres que te guíe en vez de darte el
                resultado.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {SUBJECTS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setSubject(s.id);
                      send(s.starter);
                    }}
                    disabled={off}
                    className="glass rounded-[var(--radius-card)] p-4 text-left hover:border-cyan/50"
                  >
                    <span className="text-sm font-semibold text-cyan">{s.label}</span>
                    <span className="mt-1 block text-ink">{s.starter}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          <ul className="space-y-5">
            {messages.map((m, i) => (
              <li key={i} className={m.role === "user" ? "flex justify-end" : ""}>
                {m.role === "user" ? (
                  <div className="max-w-[85%] rounded-2xl rounded-br-md bg-navy-700 px-4 py-3 whitespace-pre-wrap text-ink">{m.text}</div>
                ) : m.error ? (
                  <div className="rounded-xl border border-gold/50 bg-gold/10 px-4 py-3 text-ink">{m.text}</div>
                ) : m.text ? (
                  <Markdown math>{m.text}</Markdown>
                ) : (
                  <span className="inline-flex gap-1 py-2" aria-label="Escribiendo">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-cyan" style={{ animationDelay: `${d * 120}ms` }} />
                    ))}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <div ref={endRef} />
        </div>
      </div>

      <footer className="border-t border-line/60 bg-navy-950/90 px-4 py-3 backdrop-blur">
        <form
          className="mx-auto max-w-4xl"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          {notice && <p className="mb-2 text-sm text-gold">{notice}</p>}
          {off && <p className="mb-2 text-sm text-gold">El asistente está desactivado temporalmente.</p>}
          <div className="flex items-end gap-2">
            <label htmlFor="msg" className="sr-only">
              Tu pregunta
            </label>
            <textarea
              id="msg"
              ref={inputRef}
              rows={1}
              className="field max-h-48 min-h-[52px] resize-none"
              placeholder={tutor ? "Pega el ejercicio y te guío paso a paso…" : "Pregunta sobre tu asignatura…"}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = Math.min(e.target.scrollHeight, 192) + "px";
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              disabled={off}
            />
            {streaming ? (
              <button type="button" className="btn-ghost !h-[52px] !w-[52px] !p-0" onClick={() => abortRef.current?.abort()} aria-label="Parar">
                <Square size={18} />
              </button>
            ) : (
              <button type="submit" className="btn-gold !h-[52px] !w-[52px] !p-0" disabled={!input.trim() || off} aria-label="Enviar">
                <ArrowUp size={22} />
              </button>
            )}
          </div>
          <div className="mt-1.5 flex justify-between text-xs text-faint">
            <span>Puede equivocarse: comprueba cálculos y citas antes de usarlos.</span>
            <span className={input.length > maxChars ? "text-bad" : ""}>
              {input.length}/{maxChars}
            </span>
          </div>
        </form>
      </footer>
    </main>
  );
}
