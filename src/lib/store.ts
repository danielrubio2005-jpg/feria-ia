import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env, hasSupabase } from "./env";
import type { Feedback, GiftLead, LiveState, QuizResult, Registration, SurveyResponse } from "./types";
import { FIRST_SLIDE_ID } from "@/content/slides-meta";

/**
 * Capa de datos. Con Supabase configurado guarda todo en PostgreSQL.
 * Sin Supabase arranca en MODO DEMO: datos en memoria del servidor
 * (se pierden al reiniciar). Sirve para probar, no para la feria.
 */

type NewRegistration = Omit<Registration, "id" | "createdAt">;
type ChatLog = { sessionId: string; ipHash: string; chars: number };
type ChatCountQuery = { since: Date; sessionId?: string; ipHash?: string };

export interface Store {
  mode: "supabase" | "memory";
  addRegistration(r: NewRegistration): Promise<"ok" | "duplicate">;
  listRegistrations(): Promise<Registration[]>;
  countRegistrations(): Promise<number>;
  upsertSurvey(s: Omit<SurveyResponse, "createdAt">): Promise<void>;
  listSurveys(): Promise<SurveyResponse[]>;
  upsertQuiz(q: Omit<QuizResult, "createdAt">): Promise<void>;
  listQuiz(): Promise<QuizResult[]>;
  upsertFeedback(f: Omit<Feedback, "createdAt">): Promise<void>;
  listFeedback(): Promise<Feedback[]>;
  findLead(email: string): Promise<GiftLead | null>;
  getLeadById(id: string): Promise<GiftLead | null>;
  createLead(email: string, sessionId: string | null): Promise<GiftLead>;
  updateLead(id: string, patch: Partial<Pick<GiftLead, "status" | "error" | "sentAt" | "attempts">>): Promise<void>;
  listLeads(): Promise<GiftLead[]>;
  getLive(): Promise<LiveState>;
  setLive(patch: Partial<Omit<LiveState, "updatedAt">>): Promise<LiveState>;
  logChat(entry: ChatLog): Promise<void>;
  countChat(q: ChatCountQuery): Promise<number>;
  /** Borra los datos de prueba (y opcionalmente los inscritos) y reinicia la presentación */
  resetData(opts: { includeRegistrations: boolean }): Promise<void>;
  /** Presencia por latido */
  heartbeat(clientId: string, role: string): Promise<void>;
  countPresence(): Promise<number>;
}

const now = () => new Date().toISOString();
const defaultLive = (): LiveState => ({ slideId: FIRST_SLIDE_ID, locked: true, showQr: false, updatedAt: now() });

/* ------------------------------------------------------------------ */
/* MODO DEMO (memoria)                                                */
/* ------------------------------------------------------------------ */

type Mem = {
  registrations: Registration[];
  surveys: Map<string, SurveyResponse>;
  quiz: Map<string, QuizResult>;
  feedback: Map<string, Feedback>;
  leads: GiftLead[];
  live: LiveState;
  chat: (ChatLog & { at: number })[];
  presence: Map<string, { role: string; at: number }>;
};

const g = globalThis as unknown as { __aciMem?: Mem };
function mem(): Mem {
  if (!g.__aciMem) {
    g.__aciMem = {
      registrations: [],
      surveys: new Map(),
      quiz: new Map(),
      feedback: new Map(),
      leads: [],
      live: defaultLive(),
      chat: [],
      presence: new Map(),
    };
  }
  return g.__aciMem;
}

