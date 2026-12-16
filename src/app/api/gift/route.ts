import { store } from "@/lib/store";
import { deliverGift } from "@/lib/gift";
import { EMAIL_RE, cleanText, fail, isSessionId, json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: Request) {
  const b = await readJson<{ email?: string; sessionId?: string; consent?: boolean }>(req);
  if (!b) return fail("Datos no válidos.");
  const email = cleanText(b.email, 254).toLowerCase();
  if (!EMAIL_RE.test(email)) return fail("Revisa el correo: parece que falta algo.");
  if (b.consent !== true) return fail("Marca la casilla para poder enviarte el regalo.");
  const sessionId = isSessionId(b.sessionId) ? b.sessionId : null;

  try {
    const lead = await store.createLead(email, sessionId);
    // Protección contra duplicados: si ya se envió, no se reenvía
    if (lead.status === "enviado") return json({ ok: true, status: "enviado", already: true });
    // Evita reintentos en bucle desde el mismo navegador
    if (lead.attempts >= 3) return json({ ok: true, status: lead.status, error: "Demasiados intentos" });
    const res = await deliverGift(lead);
    return json({ ok: true, ...res });
  } catch (e) {
    console.error("gift", e);
    return fail("No hemos podido registrar tu correo. Inténtalo otra vez.", 500);
  }
}
