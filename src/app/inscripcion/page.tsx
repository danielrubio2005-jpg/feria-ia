import type { Metadata } from "next";
import { eventConfig, placeLabel, timeLabel } from "@config/event";
import { Brand } from "@/components/ui/Brand";
import { NetworkBackdrop } from "@/components/ui/NetworkBackdrop";
import { InscripcionForm } from "@/components/InscripcionForm";

export const metadata: Metadata = { title: "Reserva tu plaza" };

export default function InscripcionPage() {
  return (
    <main className="relative min-h-dvh overflow-hidden">
      <NetworkBackdrop />
      <div className="relative mx-auto max-w-xl px-4 py-8 sm:py-12">
        <a href="/" aria-label="Inicio">
          <Brand />
        </a>
        <h1 className="display mt-8 text-[clamp(2.2rem,9vw,3.4rem)] text-white">Reserva tu plaza</h1>
        <p className="mt-3 text-lg text-mist">
          {eventConfig.title}. Gratis, {eventConfig.durationMin} minutos y solo necesitas tu portátil.
        </p>
        <dl className="glass mt-6 grid grid-cols-2 gap-4 rounded-[var(--radius-card)] p-4 text-sm">
          <div>
            <dt className="text-muted">Cuándo</dt>
            <dd className="font-semibold text-white">
              {eventConfig.dateLabel}
              <br />
              {timeLabel()}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Dónde</dt>
            <dd className="font-semibold text-white">{placeLabel()}</dd>
          </div>
        </dl>
        <InscripcionForm />
      </div>
    </main>
  );
}
