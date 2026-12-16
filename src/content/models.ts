/**
 * Datos del Apartado 1. Revisados el 16/12/2026 con las páginas oficiales
 * de OpenAI, Anthropic, Google, Microsoft y xAI. Los nombres cambian cada
 * pocos meses: actualiza aquí y se actualiza toda la presentación.
 */

export const DATA_REVIEWED = "diciembre de 2026";

export type ModelFamily = {
  id: "chatgpt" | "claude" | "gemini" | "copilot" | "grok";
  name: string;
  maker: string;
  color: string;
  tagline: string;
  submodels: { name: string; role: string }[];
  reasoning: string;
  strengths: string[];
  freePlan: string;
  context: string;
};

export const FAMILIES: ModelFamily[] = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    maker: "OpenAI",
    color: "#338ced",
    tagline: "El generalista más usado: escribe, analiza datos y busca en la web.",
    submodels: [
      { name: "GPT-6 Luna", role: "El modelo eficiente. Es el que usan los planes Free y Go." },
      { name: "GPT-6 Sol", role: "El principal de los planes de pago (Plus y superiores)." },
      { name: "GPT-6 Pro (Astra)", role: "El más potente, solo en el plan Pro." },
      { name: "GPT-6.2", role: "Versión más nueva que ya ven algunas cuentas de pago." },
    ],
    reasoning: "Selector de nivel de pensamiento: Instant, Medio, Alto, Extra alto y Pro (según plan).",
    strengths: ["Análisis de datos y Excel con código", "Búsqueda web integrada", "Muy completo para casi todo"],
    freePlan: "Sí. GPT-6 Luna con chats de texto prácticamente ilimitados.",
    context: "Hasta ~1 M de tokens en la API (en la app, menos según plan).",
  },
  {
    id: "claude",
    name: "Claude",
    maker: "Anthropic",
    color: "#e76624",
    tagline: "El que mejor redacta y el más fiable siguiendo instrucciones largas.",
    submodels: [
      { name: "Claude Haiku 5.5", role: "El más rápido, para tareas simples y repetitivas." },
      { name: "Claude Sonnet 5.5", role: "El equilibrio entre velocidad e inteligencia." },
      { name: "Claude Opus 5.5", role: "Para trabajo complejo y largo: informes, análisis, código." },
      { name: "Claude Fable 5.2", role: "Gama Mythos: el máximo razonamiento de Anthropic." },
    ],
    reasoning: "Pensamiento adaptativo con nivel de esfuerzo (bajo, medio, alto).",
    strengths: ["Redacción natural en español", "Documentos y PDFs largos", "Excel y código"],
    freePlan: "Sí, con límites de uso diarios.",
    context: "1 M de tokens en todos los modelos actuales (API).",
  },
  {
    id: "gemini",
    name: "Gemini",
    maker: "Google",
    color: "#00a888",
    tagline: "Integrado con Google: Búsqueda, Drive, Docs, Sheets y NotebookLM.",
    submodels: [
      { name: "Gemini 3.8 Flash", role: "Rápido y muy capaz. El modelo del día a día." },
      { name: "Gemini 3.5 Flash-Lite", role: "El más ligero y barato." },
      { name: "Gemini 3.1 Pro", role: "Razonamiento avanzado para mates y problemas difíciles." },
      { name: "Deep Think", role: "Modo de razonamiento extremo (plan Ultra)." },
    ],
    reasoning: "Niveles de razonamiento bajo, medio y alto; en la app eliges modelo rápido o Pro.",
    strengths: ["Apuntes y PDFs muy largos", "Datos actualizados con Google", "NotebookLM para estudiar tus fuentes"],
    freePlan: "Sí. Flash gratis; Pro con más límite en planes de pago.",
    context: "1 M de tokens.",
  },
  {
    id: "copilot",
    name: "Copilot",
    maker: "Microsoft",
    color: "#d28e05",
    tagline: "Usa modelos de OpenAI y vive dentro de Windows, Edge y Office.",
    submodels: [
      { name: "Respuesta rápida", role: "Contesta al instante a preguntas sencillas." },
      { name: "Smart", role: "Decide solo si pensar rápido o a fondo." },
      { name: "Think Deeper", role: "Razona más tiempo para problemas complejos." },
      { name: "Estudiar y aprender", role: "Te guía hacia la respuesta en lugar de dártela." },
    ],
    reasoning: "Modos de conversación: rápido, Smart y Think Deeper.",
    strengths: ["Word, Excel y PowerPoint (con Microsoft 365)", "Modo estudio guiado", "Gratis en Windows y Edge"],
    freePlan: "Sí en la app de Copilot. Dentro de Office necesita suscripción o licencia.",
    context: "Depende del modelo de OpenAI que use por detrás.",
  },
  {
    id: "grok",
    name: "Grok",
    maker: "xAI",
    color: "#e24d8b",
    tagline: "Conectado a X: el más pegado a la actualidad del minuto.",
    submodels: [
      { name: "Grok 4.5", role: "Modelo de las apps (web, iOS, Android y X)." },
      { name: "Grok 4.6", role: "Mejorado para tareas largas y trabajo visual." },
      { name: "Grok 4.7", role: "El más reciente (octubre 2026), con 500 K de contexto en la API." },
    ],
    reasoning: "Modo rápido o modo razonamiento, según la pregunta.",
    strengths: ["Actualidad y tendencias en tiempo real", "Tono directo", "Buen razonamiento"],
    freePlan: "Sí, con límites.",
    context: "Hasta 500 K tokens (Grok 4.7, API).",
  },
];

