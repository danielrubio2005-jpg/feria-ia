import { store } from "@/lib/store";
import { fail, isSessionId, json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

/** Presencia de respaldo (modo demo). Con Supabase se usa Realtime Presence. */
export async function POST(req: Request) {
  const b = await readJson<{ clientId?: string; role?: string }>(req);
  if (!b || !isSessionId(b.clientId)) return fail("Datos no válidos.");
  await store.heartbeat(b.clientId, b.role === "student" ? "student" : "other");
  return json({ ok: true });
}

export async function GET() {
  return json({ ok: true, count: await store.countPresence() });
}
