import "server-only";
import nodemailer from "nodemailer";
import { Resend } from "resend";
import { eventConfig, siteUrl } from "@config/event";
import { env, mailConfigured } from "./env";
import { GIFT_FILES } from "@/content/gift";

type Attachment = { filename: string; content: Buffer; contentType: string };

async function fetchAttachments(): Promise<Attachment[]> {
  const out: Attachment[] = [];
  for (const f of GIFT_FILES) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 5000);
      const res = await fetch(siteUrl() + f.path, { signal: ctrl.signal });
      clearTimeout(t);
      if (res.ok) out.push({ filename: f.filename, content: Buffer.from(await res.arrayBuffer()), contentType: f.mime });
    } catch {
      /* si falla, el correo sale igual con los enlaces */
    }
  }
  return out;
}

export function giftEmailHtml(): string {
  const url = siteUrl();
  const pdf = url + GIFT_FILES[0].path;
  const docx = url + GIFT_FILES[1].path;
  const btn = (href: string, label: string, primary = false) =>
    `<a href="${href}" style="display:inline-block;padding:14px 22px;margin:6px 0;border-radius:10px;font-weight:700;text-decoration:none;font-size:15px;${
      primary ? "background:#E9B949;color:#0A1733;" : "background:#13254F;color:#EAF1FF;border:1px solid #2C4C8C;"
    }">${label}</a>`;
  return `<!doctype html><html lang="es"><body style="margin:0;background:#0A1733;font-family:Arial,Helvetica,sans-serif;color:#EAF1FF">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0A1733;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#0E1E42;border:1px solid #23407A;border-radius:16px;padding:28px">
<tr><td>
<p style="margin:0 0 4px;color:#5FE3F0;font-size:13px;font-weight:700;letter-spacing:.5px">${eventConfig.standName}</p>
<h1 style="margin:0 0 14px;font-size:26px;line-height:1.2;color:#FFFFFF">Aquí tienes tus dos regalos 🎁</h1>
<p style="margin:0 0 18px;font-size:15px;line-height:1.55;color:#C9D6F2">Gracias por pasarte por el stand. Esto es lo que te prometimos:</p>

<h2 style="margin:18px 0 6px;font-size:17px;color:#FFFFFF">1. Asistente de IA de Ciencias Económicas</h2>
<p style="margin:0 0 8px;font-size:14px;line-height:1.55;color:#C9D6F2">Solo responde dudas de Matemáticas, Economía, Estadística, Contabilidad, Finanzas y Marketing. Activa el modo <b>Tutor paso a paso</b> y te guía sin darte el resultado a la primera.</p>
${btn(url + "/asistente", "Abrir el asistente", true)}

<h2 style="margin:22px 0 6px;font-size:17px;color:#FFFFFF">2. Plantilla de prompts para exámenes</h2>
<p style="margin:0 0 8px;font-size:14px;line-height:1.55;color:#C9D6F2">La estructura maestra (Rol, Contexto, Restricciones, Formato y Verificación) con huecos para rellenar. Va adjunta en PDF y en Word editable.</p>
${btn(pdf, "Descargar PDF")}&nbsp; ${btn(docx, "Descargar Word")}

<p style="margin:24px 0 0;font-size:13px;line-height:1.5;color:#8FA3CC">Consejo del stand: nunca entregues un cálculo o una cita de la IA sin comprobarlo. La IA te ayuda a estudiar; el examen lo apruebas tú.</p>
<p style="margin:14px 0 0;font-size:12px;line-height:1.5;color:#6F82AD">${eventConfig.speakers.join(" y ")} · ${eventConfig.faculty}, ${eventConfig.university}.<br>Recibes este correo porque lo pediste en el stand. No te escribiremos para nada más.</p>
</td></tr></table></td></tr></table></body></html>`;
}

function giftEmailText(): string {
  const url = siteUrl();
  return [
    `${eventConfig.standName}: aquí tienes tus dos regalos.`,
    "",
    `1) Asistente de IA de Ciencias Económicas: ${url}/asistente`,
    `2) Plantilla de prompts para exámenes: ${url}${GIFT_FILES[0].path} (PDF) y ${url}${GIFT_FILES[1].path} (Word)`,
    "",
    "Nunca entregues un cálculo o una cita de la IA sin comprobarlo.",
  ].join("\n");
}

export type MailResult = { ok: true; provider: string } | { ok: false; error: string; demo?: boolean };

export async function sendGiftEmail(to: string): Promise<MailResult> {
  if (!mailConfigured()) return { ok: false, demo: true, error: "Correo sin configurar (modo demo)" };
  const subject = `🎁 Tus regalos de ${eventConfig.standName}`;
  const attachments = await fetchAttachments();
  try {
    if (env.mailProvider === "resend") {
      const resend = new Resend(env.resendApiKey);
      const { error } = await resend.emails.send({
        from: env.resendFrom,
        to,
        subject,
        html: giftEmailHtml(),
        text: giftEmailText(),
        attachments: attachments.map((a) => ({ filename: a.filename, content: a.content })),
      });
      if (error) return { ok: false, error: error.message };
      return { ok: true, provider: "resend" };
    }
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: env.gmailUser, pass: env.gmailAppPassword },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
    await transporter.sendMail({
      from: { name: env.mailFromName, address: env.gmailUser },
      to,
      subject,
      html: giftEmailHtml(),
      text: giftEmailText(),
      attachments,
    });
    return { ok: true, provider: "gmail" };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message.slice(0, 300) : "Error desconocido" };
  }
}