/* ---------------- Niveles de esfuerzo ---------------- */

export const EFFORT_LEVELS = [
  {
    id: "bajo",
    label: "Bajo",
    time: "2–5 s",
    gauge: 0.18,
    what: "Responde casi al instante, sin pararse a pensar.",
    when: ["Redactar o reescribir un texto", "Definiciones y dudas sueltas", "Resumir un tema que ya entiendes"],
    cost: "Gasta muy poca cuota del plan gratuito.",
  },
  {
    id: "medio",
    label: "Medio",
    time: "10–30 s",
    gauge: 0.55,
    what: "Planifica antes de contestar y revisa lo que dice.",
    when: ["Explicar un modelo (IS-LM, oferta-demanda)", "Comparar teorías", "Plantear un ejercicio antes de resolverlo"],
    cost: "Gasto moderado. Buen equilibrio para estudiar.",
  },
  {
    id: "alto",
    label: "Alto",
    time: "30 s – varios min",
    gauge: 0.95,
    what: "Explora varias vías, comprueba cálculos y se corrige.",
    when: ["Optimización con restricciones", "Contrastes y regresión con varios pasos", "VAN, TIR y problemas financieros largos"],
    cost: "Consume antes tu límite. Úsalo cuando el resultado importa.",
  },
] as const;

export const EFFORT_NAMES: { tool: string; levels: [string, string, string] }[] = [
  { tool: "ChatGPT", levels: ["Instant", "Medio", "Alto / Extra alto"] },
  { tool: "Claude", levels: ["Esfuerzo bajo", "Esfuerzo medio", "Esfuerzo alto"] },
  { tool: "Gemini", levels: ["Flash", "Flash razonando", "Pro / Deep Think"] },
  { tool: "Copilot", levels: ["Respuesta rápida", "Smart", "Think Deeper"] },
  { tool: "Grok", levels: ["Rápido", "Automático", "Razonamiento"] },
];

/* ---------------- Tokens ---------------- */

export const CHARS_PER_TOKEN_ES = 3.6; // aproximación para texto en español
export const TOKENS_PER_PAGE = 800; // página de apuntes típica (~2.900 caracteres)

export const CONTEXT_WINDOWS = [
  { name: "ChatGPT (GPT-6, API)", tokens: 1_050_000, color: "#338ced" },
  { name: "Claude (API)", tokens: 1_000_000, color: "#e76624" },
  { name: "Gemini", tokens: 1_000_000, color: "#00a888" },
  { name: "Grok 4.7 (API)", tokens: 500_000, color: "#e24d8b" },
];

/* ---------------- Matriz de decisión ---------------- */

export type TaskId = "redactar" | "pdfs" | "mates" | "actualidad" | "excel" | "examen";

