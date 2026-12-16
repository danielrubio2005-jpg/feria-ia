"use client";

const SESSION_KEY = "aci_session";

/** Identificador anónimo del navegador (sin datos personales) */
export function getSessionId(): string {
  if (typeof window === "undefined") return "";
  try {
    let id = localStorage.getItem(SESSION_KEY);
    if (!id || !/^[a-zA-Z0-9_-]{8,64}$/.test(id)) {
      id = (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^a-zA-Z0-9_-]/g, "");
      localStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return "anon" + Math.random().toString(36).slice(2, 12);
  }
}

export function getFlag(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function setFlag(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* modo incógnito estricto: seguimos sin guardar */
  }
}

export type ApiResult<T = Record<string, unknown>> = ({ ok: true } & T) | { ok: false; error: string; code?: string; [k: string]: unknown };

/** POST JSON con reintentos ante microcortes de red */
export async function postJson<T = Record<string, unknown>>(url: string, body: unknown, retries = 2): Promise<ApiResult<T>> {
  let lastError = "Sin conexión. Comprueba el Wi-Fi o los datos y vuelve a intentarlo.";
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => null)) as ApiResult<T> | null;
      if (data) return data;
      lastError = `Error ${res.status}`;
      if (res.status < 500) break;
    } catch {
      /* red caída: reintento */
    }
    await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
  }
  return { ok: false, error: lastError };
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}
