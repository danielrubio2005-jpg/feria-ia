import "server-only";
import { env } from "./env";
import { store } from "./store";

export type LimitResult = { ok: true } | { ok: false; scope: "session" | "ip" | "daily" | "monthly"; message: string };

/** Límites del asistente cuando usa NUESTRA clave (protegen el presupuesto) */
export async function checkAiLimits(sessionId: string, ipHash: string): Promise<LimitResult> {
  const hourAgo = new Date(Date.now() - 3600_000);
  const madridNow = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Madrid" }));
  const offset = Date.now() - madridNow.getTime();
  const dayStart = new Date(new Date(madridNow).setHours(0, 0, 0, 0) + offset);
  const monthStart = new Date(new Date(madridNow.getFullYear(), madridNow.getMonth(), 1).getTime() + offset);

  const [bySession, byIp, daily, monthly] = await Promise.all([
    store.countChat({ since: hourAgo, sessionId }),
    store.countChat({ since: hourAgo, ipHash }),
    store.countChat({ since: dayStart }),
    store.countChat({ since: monthStart }),
  ]);

  if (monthly >= env.aiMonthly)
    return { ok: false, scope: "monthly", message: "Se ha agotado la cuota mensual gratuita del asistente." };
  if (daily >= env.aiDaily)
    return { ok: false, scope: "daily", message: "Se ha agotado la cuota de hoy del asistente. Vuelve mañana." };
  if (bySession >= env.aiSessionPerHour)
    return { ok: false, scope: "session", message: `Has llegado a ${env.aiSessionPerHour} mensajes en una hora. Descansa un poco y vuelve.` };
  if (byIp >= env.aiIpPerHour)
    return { ok: false, scope: "ip", message: "Demasiados mensajes desde esta red. Espera unos minutos." };
  return { ok: true };
}
