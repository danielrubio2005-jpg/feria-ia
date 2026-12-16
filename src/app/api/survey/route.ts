import { store } from "@/lib/store";
import { SURVEY_MODELS } from "@/content/survey";
import { summarizeSurveys } from "@/lib/summary";
import { fail, intIn, isSessionId, json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

/** Resumen agregado para la diapositiva "La sala en datos" */
export async function GET() {
  try {
    return json({ ok: true, summary: summarizeSurveys(await store.listSurveys()) });
  } catch (e) {
    console.error("survey GET", e);
    return fail("No disponible", 500);
  }
}

type Body = {
  sessionId?: string;
  usedAi?: boolean;
  models?: string[];
  interest?: number;
  danger?: number;
  usefulCompanies?: number;
  usefulStudents?: number;
};

export async function POST(req: Request) {
  const b = await readJson<Body>(req);
  if (!b || !isSessionId(b.sessionId)) return fail("Sesión no válida.");
  if (typeof b.usedAi !== "boolean") return fail("Responde si has usado la IA.");
  const models = b.usedAi
    ? (Array.isArray(b.models) ? b.models : []).filter((m) => (SURVEY_MODELS as readonly string[]).includes(m))
    : [];
  if (b.usedAi && models.length === 0) return fail("Marca al menos un modelo.");
  const interest = intIn(b.interest, 1, 5);
  const danger = intIn(b.danger, 1, 5);
  const usefulCompanies = intIn(b.usefulCompanies, 1, 5);
  const usefulStudents = intIn(b.usefulStudents, 1, 5);
  if (!interest || !danger || !usefulCompanies || !usefulStudents) return fail("Responde todas las preguntas.");
  try {
    await store.upsertSurvey({ sessionId: b.sessionId, usedAi: b.usedAi, models, interest, danger, usefulCompanies, usefulStudents });
    return json({ ok: true });
  } catch (e) {
    console.error("survey POST", e);
    return fail("No se ha podido guardar. Vuelve a pulsar el botón.", 500);
  }
}
