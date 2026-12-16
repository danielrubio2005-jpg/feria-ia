import { ADMIN_COOKIE, adminConfigured, checkPin, clearLogin, createSessionToken, isAdmin, loginBlocked, registerFailedLogin } from "@/lib/auth";
import { cleanText, fail, ipHash, json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  return json({ ok: true, admin: isAdmin(req), configured: adminConfigured() });
}

export async function POST(req: Request) {
  if (!adminConfigured()) return fail("Falta configurar ADMIN_PIN en las variables de entorno.", 503);
  const key = ipHash(req);
  if (loginBlocked(key)) return fail("Demasiados intentos. Espera 10 minutos.", 429);
  const b = await readJson<{ pin?: string }>(req);
  const pin = cleanText(b?.pin, 64);
  if (!checkPin(pin)) {
    registerFailedLogin(key);
    return fail("PIN incorrecto.", 401);
  }
  clearLogin(key);
  const { token, maxAge } = createSessionToken();
  const secure = new URL(req.url).protocol === "https:" ? "; Secure" : "";
  return json({ ok: true }, 200, {
    "set-cookie": `${ADMIN_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`,
  });
}

export async function DELETE() {
  return json({ ok: true }, 200, { "set-cookie": `${ADMIN_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0` });
}
