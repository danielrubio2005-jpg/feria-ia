import { store } from "@/lib/store";
import { cleanText, fail, intIn, isSessionId, json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const b = await readJson<{ sessionId?: string; rating?: number; useful?: number; nps?: number; comment?: string }>(req);
  if (!b || !isSessionId(b.sessionId)) return fail("Sesión no válida.");
  const rating = intIn(b.rating, 1, 5);
  const useful = intIn(b.useful, 1, 5);
  const nps = intIn(b.nps, 0, 10);
  if (!rating || !useful || nps === null) return fail("Responde las tres preguntas.");
  const comment = cleanText(b.comment, 600) || null;
  try {
    await store.upsertFeedback({ sessionId: b.sessionId, rating, useful, nps, comment });
    return json({ ok: true });
  } catch (e) {
    console.error("feedback", e);
    return fail("No se ha podido guardar tu valoración.", 500);
  }
}
