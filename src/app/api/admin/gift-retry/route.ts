import { store } from "@/lib/store";
import { isAdmin } from "@/lib/auth";
import { deliverGift } from "@/lib/gift";
import { fail, json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: Request) {
  if (!isAdmin(req)) return fail("No autorizado", 401);
  const b = await readJson<{ id?: string }>(req);
  if (!b?.id) return fail("Falta el id.");
  const lead = await store.getLeadById(b.id);
  if (!lead) return fail("No existe.", 404);
  const res = await deliverGift(lead);
  return json({ ok: true, ...res });
}