const memoryStore: Store = {
  mode: "memory",
  async addRegistration(r) {
    const m = mem();
    if (m.registrations.some((x) => x.email.toLowerCase() === r.email.toLowerCase())) return "duplicate";
    m.registrations.push({ ...r, id: crypto.randomUUID(), createdAt: now() });
    return "ok";
  },
  async listRegistrations() {
    return [...mem().registrations].reverse();
  },
  async countRegistrations() {
    return mem().registrations.length;
  },
  async upsertSurvey(s) {
    const m = mem();
    const prev = m.surveys.get(s.sessionId);
    m.surveys.set(s.sessionId, { ...s, createdAt: prev?.createdAt ?? now() });
  },
  async listSurveys() {
    return [...mem().surveys.values()];
  },
  async upsertQuiz(q) {
    const m = mem();
    const prev = m.quiz.get(q.sessionId);
    m.quiz.set(q.sessionId, { ...q, createdAt: prev?.createdAt ?? now() });
  },
  async listQuiz() {
    return [...mem().quiz.values()];
  },
  async upsertFeedback(f) {
    const m = mem();
    const prev = m.feedback.get(f.sessionId);
    m.feedback.set(f.sessionId, { ...f, createdAt: prev?.createdAt ?? now() });
  },
  async listFeedback() {
    return [...mem().feedback.values()];
  },
  async findLead(email) {
    return mem().leads.find((l) => l.email === email.toLowerCase()) ?? null;
  },
  async getLeadById(id) {
    return mem().leads.find((l) => l.id === id) ?? null;
  },
  async createLead(email, sessionId) {
    const existing = await this.findLead(email);
    if (existing) return existing;
    const lead: GiftLead = {
      id: crypto.randomUUID(),
      createdAt: now(),
      email: email.toLowerCase(),
      sessionId,
      status: "pendiente",
      error: null,
      sentAt: null,
      attempts: 0,
    };
    mem().leads.push(lead);
    return lead;
  },
  async updateLead(id, patch) {
    const lead = mem().leads.find((l) => l.id === id);
    if (lead) Object.assign(lead, patch);
  },
  async listLeads() {
    return [...mem().leads].reverse();
  },
  async getLive() {
    return mem().live;
  },
  async setLive(patch) {
    const m = mem();
    m.live = { ...m.live, ...patch, updatedAt: now() };
    return m.live;
  },
  async logChat(entry) {
    const m = mem();
    m.chat.push({ ...entry, at: Date.now() });
    if (m.chat.length > 20000) m.chat.splice(0, 5000);
  },
  async countChat(q) {
    const since = q.since.getTime();
    return mem().chat.filter(
      (c) => c.at >= since && (!q.sessionId || c.sessionId === q.sessionId) && (!q.ipHash || c.ipHash === q.ipHash),
    ).length;
  },
  async heartbeat(clientId, role) {
    mem().presence.set(clientId, { role, at: Date.now() });
  },
  async resetData({ includeRegistrations }) {
    const m = mem();
    m.surveys.clear();
    m.quiz.clear();
    m.feedback.clear();
    m.leads = [];
    m.chat = [];
    m.presence.clear();
    if (includeRegistrations) m.registrations = [];
    m.live = defaultLive();
  },
  async countPresence() {
    const limit = Date.now() - 45_000;
    let n = 0;
    for (const [id, p] of mem().presence) {
      if (p.at < limit) mem().presence.delete(id);
      else if (p.role === "student") n++;
    }
    return n;
  },
};

/* ------------------------------------------------------------------ */
/* SUPABASE                                                           */
/* ------------------------------------------------------------------ */

