import { eventConfig } from "@config/event";
import { store } from "@/lib/store";
import { isAdmin } from "@/lib/auth";
import { env, hasSupabase, mailConfigured, serverAiKey, serverAiModel } from "@/lib/env";
import { summarizeFeedback, summarizeQuiz, summarizeSurveys } from "@/lib/summary";
import { fail, json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!isAdmin(req)) return fail("No autorizado", 401);
  try {
    const [regs, surveys, quiz, feedback, leads, live] = await Promise.all([
      store.listRegistrations(),
      store.listSurveys(),
      store.listQuiz(),
      store.listFeedback(),
      store.listLeads(),
      store.getLive(),
    ]);
    const dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);
    const chatToday = await store.countChat({ since: dayStart }).catch(() => null);
    return json({
      ok: true,
      health: {
        storage: store.mode,
        supabase: hasSupabase,
        mail: mailConfigured() ? env.mailProvider : null,
        ai: env.aiMode === "server" ? (serverAiKey() ? env.aiProvider : "sin clave") : env.aiMode,
        aiModel: serverAiModel(),
        chatToday,
        aiDaily: env.aiDaily,
      },
      live,
      registrations: { capacity: eventConfig.capacity, list: regs },
      survey: summarizeSurveys(surveys),
      quiz: summarizeQuiz(quiz),
      feedback: summarizeFeedback(feedback),
      leads: {
        list: leads,
        sent: leads.filter((l) => l.status === "enviado").length,
        errors: leads.filter((l) => l.status === "error").length,
      },
    });
  } catch (e) {
    console.error("stats", e);
    return fail("No se han podido cargar las estadísticas. ¿Has ejecutado el SQL en Supabase?", 500);
  }
}
