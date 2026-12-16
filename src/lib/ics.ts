import { eventConfig, placeLabel, siteUrl, type EventConfig } from "@config/event";

const pad = (n: number) => String(n).padStart(2, "0");

function escapeIcs(s: string) {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

function addMinutes(hhmm: string, minutes: number): string {
  const [h, m] = hhmm.split(":").map(Number);
  const total = h! * 60 + m! + minutes;
  return `${pad(Math.floor(total / 60) % 24)}:${pad(total % 60)}`;
}

/** Evento .ics (hora de Madrid). Sin hora confirmada → evento de día completo. */
export function buildIcs(cfg: EventConfig = eventConfig): string {
  const dateCompact = cfg.date.replace(/-/g, "");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Aprueba con IA//Stand//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:stand-${dateCompact}@apruebaconia`,
    `DTSTAMP:${stamp}`,
  ];
  if (cfg.startTime) {
    const end = cfg.endTime ?? addMinutes(cfg.startTime, cfg.durationMin);
    lines.push(`DTSTART;TZID=Europe/Madrid:${dateCompact}T${cfg.startTime.replace(":", "")}00`);
    lines.push(`DTEND;TZID=Europe/Madrid:${dateCompact}T${end.replace(":", "")}00`);
  } else {
    const d = new Date(cfg.date + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + 1);
    const next = `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
    lines.push(`DTSTART;VALUE=DATE:${dateCompact}`, `DTEND;VALUE=DATE:${next}`);
  }
  const desc =
    `${cfg.title}.\n` +
    `Trae tu portátil (no hace falta programar). Duración: ${cfg.durationMin} min.\n` +
    (cfg.startTime ? "" : "Hora por confirmar: te avisaremos.\n") +
    `Web: ${siteUrl()}`;
  lines.push(
    `SUMMARY:${escapeIcs(`${cfg.standName} · Stand de IA para exámenes`)}`,
    `LOCATION:${escapeIcs(`${placeLabel(cfg)}, ${cfg.university}, ${cfg.city}`)}`,
    `DESCRIPTION:${escapeIcs(desc)}`,
    `URL:${siteUrl()}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT30M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Stand Aprueba con IA: coge tu portátil",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  );
  return lines.join("\r\n") + "\r\n";
}
