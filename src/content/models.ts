/**
 * Datos del Apartado 1. Revisados el 16/12/2026 con las páginas oficiales
 * de OpenAI, Anthropic, Google, Microsoft y xAI. Los nombres cambian cada
 * pocos meses: actualiza aquí y se actualiza toda la presentación.
 * Usa **negritas** para resaltar palabras clave.
 */
import { BRANDS, type BrandId } from "./brands";

export const DATA_REVIEWED = "diciembre de 2026";

export type Tier = "Rápido" | "Equilibrado" | "Potente" | "Máximo" | "Tutor";

export type ModelFamily = {
  id: Exclude<BrandId, "perplexity">;
  name: string;
  maker: string;
  color: string;
  superpower: string;
  submodels: { name: string; tier: Tier; role: string }[];
  free: string;
  context: string;
  reasoning: string;
  example: { user: string; answer: string };
};

export const FAMILIES: ModelFamily[] = [
  {
    id: "chatgpt",
    ...BRANDS.chatgpt,
    superpower: "Analiza tus **Excel y datos** ejecutando código",
    submodels: [
      { name: "GPT-6 Luna", tier: "Rápido", role: "El del plan **gratis**" },
      { name: "GPT-6 Sol", tier: "Equilibrado", role: "El principal de **pago**" },
      { name: "GPT-6.2", tier: "Potente", role: "Lo más nuevo, en algunas cuentas" },
      { name: "GPT-6 Pro", tier: "Máximo", role: "El más potente (plan Pro)" },
    ],
    free: "Gratis con GPT-6 Luna",
    context: "Hasta ~1 M tokens",
    reasoning: "Instant → Medio → Alto → Extra alto",
    example: {
      user: "VAN: inversión 10.000 €, flujos de 4.000 € durante 3 años, al 5 %",
      answer: "VAN = −10.000 + 4.000/1,05 + 4.000/1,05² + 4.000/1,05³ = **892,99 €** → el proyecto **es rentable** ✅",
    },
  },
  {
    id: "claude",
    ...BRANDS.claude,
    superpower: "**Redacta** con naturalidad y sigue instrucciones largas",
    submodels: [
      { name: "Haiku 5.5", tier: "Rápido", role: "Responde **al instante**" },
      { name: "Sonnet 5.5", tier: "Equilibrado", role: "Rapidez + **inteligencia**" },
      { name: "Opus 5.5", tier: "Potente", role: "Trabajos **largos y complejos**" },
      { name: "Fable 5.2", tier: "Máximo", role: "Su razonamiento **de élite**" },
    ],
    free: "Gratis con límite diario",
    context: "1 M tokens",
    reasoning: "Esfuerzo bajo, medio o alto",
    example: {
      user: "Mejora mi correo al profesor pidiendo revisión del examen",
      answer: "«Buenos días, profesor: solicito **revisión** del examen de Macroeconomía del día 12. ¿Podría indicarme **fecha y hora**? Un saludo.»",
    },
  },
  {
    id: "gemini",
    ...BRANDS.gemini,
    superpower: "Lee **PDFs enormes** y busca con Google",
    submodels: [
      { name: "3.5 Flash-Lite", tier: "Rápido", role: "Ligero y **barato**" },
      { name: "3.8 Flash", tier: "Equilibrado", role: "El del **día a día**" },
      { name: "3.1 Pro", tier: "Potente", role: "Para **mates** y problemas difíciles" },
      { name: "Deep Think", tier: "Máximo", role: "Razona muchísimo (plan Ultra)" },
    ],
    free: "Gratis con Flash",
    context: "1 M tokens",
    reasoning: "Rápido o razonando; Pro para lo difícil",
    example: {
      user: "Resume el tema 4 (80 páginas) en 3 ideas para el examen",
      answer: "1. La **política monetaria** actúa vía tipos _(p. 12)_ · 2. El **multiplicador** amplifica el gasto _(p. 31)_ · 3. Ojo con el **efecto expulsión** _(p. 58)_",
    },
  },
  {
    id: "copilot",
    ...BRANDS.copilot,
    superpower: "Vive dentro de **Word, Excel y PowerPoint**",
    submodels: [
      { name: "Respuesta rápida", tier: "Rápido", role: "Contesta **al instante**" },
      { name: "Smart", tier: "Equilibrado", role: "Decide **solo** cuánto pensar" },
      { name: "Think Deeper", tier: "Potente", role: "Piensa **más tiempo**" },
      { name: "Estudiar y aprender", tier: "Tutor", role: "Te **guía** sin darte la solución" },
    ],
    free: "Gratis en la app (en Office, con licencia)",
    context: "Según el modelo de OpenAI que use",
    reasoning: "Rápido, Smart o Think Deeper",
    example: {
      user: "Fórmula de Excel para la cuota de un préstamo de 15.000 € a 5 años al 4 %",
      answer: "`=PAGO(4%/12; 60; -15000)` → cuota mensual de **276,25 €**",
    },
  },
  {
    id: "grok",
    ...BRANDS.grok,
    superpower: "**Actualidad** al minuto gracias a X",
    submodels: [
      { name: "Grok 4.5", tier: "Equilibrado", role: "El de la **app**" },
      { name: "Grok 4.6", tier: "Potente", role: "Para **tareas largas**" },
      { name: "Grok 4.7", tier: "Máximo", role: "El **más nuevo** (oct. 2026)" },
    ],
    free: "Gratis con límites",
    context: "Hasta 500 K tokens",
    reasoning: "Modo rápido o razonamiento",
    example: {
      user: "¿Qué se está diciendo hoy sobre el Euríbor?",
      answer: "Te resumo lo que se publica hoy y te enlazo **3 fuentes**. ⚠️ El dato oficial, compruébalo en el **Banco de España**.",
    },
  },
];

