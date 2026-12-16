import { store } from "@/lib/store";
import { isAdmin } from "@/lib/auth";
import { toCsv } from "@/lib/csv";
import { QUIZ } from "@/content/quiz";
import { fail } from "@/lib/http";

export const dynamic = "force-dynamic";

const fmt = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("es-ES", { timeZone: "Europe/Madrid" }) : "";

export async function GET(req: Request) {
  if (!isAdmin(req)) return fail("No autorizado", 401);
  const type = new URL(req.url).searchParams.get("type") ?? "leads";
  let csv = "";
  try {
    if (type === "inscritos") {
      const rows = await store.listRegistrations();
      csv = toCsv(
        rows.map((r) => ({ ...r, createdAt: fmt(r.createdAt) })),
        [
          { key: "createdAt", label: "Fecha" },
          { key: "fullName", label: "Nombre y apellidos" },
          { key: "degree", label: "Grado" },
          { key: "course", label: "Curso" },
          { key: "email", label: "Correo" },
          { key: "bringsLaptop", label: "Trae portátil" },
        ],
      );
    } else if (type === "encuesta") {
      const rows = await store.listSurveys();
      csv = toCsv(
        rows.map((r) => ({ ...r, createdAt: fmt(r.createdAt) })),
        [
          { key: "createdAt", label: "Fecha" },
          { key: "usedAi", label: "Ha usado IA" },
          { key: "models", label: "Modelos" },
          { key: "interest", label: "Interés (1-5)" },
          { key: "danger", label: "Peligro (1-5)" },
          { key: "usefulCompanies", label: "Útil empresas (1-5)" },
          { key: "usefulStudents", label: "Útil estudiantes (1-5)" },
        ],
      );
    } else if (type === "test") {
      const rows = await store.listQuiz();
      csv = toCsv(
        rows.map((r) => ({
          createdAt: fmt(r.createdAt),
          score: r.score,
          total: r.total,
          ...Object.fromEntries(QUIZ.map((q, i) => [`p${i + 1}`, r.answers[q.id] === q.correct ? "Acierto" : "Fallo"])),
        })),
        [
          { key: "createdAt", label: "Fecha" },
          { key: "score", label: "Aciertos" },
          { key: "total", label: "Total" },
          ...QUIZ.map((_, i) => ({ key: `p${i + 1}`, label: `P${i + 1}` })),
        ],
      );
    } else if (type === "valoracion") {
      const rows = await store.listFeedback();
      csv = toCsv(
        rows.map((r) => ({ ...r, createdAt: fmt(r.createdAt) })),
        [
          { key: "createdAt", label: "Fecha" },
          { key: "rating", label: "Estrellas (1-5)" },
          { key: "useful", label: "Curioso y útil (1-5)" },
          { key: "nps", label: "Recomendaría (0-10)" },
          { key: "comment", label: "Comentario" },
        ],
      );
    } else {
      const rows = await store.listLeads();
      csv = toCsv(
        rows.map((r) => ({ ...r, createdAt: fmt(r.createdAt), sentAt: fmt(r.sentAt) })),
        [
          { key: "createdAt", label: "Fecha" },
          { key: "email", label: "Correo" },
          { key: "status", label: "Estado" },
          { key: "sentAt", label: "Enviado" },
          { key: "attempts", label: "Intentos" },
          { key: "error", label: "Error" },
        ],
      );
    }
  } catch (e) {
    console.error("export", e);
    return fail("No se ha podido exportar.", 500);
  }
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="aprueba-con-ia-${type}-${date}.csv"`,
      "cache-control": "no-store",
    },
  });
}
