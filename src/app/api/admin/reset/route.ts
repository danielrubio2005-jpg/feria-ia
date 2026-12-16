import { store } from "@/lib/store";
import { isAdmin } from "@/lib/auth";
import { fail, json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

/** Borra los datos de prueba. Pide escribir BORRAR para evitar accidentes. */
export async function POST(req: Request) {
  if (!isAdmin(req)) return fail("No autorizado", 401);
  const b = await readJson<{ confirm?: string; includeRegistrations?: boolean }>(req);
  if (b?.confirm !== "BORRAR") return fail("Escribe BORRAR para confirmar.");
  try {
    await store.resetData({ includeRegistrations: b.includeRegistrations === true });
    return json({ ok: true });
  } catch (e) {
    console.error("reset", e);
    return fail(e instanceof Error ? e.message : "No se ha podido borrar.", 500);
  }
}
