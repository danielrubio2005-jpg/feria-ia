import { eventConfig, placeLabel, siteUrl, timeLabel, type EventConfig } from "@config/event";

/** Mensaje promocional listo para pegar en grupos de WhatsApp */
export function whatsappMessage(cfg: EventConfig = eventConfig, url = siteUrl()): string {
  const when = cfg.startTime ? `${cfg.dateLabel} a las ${timeLabel(cfg)}` : `${cfg.dateLabel} (hora por confirmar)`;
  return [
    "📊 ¿Cansado de estudiar horas sin avanzar o de usar la IA solo para pedir resúmenes básicos?",
    "",
    `El *${when}* montamos *${cfg.standName}* en la ${cfg.faculty} de la ${cfg.university}. Son ${cfg.durationMin} minutos 100 % prácticos con tu portátil: ${cfg.tools.join(", ")}.`,
    "",
    "Vas a aprender:",
    "✅ Qué modelo usar para cada tarea (y cuándo merece la pena el modo razonamiento)",
    "✅ Cómo subir apuntes largos sin que la IA se pierda (tokens y contexto)",
    "✅ Prompts profesionales para Mates, Micro/Macro, Estadística, Contabilidad y Marketing",
    "✅ Trucos para convertir tus apuntes en exámenes tipo test y cazar errores de la IA",
    "",
    "🎁 *Regalos gratis:* un asistente de IA especializado en Económicas + una plantilla rellenable de prompts para exámenes.",
    "",
    `📍 Lugar: ${placeLabel(cfg)}`,
    `💻 Trae tu portátil (plaza gratuita, aforo limitado): ${url}/inscripcion`,
  ].join("\n");
}
