import { store } from "@/lib/store";
import { QUIZ, scoreQuiz } from "@/content/quiz";
import { fail, isSessionId, json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const b = await readJson<{ sessionId?: string; answers?: Record<string, string> }>(req);
  if (!b || !isSessionId(b.sessionId) || !b.answers || typeof b.answers !== "object") return fail("Datos no válidos.");
  const answers: Record<string, string> = {};
  for (const q of QUIZ) {
    const a = b.answers[q.id];
    if (typeof a === "string" && q.options.some((o) => o.id === a)) answers[q.id] = a;
  }
  const score = scoreQuiz(answers);
  try {
    await store.upsertQuiz({ sessionId: b.sessionId, score, total: QUIZ.length, answers });
    return json({ ok: true, score, total: QUIZ.length });
  } catch (e) {
    console.error("quiz", e);
    return fail("No se ha podido guardar tu resultado.", 500);
  }
}