export const TIER_STYLE: Record<Tier, string> = {
  Rápido: "border-cyan/50 text-cyan",
  Equilibrado: "border-mist/40 text-mist",
  Potente: "border-gold/60 text-gold",
  Máximo: "border-gold bg-gold text-navy-950",
  Tutor: "border-ok/60 text-ok",
};

/* ---------------- Niveles de esfuerzo ---------------- */

export const EFFORT_QUESTION = "Una empresa gana B = 40q − q². ¿Qué cantidad q maximiza el beneficio?";

export const EFFORT_LEVELS = [
  {
    id: "bajo",
    label: "Bajo",
    gauge: 0.12,
    time: "2 s",
    depth: 1,
    quota: 1,
    analogy: "Como **responder de memoria**",
    useFor: "Redactar, definiciones, dudas sueltas",
    answer: ["**q = 20**"],
    note: "Rápido, pero sin explicación: no sabes si está bien.",
  },
  {
    id: "medio",
    label: "Medio",
    gauge: 0.5,
    time: "15 s",
    depth: 2,
    quota: 2,
    analogy: "Como **hacer el ejercicio en sucio**",
    useFor: "Explicar un modelo, plantear ejercicios",
    answer: ["Derivo: 40 − 2q = 0", "→ **q = 20**, beneficio **400 €**"],
    note: "Ya ves el método.",
  },
  {
    id: "alto",
    label: "Alto",
    gauge: 0.9,
    time: "1 min",
    depth: 3,
    quota: 3,
    analogy: "Como **repasarlo antes de entregar**",
    useFor: "Optimización, contrastes, VAN y TIR",
    answer: [
      "1. Derivo: 40 − 2q = 0 → **q = 20**",
      "2. Segunda derivada: −2 < 0 → **es un máximo** ✓",
      "3. B(20) = 800 − 400 = **400 €**",
      "4. Compruebo: B(19) = B(21) = 399 < 400 ✓",
    ],
    note: "Se revisa a sí mismo. Úsalo cuando la nota depende de ello.",
  },
] as const;

