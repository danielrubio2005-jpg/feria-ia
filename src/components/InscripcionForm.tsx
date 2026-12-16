"use client";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CalendarPlus, CheckCircle2 } from "lucide-react";
import { eventConfig } from "@config/event";
import { COURSES, DEGREES } from "@/content/survey";
import { getFlag, postJson, setFlag } from "@/lib/client";

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;

function googleCalendarUrl() {
  const d = eventConfig.date.replace(/-/g, "");
  let dates: string;
  if (eventConfig.startTime) {
    const s = eventConfig.startTime.replace(":", "");
    const e = (eventConfig.endTime ?? eventConfig.startTime).replace(":", "");
    dates = `${d}T${s}00/${d}T${e}00`;
  } else {
    const next = new Date(eventConfig.date + "T00:00:00Z");
    next.setUTCDate(next.getUTCDate() + 1);
    dates = `${d}/${next.toISOString().slice(0, 10).replace(/-/g, "")}`;
  }
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: `${eventConfig.standName} · Stand de IA para exámenes`,
    dates,
    ctz: "Europe/Madrid",
    location: `${eventConfig.faculty}, ${eventConfig.university}`,
    details: "Trae tu portátil. No hace falta programar.",
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

export function InscripcionForm() {
  const [f, setF] = useState({ fullName: "", degree: "", course: "", email: "", bringsLaptop: false, consent: false, website: "" });
  const [state, setState] = useState<"form" | "sending" | "done">("form");
  const [error, setError] = useState("");
  const [info, setInfo] = useState<{ duplicate?: boolean; waitlist?: boolean }>({});
  const [seats, setSeats] = useState<{ taken: number | null; capacity: number } | null>(null);

  useEffect(() => {
    if (getFlag("aci_inscrito")) setState("done");
    fetch("/api/inscripcion", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => d.ok && setSeats({ taken: d.taken, capacity: d.capacity }))
      .catch(() => {});
  }, []);

  const valid =
    f.fullName.trim().length >= 3 && f.degree && f.course && EMAIL_RE.test(f.email.trim()) && f.bringsLaptop && f.consent;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || state === "sending") return;
    setState("sending");
    setError("");
    const res = await postJson<{ duplicate: boolean; waitlist: boolean }>("/api/inscripcion", { ...f, email: f.email.trim() });
    if (!res.ok) {
      setError(res.error);
      setState("form");
      return;
    }
    setInfo({ duplicate: res.duplicate, waitlist: res.waitlist });
    setFlag("aci_inscrito", "1");
    setState("done");
  }

  if (state === "done")
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass glow-gold mt-6 rounded-[var(--radius-card)] p-6">
        <CheckCircle2 className="text-ok" size={40} />
        <h2 className="display mt-3 text-3xl text-white">{info.duplicate ? "Ya estabas inscrito" : "¡Plaza reservada!"}</h2>
        <p className="mt-2 text-mist">
          {info.waitlist
            ? "Estás en lista de espera: si alguien no viene, entras tú. Ven igualmente con tu portátil."
            : "Te esperamos con tu portátil cargado. Guárdalo en el calendario para que no se te pase."}
        </p>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <a href="/api/ics" className="btn-gold">
            <CalendarPlus size={18} /> Añadir al calendario
          </a>
          <a href={googleCalendarUrl()} target="_blank" rel="noreferrer" className="btn-ghost">
            Google Calendar
          </a>
        </div>
      </motion.div>
    );

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF((x) => ({ ...x, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  return (
    <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
      {seats && seats.taken !== null && (
        <p className="text-sm text-mist">
          <b className="text-gold tabular-nums">{Math.max(0, seats.capacity - seats.taken)}</b> plazas libres de {seats.capacity}
        </p>
      )}
      <div>
        <label htmlFor="fullName" className="label">
          Nombre y apellidos
        </label>
        <input id="fullName" className="field" autoComplete="name" value={f.fullName} onChange={set("fullName")} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="degree" className="label">
            Grado
          </label>
          <select id="degree" className="field" value={f.degree} onChange={set("degree")} required>
            <option value="">Elige</option>
            {DEGREES.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="course" className="label">
            Curso
          </label>
          <select id="course" className="field" value={f.course} onChange={set("course")} required>
            <option value="">Elige</option>
            {COURSES.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="email" className="label">
          Correo electrónico (Gmail)
        </label>
        <input id="email" type="email" inputMode="email" autoComplete="email" className="field" placeholder="nombre@gmail.com" value={f.email} onChange={set("email")} required />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" value={f.website} onChange={set("website")} aria-hidden />
      <label className="flex items-start gap-3 text-mist">
        <input type="checkbox" className="mt-1 h-5 w-5 accent-[#E9B949]" checked={f.bringsLaptop} onChange={set("bringsLaptop")} />
        <span>Traeré mi portátil (con batería)</span>
      </label>
      <label className="flex items-start gap-3 text-sm text-mist">
        <input type="checkbox" className="mt-1 h-5 w-5 accent-[#E9B949]" checked={f.consent} onChange={set("consent")} />
        <span>Acepto que usemos estos datos solo para gestionar mi plaza en el stand. Se borrarán después del evento.</span>
      </label>
      {error && <p className="text-bad">{error}</p>}
      <button type="submit" className="btn-gold w-full text-lg" disabled={!valid || state === "sending"}>
        {state === "sending" ? "Reservando…" : "Reservar mi plaza"}
      </button>
    </form>
  );
}
