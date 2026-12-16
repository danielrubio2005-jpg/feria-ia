import { store } from "@/lib/store";
import { isAdmin } from "@/lib/auth";
import { SLIDES } from "@/content/slides-meta";
import { fail, json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const live = await store.getLive();
    return json({ ok: true, live, mode: store.mode });
  } catch (e) {
    console.error("live GET", e);
    return fail("No disponible", 500);
  }
}

/** Solo el panel de administración puede mover la presentación */
export async function POST(req: Request) {
  if (!isAdmin(req)) return fail("No autorizado", 401);
  const b = await readJson<{ slideId?: string; locked?: boolean; showQr?: boolean }>(req);
  if (!b) return fail("Datos no válidos.");
  const patch: { slideId?: string; locked?: boolean; showQr?: boolean } = {};
  if (b.slideId !== undefined) {
    if (!SLIDES.some((s) => s.id === b.slideId)) return fail("Diapositiva desconocida.");
    patch.slideId = b.slideId;
  }
  if (typeof b.locked === "boolean") patch.locked = b.locked;
  if (typeof b.showQr === "boolean") patch.showQr = b.showQr;
  try {
    const live = await store.setLive(patch);
    return json({ ok: true, live });
  } catch (e) {
    console.error("live POST", e);
    return fail("No se ha podido actualizar.", 500);
  }
}