export const EFFORT_NAMES: { id: Exclude<BrandId, "perplexity">; levels: [string, string, string] }[] = [
  { id: "chatgpt", levels: ["Instant", "Medio", "Alto / Extra alto"] },
  { id: "claude", levels: ["Esfuerzo bajo", "Esfuerzo medio", "Esfuerzo alto"] },
  { id: "gemini", levels: ["Flash", "Flash razonando", "Pro / Deep Think"] },
  { id: "copilot", levels: ["Respuesta rápida", "Smart", "Think Deeper"] },
  { id: "grok", levels: ["Rápido", "Automático", "Razonamiento"] },
];

/* ---------------- Tokens ---------------- */

export const CHARS_PER_TOKEN_ES = 3.6; // aproximación para texto en español
export const TOKENS_PER_PAGE = 800; // página de apuntes típica

export const TOKEN_EXAMPLE = ["La", " infl", "ación", " reduce", " el", " poder", " adquis", "itivo", "."];

export const CONTEXT_WINDOWS: { id: Exclude<BrandId, "perplexity" | "copilot">; label: string; tokens: number }[] = [
  { id: "chatgpt", label: "ChatGPT (API)", tokens: 1_050_000 },
  { id: "claude", label: "Claude (API)", tokens: 1_000_000 },
  { id: "gemini", label: "Gemini", tokens: 1_000_000 },
  { id: "grok", label: "Grok 4.7 (API)", tokens: 500_000 },
];

/* ---------------- Matriz de decisión ---------------- */

export type TaskId = "redactar" | "pdfs" | "mates" | "actualidad" | "excel" | "examen";

export const TASKS: {
  id: TaskId;
  label: string;
  example: string;
  brand: BrandId;
  pick: string;
  why: string;
  alt: BrandId;
  altLabel: string;
  effort: "Bajo" | "Medio" | "Alto";
  tip: string;
}[] = [
  {
    id: "redactar",
    label: "Redactar",
    example: "Trabajos y correos",
    brand: "claude",
    pick: "Claude",
    why: "Escribe **natural** y respeta tu formato",
    alt: "chatgpt",
    altLabel: "ChatGPT",
    effort: "Bajo",
    tip: "Pásale un texto tuyo para que **imite tu estilo**.",
  },
  {
    id: "pdfs",
    label: "PDFs largos",
    example: "Temas de 80 páginas",
    brand: "gemini",
    pick: "Gemini / NotebookLM",
    why: "Lee **muchísimo texto** y cita la página",
    alt: "claude",
    altLabel: "Claude",
    effort: "Medio",
    tip: "Sube **solo el tema** que toca y dile qué buscar.",
  },
  {
    id: "mates",
    label: "Mates",
    example: "Lagrange, VAN, estadística",
    brand: "chatgpt",
    pick: "ChatGPT (razonamiento Alto)",
    why: "Razona por pasos y **comprueba con código**",
    alt: "gemini",
    altLabel: "Gemini 3.1 Pro",
    effort: "Alto",
    tip: "Pídele que lo **verifique por otro método**.",
  },
  {
    id: "actualidad",
    label: "Datos de hoy",
    example: "IPC, Euríbor, noticias",
    brand: "perplexity",
    pick: "Perplexity o Gemini",
    why: "Buscan en la web y **enlazan la fuente**",
    alt: "grok",
    altLabel: "Grok",
    effort: "Bajo",
    tip: "El dato oficial, siempre en **INE, BCE o Eurostat**.",
  },
  {
    id: "excel",
    label: "Excel y código",
    example: "Fórmulas, R, Python",
    brand: "chatgpt",
    pick: "ChatGPT",
    why: "Ejecuta código sobre **tu archivo**",
    alt: "copilot",
    altLabel: "Copilot en Excel",
    effort: "Medio",
    tip: "Describe tus **columnas** antes de pedir la fórmula.",
  },
  {
    id: "examen",
    label: "Preparar examen",
    example: "Tests y flashcards",
    brand: "gemini",
    pick: "NotebookLM (Google)",
    why: "Crea preguntas **solo con tus apuntes**",
    alt: "copilot",
    altLabel: "Copilot (modo estudio)",
    effort: "Medio",
    tip: "Pide **respuestas trampa** y por qué engañan.",
  },
];

