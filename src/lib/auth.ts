import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "./env";

export const ADMIN_COOKIE = "aci_admin";
const SESSION_HOURS = 14;

function secret(): string {
  // Si no hay ADMIN_SECRET, derivamos uno del PIN (menos seguro, pero funciona)
  return env.adminSecret || `pin:${env.adminPin}:aprueba-con-ia`;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function adminConfigured(): boolean {
  return env.adminPin.length >= 4;
}

export function checkPin(pin: string): boolean {
  if (!adminConfigured()) return false;
  const a = Buffer.from(pin);
  const b = Buffer.from(env.adminPin);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function createSessionToken(): { token: string; maxAge: number } {
  const exp = Date.now() + SESSION_HOURS * 3600_000;
  const payload = `admin.${exp}`;
  return { token: `${payload}.${sign(payload)}`, maxAge: SESSION_HOURS * 3600 };
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token || !adminConfigured()) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [role, expStr, sig] = parts;
  const payload = `${role}.${expStr}`;
  const expected = sign(payload);
  const a = Buffer.from(sig!);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  return role === "admin" && Number(expStr) > Date.now();
}

export function readCookie(req: Request, name: string): string | null {
  const raw = req.headers.get("cookie");
  if (!raw) return null;
  for (const part of raw.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

export function isAdmin(req: Request): boolean {
  return verifySessionToken(readCookie(req, ADMIN_COOKIE));
}

/* Freno simple a fuerza bruta del PIN (por instancia) */
const attempts = new Map<string, { n: number; until: number }>();
export function loginBlocked(key: string): boolean {
  const a = attempts.get(key);
  return Boolean(a && a.n >= 8 && a.until > Date.now());
}
export function registerFailedLogin(key: string) {
  const a = attempts.get(key);
  if (!a || a.until < Date.now()) attempts.set(key, { n: 1, until: Date.now() + 10 * 60_000 });
  else a.n++;
}
export function clearLogin(key: string) {
  attempts.delete(key);
}
