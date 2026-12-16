import { env, serverAiKey, serverAiModel } from "@/lib/env";
import { store } from "@/lib/store";
import { checkAiLimits } from "@/lib/ratelimit";
import { SUBJECTS, aiErrorMessage, keyProvider, streamAI, type ChatMessage, type Provider, type Subject } from "@/lib/ai";
import { cleanText, fail, ipHash, isSessionId, json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

/** Configuración pública del asistente (sin secretos) */
export async function GET() {
  const serverReady = env.aiMode === "server" && Boolean(serverAiKey());
  return json({
    ok: true,
    mode: env.aiMode,
    serverReady,
    allowByok: env.aiMode === "byok" || (env.aiMode === "server" && (env.allowByokFallback || !serverReady)),
    maxChars: env.aiMaxChars,
    provider: env.aiProvider,
    model: serverAiModel(),
  });
}

type Body = {
  sessionId?: string;
  messages?: { role?: string; text?: string }[];
  mode?: string;
  subject?: string;
  userKey?: string;
};

const MAX_HISTORY = 14;
const MAX_HISTORY_CHARS = 16_000;

export async function POST(req: Request) {
  if (env.aiMode === "off") return fail("El asistente está desactivado temporalmente.", 503, { code: "off" });

  const b = await readJson<Body>(req, 64_000);
  if (!b || !isSessionId(b.sessionId) || !Array.isArray(b.messages)) return fail("Petición no válida.");

  // Historial: solo roles válidos, recortado
  let messages: ChatMessage[] = b.messages
    .filter((m) => (m.role === "user" || m.role === "model") && typeof m.text === "string" && m.text.trim())
    .map((m) => ({ role: m.role as ChatMessage["role"], text: String(m.text).slice(0, 6000) }))
    .slice(-MAX_HISTORY);
  while (messages.reduce((a, m) => a + m.text.length, 0) > MAX_HISTORY_CHARS && messages.length > 1) messages = messages.slice(1);
  if (messages[0]?.role === "model") messages = messages.slice(1);
  const last = messages[messages.length - 1];
  if (!last || last.role !== "user") return fail("Escribe una pregunta.");
  if (last.text.length > env.aiMaxChars)
    return fail(`Tu mensaje es demasiado largo (máximo ${env.aiMaxChars} caracteres). Resume o divide la pregunta.`, 400, {
      code: "too_long",
    });

  const mode = b.mode === "tutor" ? "tutor" : "normal";
  const subject = (SUBJECTS as readonly string[]).includes(b.subject ?? "") ? (b.subject as Subject) : null;
  const userKey = cleanText(b.userKey, 200);

  // ¿Con qué clave respondemos?
  let apiKey = "";
  let provider: Provider = env.aiProvider;
  let usingServerKey = false;
  if (env.aiMode === "server" && serverAiKey() && !userKey) {
    const hash = ipHash(req);
    const limit = await checkAiLimits(b.sessionId, hash).catch(() => ({ ok: true as const }));
    if (!limit.ok) {
      return fail(limit.message, 429, { code: "limit", scope: limit.scope, allowByok: env.allowByokFallback });
    }
    apiKey = serverAiKey();
    usingServerKey = true;
    await store.logChat({ sessionId: b.sessionId, ipHash: hash, chars: last.text.length }).catch(() => {});
  } else if (userKey) {
    if (env.aiMode === "server" && serverAiKey() && !env.allowByokFallback) return fail("Modo con clave propia desactivado.");
    apiKey = userKey;
    provider = keyProvider(userKey);
  } else {
    return fail("Para usar el asistente pega tu clave gratuita de Gemini.", 401, { code: "need_key", allowByok: true });
  }

  try {
    const stream = await streamAI({ provider, apiKey, messages, mode, subject });
    return new Response(stream, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "no-store",
        "x-ai-source": usingServerKey ? "server" : "byok",
      },
    });
  } catch (e) {
    const m = aiErrorMessage(e);
    console.error("chat", provider, e instanceof Error ? e.message : e);
    return fail(m.message, m.status, {
      code: usingServerKey ? m.code : "byok_error",
      allowByok: usingServerKey && env.allowByokFallback && ["no_credit", "busy", "upstream"].includes(m.code),
    });
  }
}
