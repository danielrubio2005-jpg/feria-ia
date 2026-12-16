export const SURVEY_MODELS = ["ChatGPT", "Claude", "Gemini", "Copilot", "Grok", "Perplexity", "Otros"] as const;

export const SCALE_LABELS = {
  interest: ["Nada", "Poco", "Algo", "Bastante", "Muchísimo"],
  danger: ["Ningún peligro", "Poco", "Depende", "Bastante", "Mucho peligro"],
  useful: ["Nada", "Poco", "Algo", "Bastante", "Muchísimo"],
} as const;

export const DEGREES = ["Economía", "ADE", "Finanzas", "Marketing", "Contabilidad", "Doble Grado", "Otro"] as const;
export const COURSES = ["1º", "2º", "3º", "4º", "5º / 6º", "Máster", "Otro"] as const;