export const TASKS: {
  id: TaskId;
  label: string;
  example: string;
  pick: string;
  pickWhy: string;
  alt: string;
  mode: string;
  tip: string;
}[] = [
  {
    id: "redactar",
    label: "Redactar",
    example: "Trabajos, ensayos, correos al profesor",
    pick: "Claude (Sonnet 5.5)",
    pickWhy: "Redacta con naturalidad en español y respeta el formato que le pides.",
    alt: "ChatGPT",
    mode: "Rápido para el borrador, medio para la estructura.",
    tip: "Pásale un ejemplo de texto tuyo para que imite tu estilo.",
  },
  {
    id: "pdfs",
    label: "Analizar PDFs y apuntes",
    example: "Temas de 80 páginas, manuales, sentencias",
    pick: "Gemini o NotebookLM",
    pickWhy: "1 M de tokens de contexto y NotebookLM responde citando tus propias fuentes.",
    alt: "Claude",
    mode: "Medio.",
    tip: "Sube solo el tema que toca y dile qué buscar.",
  },
  {
    id: "mates",
    label: "Problemas matemáticos",
    example: "Lagrange, estadística, VAN y TIR",
    pick: "ChatGPT con razonamiento Alto",
    pickWhy: "Razona por pasos y puede comprobar el resultado ejecutando código.",
    alt: "Gemini 3.1 Pro o Claude Opus 5.5",
    mode: "Alto.",
    tip: "Pídele que verifique el resultado por un segundo método.",
  },
  {
    id: "actualidad",
    label: "Datos actualizados",
    example: "IPC del último mes, Euríbor, noticias",
    pick: "Perplexity o Gemini con búsqueda",
    pickWhy: "Buscan en la web y enlazan la fuente de cada dato.",
    alt: "Grok (actualidad en X) o ChatGPT con búsqueda",
    mode: "Rápido, y abre siempre la fuente.",
    tip: "Para datos oficiales, termina en el INE, el BCE o Eurostat.",
  },
  {
    id: "excel",
    label: "Excel y programar",
    example: "Fórmulas, tablas dinámicas, R o Python",
    pick: "ChatGPT (análisis de datos)",
    pickWhy: "Ejecuta código sobre tu archivo y te devuelve tablas y gráficos.",
    alt: "Claude, o Copilot dentro de Excel si tienes Microsoft 365",
    mode: "Medio.",
    tip: "Describe columnas y una fila de ejemplo antes de pedir la fórmula.",
  },
  {
    id: "examen",
    label: "Preparar el examen",
    example: "Tests, flashcards, simulacros",
    pick: "NotebookLM con tus apuntes",
    pickWhy: "Genera preguntas, guías y resúmenes solo a partir de tus fuentes.",
    alt: "Copilot (Estudiar y aprender) o cualquier IA con nuestros prompts",
    mode: "Medio.",
    tip: "Pide preguntas con respuestas trampa y la explicación de cada error.",
  },
];

/* ---------------- Ranking por carrera / profesión ---------------- */

type TaskScores = Record<Exclude<TaskId, "examen">, number>;

/** Valoración orientativa del stand (1-5) por tarea. No es un benchmark oficial. */
export const MODEL_SCORES: { id: ModelFamily["id"]; name: string; color: string; scores: TaskScores }[] = [
  { id: "chatgpt", name: "ChatGPT", color: "#338ced", scores: { redactar: 4.5, pdfs: 4, mates: 5, actualidad: 4, excel: 5 } },
  { id: "claude", name: "Claude", color: "#e76624", scores: { redactar: 5, pdfs: 4.5, mates: 4.5, actualidad: 3.5, excel: 4.5 } },
  { id: "gemini", name: "Gemini", color: "#00a888", scores: { redactar: 4, pdfs: 5, mates: 4.5, actualidad: 5, excel: 4 } },
  { id: "copilot", name: "Copilot", color: "#d28e05", scores: { redactar: 4, pdfs: 3, mates: 3.5, actualidad: 4, excel: 4.5 } },
  { id: "grok", name: "Grok", color: "#e24d8b", scores: { redactar: 3.5, pdfs: 3, mates: 4, actualidad: 5, excel: 3 } },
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
