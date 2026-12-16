"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Download, FileDown, RotateCcw } from "lucide-react";
import { eventConfig, placeLabel, shortUrl, siteUrl, timeLabel } from "@config/event";
import { getFlag, setFlag } from "@/lib/client";
import { Brand } from "../ui/Brand";
import { FORMATS, Poster, type PosterData, type PosterFormat } from "./Poster";

const listEs = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} y ${a[a.length - 1]}`);

const STORAGE_KEY = "aci_poster_v2";

const initial = (): PosterData => ({
  hook: "¿Enero te da miedo?",
  standName: eventConfig.standName,
  title: "Guía básica para aprobar todos tus exámenes con IA",
  dateLabel: eventConfig.dateLabel,
  timeLabel: timeLabel(),
  room: placeLabel(),
  seats: `Solo ${eventConfig.capacity} plazas`,
  faculty: eventConfig.university,
  speakers: listEs(eventConfig.speakers),
  careers: listEs(eventConfig.careers),
  qrUrl: `${siteUrl()}/inscripcion`,
  shortUrl: shortUrl("/inscripcion"),
});

const FIELDS: { key: keyof PosterData; label: string }[] = [
  { key: "hook", label: "Frase gancho (a mano)" },
  { key: "standName", label: "Título grande" },
  { key: "title", label: "Frase bajo el título" },
  { key: "dateLabel", label: "Fecha" },
  { key: "timeLabel", label: "Hora" },
  { key: "room", label: "Lugar / aula" },
  { key: "seats", label: "Plazas (déjalo vacío para ocultarlo)" },
  { key: "speakers", label: "Ponentes" },
];

export function FolletoEditor() {
  const [data, setData] = useState<PosterData>(initial);
  const [format, setFormat] = useState<PosterFormat>("post");
  const [busy, setBusy] = useState<"" | "png" | "pdf">("");
  const [error, setError] = useState("");
  const posterRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  const [overflow, setOverflow] = useState(false);
  const { w, h } = FORMATS[format];

  useEffect(() => {
    const saved = getFlag(STORAGE_KEY);
    if (saved) {
      try {
        setData((d) => ({ ...d, ...JSON.parse(saved), qrUrl: d.qrUrl, shortUrl: d.shortUrl }));
      } catch {
        /* nada */
      }
    }
  }, []);

  useEffect(() => {
    setFlag(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  // Aviso si el texto editado no cabe en el cartel
  useEffect(() => {
    const t = setTimeout(() => {
      const body = posterRef.current?.querySelector<HTMLElement>("[data-poster-body]");
      if (body) setOverflow(body.scrollHeight > body.clientHeight + 2);
    }, 150);
    return () => clearTimeout(t);
  }, [data, format]);

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const fit = () => {
      const avail = el.clientWidth;
      const availH = window.innerHeight - 120;
      setScale(Math.min(avail / w, availH / h, 1));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [w, h]);

  async function render(pixelRatio: number) {
    const node = posterRef.current;
    if (!node) throw new Error("Sin cartel");
    await document.fonts.ready;
    const { toPng } = await import("html-to-image");
    // Dos pasadas: la primera calienta fuentes e imágenes en algunos navegadores
    await toPng(node, { pixelRatio: 0.2, cacheBust: true });
    return toPng(node, { pixelRatio, cacheBust: true, width: w, height: h });
  }

  const fileBase = `folleto-aprueba-con-ia-${FORMATS[format].label.replace(":", "x")}`;

  async function downloadPng() {
    setBusy("png");
    setError("");
    try {
      const url = await render(2);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${fileBase}.png`;
      a.click();
    } catch {
      setError("No se ha podido generar la imagen. Prueba en Chrome o Edge.");
    } finally {
      setBusy("");
    }
  }

  async function downloadPdf() {
    setBusy("pdf");
    setError("");
    try {
      const url = await render(2);
      const { jsPDF } = await import("jspdf");
      const pageW = 210;
      const pageH = format === "a4" ? 297 : (210 * h) / w;
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: [pageW, pageH] });
      pdf.addImage(url, "PNG", 0, 0, pageW, pageH, undefined, "FAST");
      pdf.save(`${fileBase}.pdf`);
    } catch {
      setError("No se ha podido generar el PDF. Prueba en Chrome o Edge.");
    } finally {
      setBusy("");
    }
  }

  return (
    <main className="min-h-dvh">
      <div className="mx-auto grid max-w-[1400px] gap-6 px-4 py-6 lg:grid-cols-[360px_1fr]">
        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <a href="/admin">
            <Brand />
          </a>
          <h1 className="display text-3xl text-white">Folleto</h1>
          <div>
            <p className="label">Formato</p>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(FORMATS) as PosterFormat[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFormat(f)}
                  aria-pressed={format === f}
                  className={`rounded-xl border px-2 py-2 text-center ${format === f ? "border-gold bg-gold/10 text-white" : "border-line bg-navy-900 text-mist"}`}
                >
                  <span className="block font-bold">{FORMATS[f].label}</span>
                  <span className="block text-[11px] text-muted">{FORMATS[f].hint}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            {FIELDS.map((fld) => (
              <div key={fld.key}>
                <label htmlFor={fld.key} className="label">
                  {fld.label}
                </label>
                <input id={fld.key} className="field !py-2" value={data[fld.key]} onChange={(e) => setData((d) => ({ ...d, [fld.key]: e.target.value }))} />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-gold" onClick={downloadPng} disabled={!!busy}>
              <Download size={18} /> {busy === "png" ? "Generando…" : "PNG"}
            </button>
            <button className="btn-cyan" onClick={downloadPdf} disabled={!!busy}>
              <FileDown size={18} /> {busy === "pdf" ? "Generando…" : "PDF"}
            </button>
          </div>
          <button className="btn-ghost w-full text-sm" onClick={() => setData(initial())}>
            <RotateCcw size={15} /> Volver a los datos de event.config.ts
          </button>
          {error && <p className="text-sm text-bad">{error}</p>}
          {overflow && <p className="rounded-lg border border-gold/50 bg-gold/10 p-2 text-sm text-ink">El texto no cabe en este formato: acorta el título o el lugar.</p>}
          <p className="text-xs text-muted">
            Estos cambios solo afectan al folleto. Para cambiar fecha o aula en toda la web, edita <code>event.config.ts</code>. El QR apunta a{" "}
            <span className="font-mono">{data.shortUrl}</span>.
          </p>
        </aside>
        <div ref={boxRef} className="min-w-0">
          <div style={{ width: w * scale, height: h * scale }} className="overflow-hidden rounded-xl shadow-2xl ring-1 ring-line">
            <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: w, height: h }}>
              <Poster ref={posterRef} data={data} format={format} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
