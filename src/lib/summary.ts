import { SURVEY_MODELS } from "@/content/survey";
import { QUIZ } from "@/content/quiz";
import type { Feedback, QuizResult, SurveyResponse, SurveySummary } from "./types";

const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : 0);
const dist = (xs: number[]) => [1, 2, 3, 4, 5].map((v) => xs.filter((x) => x === v).length);

export function summarizeSurveys(rows: SurveyResponse[]): SurveySummary {
  const used = rows.filter((r) => r.usedAi);
  return {
    total: rows.length,
    usedAiPct: rows.length ? Math.round((used.length / rows.length) * 100) : 0,
    models: SURVEY_MODELS.map((name) => ({ name, count: used.filter((r) => r.models.includes(name)).length })).sort(
      (a, b) => b.count - a.count,
    ),
    interest: dist(rows.map((r) => r.interest)),
    danger: dist(rows.map((r) => r.danger)),
    avgInterest: avg(rows.map((r) => r.interest)),
    avgDanger: avg(rows.map((r) => r.danger)),
    avgUsefulCompanies: avg(rows.map((r) => r.usefulCompanies)),
    avgUsefulStudents: avg(rows.map((r) => r.usefulStudents)),
  };
}

export function summarizeQuiz(rows: QuizResult[]) {
  const total = QUIZ.length;
  return {
    count: rows.length,
    avgScore: avg(rows.map((r) => r.score)),
    avgPct: rows.length ? Math.round((rows.reduce((a, r) => a + r.score / (r.total || total), 0) / rows.length) * 100) : 0,
    total,
    perQuestion: QUIZ.map((q, i) => ({
      id: q.id,
      label: `P${i + 1}`,
      question: q.question,
      pct: rows.length ? Math.round((rows.filter((r) => r.answers[q.id] === q.correct).length / rows.length) * 100) : 0,
    })),
    distribution: Array.from({ length: total + 1 }, (_, s) => ({ score: s, count: rows.filter((r) => r.score === s).length })),
  };
}

export function summarizeFeedback(rows: Feedback[]) {
  const promoters = rows.filter((r) => r.nps >= 9).length;
  const detractors = rows.filter((r) => r.nps <= 6).length;
  return {
    count: rows.length,
    avgRating: avg(rows.map((r) => r.rating)),
    avgUseful: avg(rows.map((r) => r.useful)),
    recommendPct: rows.length ? Math.round((rows.filter((r) => r.nps >= 7).length / rows.length) * 100) : 0,
    nps: rows.length ? Math.round(((promoters - detractors) / rows.length) * 100) : 0,
    ratingDist: dist(rows.map((r) => r.rating)),
    comments: rows
      .filter((r) => r.comment)
      .map((r) => ({ at: r.createdAt, rating: r.rating, text: r.comment as string })),
  };
}
