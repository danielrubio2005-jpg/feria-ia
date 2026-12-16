import { buildIcs } from "@/lib/ics";

export const dynamic = "force-dynamic";

export async function GET() {
  return new Response(buildIcs(), {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": 'attachment; filename="aprueba-con-ia.ics"',
      "cache-control": "no-store",
    },
  });
}