/* ---------------- Ranking por carrera / profesión ---------------- */

type TaskScores = Record<Exclude<TaskId, "examen">, number>;

/** Valoración orientativa del stand (1-5) por tarea. No es un benchmark oficial. */
export const MODEL_SCORES: { id: Exclude<BrandId, "perplexity">; name: string; color: string; scores: TaskScores }[] = [
  { id: "chatgpt", name: "ChatGPT", color: BRANDS.chatgpt.color, scores: { redactar: 4.5, pdfs: 4, mates: 5, actualidad: 4, excel: 5 } },
  { id: "claude", name: "Claude", color: BRANDS.claude.color, scores: { redactar: 5, pdfs: 4.5, mates: 4.5, actualidad: 3.5, excel: 4.5 } },
  { id: "gemini", name: "Gemini", color: BRANDS.gemini.color, scores: { redactar: 4, pdfs: 5, mates: 4.5, actualidad: 5, excel: 4 } },
  { id: "copilot", name: "Copilot", color: BRANDS.copilot.color, scores: { redactar: 4, pdfs: 3, mates: 3.5, actualidad: 4, excel: 4.5 } },
  { id: "grok", name: "Grok", color: BRANDS.grok.color, scores: { redactar: 3.5, pdfs: 3, mates: 4, actualidad: 5, excel: 3 } },
];

export const TASK_LABELS: Record<keyof TaskScores, string> = {
  redactar: "Redactar",
  pdfs: "PDFs y apuntes",
  mates: "Mates",
  actualidad: "Actualidad",
  excel: "Excel y datos",
};

/** Peso de cada tarea (0-5) en cada carrera o profesión */
export const PROFILES: { id: string; label: string; group: "Carrera" | "Profesión"; weights: TaskScores }[] = [
  { id: "economia", label: "Economía", group: "Carrera", weights: { redactar: 2, pdfs: 3, mates: 5, actualidad: 4, excel: 2 } },
  { id: "ade", label: "ADE", group: "Carrera", weights: { redactar: 3, pdfs: 3, mates: 3, actualidad: 2, excel: 4 } },
  { id: "finanzas", label: "Finanzas", group: "Carrera", weights: { redactar: 1, pdfs: 3, mates: 4, actualidad: 3, excel: 5 } },
  { id: "marketing", label: "Marketing", group: "Carrera", weights: { redactar: 5, pdfs: 2, mates: 1, actualidad: 4, excel: 2 } },
  { id: "contabilidad", label: "Contabilidad", group: "Carrera", weights: { redactar: 1, pdfs: 3, mates: 3, actualidad: 1, excel: 5 } },
  { id: "analista", label: "Analista financiero", group: "Profesión", weights: { redactar: 2, pdfs: 4, mates: 4, actualidad: 5, excel: 5 } },
  { id: "auditor", label: "Auditoría", group: "Profesión", weights: { redactar: 2, pdfs: 5, mates: 2, actualidad: 1, excel: 5 } },
  { id: "consultor", label: "Consultoría", group: "Profesión", weights: { redactar: 5, pdfs: 4, mates: 2, actualidad: 3, excel: 4 } },
  { id: "mkt-digital", label: "Marketing digital", group: "Profesión", weights: { redactar: 5, pdfs: 1, mates: 1, actualidad: 5, excel: 3 } },
];

export function rankFor(profileId: string) {
  const p = PROFILES.find((x) => x.id === profileId) ?? PROFILES[0]!;
  const totalW = Object.values(p.weights).reduce((a, b) => a + b, 0);
  return MODEL_SCORES.map((m) => {
    const score =
      (Object.keys(p.weights) as (keyof TaskScores)[]).reduce((acc, k) => acc + p.weights[k] * m.scores[k], 0) / totalW;
    return { ...m, score: Math.round(score * 20) }; // sobre 100
  }).sort((a, b) => b.score - a.score);
}
