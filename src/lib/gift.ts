import "server-only";
import { store } from "./store";
import { sendGiftEmail } from "./mail";
import type { GiftLead } from "./types";

/** Envía el correo del regalo y actualiza el estado del lead */
export async function deliverGift(lead: GiftLead) {
  await store.updateLead(lead.id, { attempts: lead.attempts + 1 });
  const r = await sendGiftEmail(lead.email);
  if (r.ok) {
    await store.updateLead(lead.id, { status: "enviado", error: null, sentAt: new Date().toISOString() });
    return { status: "enviado" as const };
  }
  const status = r.demo ? ("demo" as const) : ("error" as const);
  await store.updateLead(lead.id, { status, error: r.error });
  return { status, error: r.error };
}
