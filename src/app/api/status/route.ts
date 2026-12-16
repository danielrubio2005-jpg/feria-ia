import { store } from "@/lib/store";
import { json } from "@/lib/http";

export const dynamic = "force-dynamic";

/** Comprobación rápida para el día de la feria: /api/status */
export async function GET() {
  let db = "ok";
  try {
    await store.getLive();
  } catch (e) {
    db = e instanceof Error ? e.message : "error";
  }
  return json({ ok: db === "ok", storage: store.mode, db, time: new Date().toISOString() });
}
