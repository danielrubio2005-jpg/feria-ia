"use client";
import { useEffect, useState } from "react";
import type { SurveySummary } from "@/lib/types";
import { SCALE_LABELS } from "@/content/survey";
import { Columns, HBars, Stat } from "../Bars";
import { Card } from "./SlideFrame";

export function useSurveySummary(intervalMs = 3000) {
  const [s, setS] = useState<SurveySummary | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/survey", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => alive && d?.ok && setS(d.summary))
        .catch(() => {});
    load();
    const id = setInterval(load, intervalMs);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [intervalMs]);
  return s;
}

export function SurveyResults({ summary }: { summary?: SurveySummary | null }) {
  const live = useSurveySummary();
  const s = summary ?? live;
  if (!s) return <p className="text-muted">Cargando resultados…</p>;
  if (s.total === 0) return <p className="text-lg text-mist">Todavía no hay respuestas. En cuanto rellenéis la encuesta aparecen aquí.</p>;
  return (
    <div className="grid gap-4 lg:grid-cols-[260px_1fr_1fr]">
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
        <Stat value={s.total} label="respuestas" />
        <Stat value={`${s.usedAiPct} %`} label="ya ha usado IA" accent />
        <Stat value={`${s.avgInterest}/5`} label="interés medio por la IA" />
      </div>
      <Card>
        <h3 className="mb-4 font-bold text-white">Modelos que habéis usado</h3>
        <HBars data={s.models.filter((m) => m.count > 0).map((m) => ({ label: m.name, value: m.count }))} big />
        {s.models.every((m) => m.count === 0) && <p className="text-muted">Nadie ha marcado modelos todavía.</p>}
      </Card>
      <div className="grid gap-4">
        <Card>
          <h3 className="mb-1 font-bold text-white">¿Es un peligro para la humanidad?</h3>
          <p className="mb-2 text-sm text-muted">
            1 = {SCALE_LABELS.danger[0]} · 5 = {SCALE_LABELS.danger[4]} · media {s.avgDanger}
          </p>
          <Columns values={s.danger} labels={["1", "2", "3", "4", "5"]} color="#E9B949" height={70} />
        </Card>
        <Card>
          <h3 className="mb-3 font-bold text-white">¿Ayuda de verdad? (media 1-5)</h3>
          <HBars
            max={5}
            data={[
              { label: "Empresas", value: s.avgUsefulCompanies },
              { label: "Estudiantes", value: s.avgUsefulStudents },
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
