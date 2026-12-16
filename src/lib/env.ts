import "server-only";

function str(name: string, fallback = ""): string {
  const v = process.env[name];
  return v && v.trim() ? v.trim() : fallback;
}

function num(name: string, fallback: number): number {
  const v = Number(process.env[name]);
  return Number.isFinite(v) && v > 0 ? v : fallback;
}

function bool(name: string, fallback: boolean): boolean {
  const v = process.env[name];
  if (!v) return fallback;
  return ["1", "true", "yes", "si", "sí"].includes(v.trim().toLowerCase());
}

export const env = {
  supabaseUrl: str("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseSecret: str("SUPABASE_SECRET_KEY", str("SUPABASE_SERVICE_ROLE_KEY")),

  adminPin: str("ADMIN_PIN"),
  adminSecret: str("ADMIN_SECRET"),

  mailProvider: str("MAIL_PROVIDER", "gmail").toLowerCase() as "gmail" | "resend",
  gmailUser: str("GMAIL_USER"),
  gmailAppPassword: str("GMAIL_APP_PASSWORD").replace(/\s+/g, ""),
  mailFromName: str("MAIL_FROM_NAME", "Aprueba con IA"),
  resendApiKey: str("RESEND_API_KEY"),
  resendFrom: str("RESEND_FROM"),

  aiMode: str("AI_MODE", "server").toLowerCase() as "server" | "byok" | "off",
  aiProvider: str("AI_PROVIDER", "anthropic").toLowerCase() as "anthropic" | "gemini",
  anthropicApiKey: str("ANTHROPIC_API_KEY"),
  anthropicModel: str("ANTHROPIC_MODEL", "claude-haiku-5-5"),
  anthropicEffort: str("ANTHROPIC_EFFORT", "low").toLowerCase(),
  geminiApiKey: str("GEMINI_API_KEY"),
  geminiModel: str("GEMINI_MODEL", "gemini-flash-latest"),
  geminiThinkingLevel: str("GEMINI_THINKING_LEVEL", "LOW").toUpperCase(),
  allowByokFallback: bool("AI_ALLOW_BYOK_FALLBACK", true),

  aiMaxChars: num("AI_MAX_CHARS", 1500),
  aiSessionPerHour: num("AI_SESSION_LIMIT_PER_HOUR", 25),
  aiIpPerHour: num("AI_IP_LIMIT_PER_HOUR", 250),
  aiDaily: num("AI_DAILY_LIMIT", 1500),
  aiMonthly: num("AI_MONTHLY_LIMIT", 5000),
};

export const hasSupabase = Boolean(env.supabaseUrl && env.supabaseSecret);

export function mailConfigured(): boolean {
  if (env.mailProvider === "resend") return Boolean(env.resendApiKey && env.resendFrom);
  return Boolean(env.gmailUser && env.gmailAppPassword);
}

/** Clave del servidor para el proveedor elegido */
export function serverAiKey(): string {
  return env.aiProvider === "gemini" ? env.geminiApiKey : env.anthropicApiKey;
}

export function serverAiModel(): string {
  return env.aiProvider === "gemini" ? env.geminiModel : env.anthropicModel;
}
