import { eventConfig } from "@config/event";
import { store } from "@/lib/store";
import { DEGREES, COURSES } from "@/content/survey";
import { EMAIL_RE, cleanText, fail, json, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

/** Plazas ocupadas (dato público, sin datos personales) */
export async function GET() {
  try {
    const taken = await store.countRegistrations();
    return json({ ok: true, taken, capacity: eventConfig.capacity });
  } catch {
    return json({ ok: true, taken: null, capacity: eventConfig.capacity });
  }
}

type Body = {
  fullName?: string;
  degree?: string;
  course?: string;
  email?: string;
  bringsLaptop?: boolean;
  consent?: boolean;
  website?: string; // trampa anti-bots
};

export async function POST(req: Request) {
  const b = await readJson<Body>(req);
  if (!b) return fail("Datos no válidos.");
  if (b.website) return json({ ok: true }); // bot: fingimos éxito

  const fullName = cleanText(b.fullName, 120);
  const degree = cleanText(b.degree, 40);
  const course = cleanText(b.course, 20);
  const email = cleanText(b.email, 254).toLowerCase();

  if (fullName.length < 3) return fail("Escribe tu nombre y apellidos.");
  if (!(DEGREES as readonly string[]).includes(degree)) return fail("Elige tu grado.");
  if (!(COURSES as readonly string[]).includes(course)) return fail("Elige tu curso.");
  if (!EMAIL_RE.test(email)) return fail("Revisa el correo electrónico.");
  if (b.bringsLaptop !== true) return fail("Confirma que traerás tu portátil.");
  if (b.consent !== true) return fail("Acepta el uso de tus datos para gestionar la inscripción.");

  try {
    const result = await store.addRegistration({ fullName, degree, course, email, bringsLaptop: true, consent: true });
    const taken = await store.countRegistrations().catch(() => null);
    const waitlist = taken !== null && taken > eventConfig.capacity;
    return json({ ok: true, duplicate: result === "duplicate", waitlist, taken, capacity: eventConfig.capacity });
  } catch (e) {
    console.error("inscripcion", e);
    return fail("No hemos podido guardar la inscripción. Inténtalo de nuevo en unos segundos.", 500);
  }
}