let client: SupabaseClient | null = null;
let liveCache: { at: number; value: LiveState } | null = null;
function sb(): SupabaseClient {
  if (!client) {
    client = createClient(env.supabaseUrl, env.supabaseSecret, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

function check<T>(res: { data: T; error: { message: string; code?: string } | null }): T {
  if (res.error) throw new Error(`Supabase: ${res.error.message}`);
  return res.data;
}

function rows<T>(res: { data: T[] | null; error: { message: string; code?: string } | null }): T[] {
  if (res.error) throw new Error(`Supabase: ${res.error.message}`);
  return res.data ?? [];
}

/* eslint-disable @typescript-eslint/no-explicit-any */
const mapReg = (r: any): Registration => ({
  id: r.id,
  createdAt: r.created_at,
  fullName: r.full_name,
  degree: r.degree,
  course: r.course,
  email: r.email,
  bringsLaptop: r.brings_laptop,
  consent: r.consent,
});
const mapSurvey = (r: any): SurveyResponse => ({
  sessionId: r.session_id,
  createdAt: r.created_at,
  usedAi: r.used_ai,
  models: r.models ?? [],
  interest: r.interest,
  danger: r.danger,
  usefulCompanies: r.useful_companies,
  usefulStudents: r.useful_students,
});
const mapQuiz = (r: any): QuizResult => ({
  sessionId: r.session_id,
  createdAt: r.created_at,
  score: r.score,
  total: r.total,
  answers: r.answers ?? {},
});
const mapFeedback = (r: any): Feedback => ({
  sessionId: r.session_id,
  createdAt: r.created_at,
  rating: r.rating,
  useful: r.useful,
  nps: r.nps,
  comment: r.comment,
});
const mapLead = (r: any): GiftLead => ({
  id: r.id,
  createdAt: r.created_at,
  email: r.email,
  sessionId: r.session_id,
  status: r.status,
  error: r.error,
  sentAt: r.sent_at,
  attempts: r.attempts ?? 0,
});
const mapLive = (r: any): LiveState => ({
  slideId: r.slide_id,
  locked: r.locked,
  showQr: r.show_qr,
  updatedAt: r.updated_at,
});
/* eslint-enable @typescript-eslint/no-explicit-any */

const supabaseStore: Store = {
  mode: "supabase",
  async addRegistration(r) {
    const res = await sb().from("registrations").insert({
      full_name: r.fullName,
      degree: r.degree,
      course: r.course,
      email: r.email.toLowerCase(),
      brings_laptop: r.bringsLaptop,
      consent: r.consent,
    });
    if (res.error?.code === "23505") return "duplicate";
    if (res.error) throw new Error(`Supabase: ${res.error.message}`);
    return "ok";
  },
  async listRegistrations() {
    return rows(await sb().from("registrations").select("*").order("created_at", { ascending: false })).map(mapReg);
  },
  async countRegistrations() {
    const res = await sb().from("registrations").select("id", { count: "exact", head: true });
    if (res.error) throw new Error(res.error.message);
    return res.count ?? 0;
  },
  async upsertSurvey(s) {
    check(
      await sb().from("survey_responses").upsert(
        {
          session_id: s.sessionId,
          used_ai: s.usedAi,
          models: s.models,
          interest: s.interest,
          danger: s.danger,
          useful_companies: s.usefulCompanies,
          useful_students: s.usefulStudents,
        },
        { onConflict: "session_id" },
      ),
    );
  },
  async listSurveys() {
    return rows(await sb().from("survey_responses").select("*").limit(5000)).map(mapSurvey);
  },
  async upsertQuiz(q) {
    check(
      await sb()
        .from("quiz_results")
        .upsert({ session_id: q.sessionId, score: q.score, total: q.total, answers: q.answers }, { onConflict: "session_id" }),
    );
  },
  async listQuiz() {
    return rows(await sb().from("quiz_results").select("*").limit(5000)).map(mapQuiz);
  },
  async upsertFeedback(f) {
    check(
      await sb()
        .from("feedback")
        .upsert(
          { session_id: f.sessionId, rating: f.rating, useful: f.useful, nps: f.nps, comment: f.comment },
          { onConflict: "session_id" },
        ),
    );
  },
  async listFeedback() {
    return rows(await sb().from("feedback").select("*").order("created_at", { ascending: false }).limit(5000)).map(
      mapFeedback,
    );
  },
  async findLead(email) {
    const data = check(await sb().from("gift_leads").select("*").eq("email", email.toLowerCase()).maybeSingle());
    return data ? mapLead(data) : null;
  },
  async getLeadById(id) {
    const data = check(await sb().from("gift_leads").select("*").eq("id", id).maybeSingle());
    return data ? mapLead(data) : null;
  },
  async createLead(email, sessionId) {
    const res = await sb()
      .from("gift_leads")
      .insert({ email: email.toLowerCase(), session_id: sessionId })
      .select("*")
      .single();
    if (res.error?.code === "23505") {
      const existing = await this.findLead(email);
      if (existing) return existing;
    }
    if (res.error) throw new Error(`Supabase: ${res.error.message}`);
    return mapLead(res.data);
  },
  async updateLead(id, patch) {
    const row: Record<string, unknown> = {};
    if (patch.status !== undefined) row.status = patch.status;
    if (patch.error !== undefined) row.error = patch.error;
    if (patch.sentAt !== undefined) row.sent_at = patch.sentAt;
    if (patch.attempts !== undefined) row.attempts = patch.attempts;
    check(await sb().from("gift_leads").update(row).eq("id", id));
  },
  async listLeads() {
    return rows(await sb().from("gift_leads").select("*").order("created_at", { ascending: false })).map(mapLead);
  },
  async getLive() {
    // Caché de 700 ms por instancia: con 40 portátiles sondeando no saturamos la base de datos
    if (liveCache && Date.now() - liveCache.at < 700) return liveCache.value;
    const data = check(await sb().from("live_state").select("*").eq("id", 1).maybeSingle());
    if (!data) {
      const fresh = defaultLive();
      await sb()
        .from("live_state")
        .upsert({ id: 1, slide_id: fresh.slideId, locked: fresh.locked, show_qr: fresh.showQr });
      return fresh;
    }
    const value = mapLive(data);
    liveCache = { at: Date.now(), value };
    return value;
  },
  async setLive(patch) {
    const row: Record<string, unknown> = { id: 1, updated_at: now() };
    if (patch.slideId !== undefined) row.slide_id = patch.slideId;
    if (patch.locked !== undefined) row.locked = patch.locked;
    if (patch.showQr !== undefined) row.show_qr = patch.showQr;
    const data = check(await sb().from("live_state").upsert(row).select("*").single());
    const value = mapLive(data);
    liveCache = { at: Date.now(), value };
    return value;
  },
  async logChat(entry) {
    const res = await sb()
      .from("chat_usage")
      .insert({ session_id: entry.sessionId, ip_hash: entry.ipHash, chars: entry.chars });
    if (res.error) console.error("chat_usage insert", res.error.message);
  },
  async countChat(q) {
    let query = sb().from("chat_usage").select("id", { count: "exact", head: true }).gte("created_at", q.since.toISOString());
    if (q.sessionId) query = query.eq("session_id", q.sessionId);
    if (q.ipHash) query = query.eq("ip_hash", q.ipHash);
    const res = await query;
    if (res.error) throw new Error(res.error.message);
    return res.count ?? 0;
  },
  async resetData({ includeRegistrations }) {
    const del = async (table: string, col: string) => {
      const res = await sb().from(table).delete().not(col, "is", null);
      if (res.error) throw new Error(`Supabase (${table}): ${res.error.message}`);
    };
    await del("survey_responses", "session_id");
    await del("quiz_results", "session_id");
    await del("feedback", "session_id");
    await del("gift_leads", "id");
    await del("chat_usage", "id");
    await del("live_presence", "client_id");
    if (includeRegistrations) await del("registrations", "id");
    liveCache = null;
    await this.setLive({ slideId: FIRST_SLIDE_ID, locked: true, showQr: false });
  },
  async heartbeat(clientId, role) {
    const res = await sb()
      .from("live_presence")
      .upsert({ client_id: clientId, role, last_seen: now() }, { onConflict: "client_id" });
    if (res.error) console.error("live_presence", res.error.message);
  },
  async countPresence() {
    const since = new Date(Date.now() - 50_000).toISOString();
    const res = await sb()
      .from("live_presence")
      .select("client_id", { count: "exact", head: true })
      .eq("role", "student")
      .gte("last_seen", since);
    return res.error ? 0 : (res.count ?? 0);
  },
};

export const store: Store = hasSupabase ? supabaseStore : memoryStore;
