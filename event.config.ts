/**
 * CONFIGURACIÓN CENTRAL DEL EVENTO
 * --------------------------------
 * Cambia aquí fecha, hora, aula, nombre o aforo. Todo lo demás
 * (folleto, mensaje de WhatsApp, inscripción, calendario .ics,
 * correo del regalo y presentación) se actualiza solo.
 *
 * Después de editar: guarda, haz commit y Vercel vuelve a publicar.
 */

export const eventConfig = {
  /** Marca del stand */
  standName: "Aprueba con IA",

  /** Título largo (folleto y metadatos) */
  title: "Guía básica para aprobar todos tus exámenes gracias a la Inteligencia Artificial",

  /** Subtítulo del folleto (se muestra en mayúsculas en el cartel) */
  posterSubtitle: "De apuntes infinitos a aprobar tus exámenes con IA",

  /** Fecha en formato AAAA-MM-DD (se usa para el .ics) */
  date: "2026-12-17",

  /** Fecha tal y como se lee */
  dateLabel: "Jueves 17 de diciembre",

  /**
   * Hora de inicio y fin en formato HH:MM (hora de Madrid).
   * Déjalas en null mientras no esté confirmada: el .ics se crea como
   * evento de día completo y el folleto muestra "Hora por confirmar".
   */
  startTime: null as string | null, // ej. "12:00"
  endTime: null as string | null, // ej. "12:45"

  /** Duración aproximada en minutos */
  durationMin: 45,

  /** Lugar */
  faculty: "Facultad de Ciencias Económicas",
  university: "Universidad de Alcalá (UAH)",
  room: "Aula por confirmar",
  city: "Alcalá de Henares",

  /** Ponentes */
  speakers: ["Daniel Rubio de Andrés", "Emiliano Javier Carrasco González"],

  /** Aforo (para el contador de plazas). Ajusta si la facultad te da otra cifra. */
  capacity: 40,

  /** Carreras objetivo (banda del folleto y formularios) */
  careers: ["Economía", "ADE", "Finanzas", "Marketing", "Contabilidad"],

  /** Herramientas que se ven en el stand */
  tools: ["ChatGPT", "Claude", "Gemini", "Copilot", "Grok"],

  /** URL pública. En Vercel se sobrescribe con NEXT_PUBLIC_SITE_URL. */
  siteUrl: "https://apruebaconia.vercel.app",
};

export type EventConfig = typeof eventConfig;

/** URL pública efectiva (variable de entorno > config) sin barra final */
export function siteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL;
  return (fromEnv && fromEnv.trim() ? fromEnv.trim() : eventConfig.siteUrl).replace(/\/$/, "");
}

/** URL corta legible (sin https://) */
export function shortUrl(path = ""): string {
  return (siteUrl() + path).replace(/^https?:\/\//, "");
}

/** "Hora por confirmar" o "12:00 – 12:45" */
export function timeLabel(cfg: Pick<EventConfig, "startTime" | "endTime"> = eventConfig): string {
  if (!cfg.startTime) return "Hora por confirmar";
  return cfg.endTime ? `${cfg.startTime} – ${cfg.endTime}` : cfg.startTime;
}

/** "Facultad de Ciencias Económicas · Aula X" */
export function placeLabel(cfg: Pick<EventConfig, "faculty" | "room"> = eventConfig): string {
  return cfg.room ? `${cfg.faculty} · ${cfg.room}` : cfg.faculty;
}
