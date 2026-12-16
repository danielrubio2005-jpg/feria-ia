import { ArrowRight, Bot, CalendarCheck, Presentation } from "lucide-react";
import { eventConfig, placeLabel, timeLabel } from "@config/event";
import { Brand } from "@/components/ui/Brand";
import { NetworkBackdrop } from "@/components/ui/NetworkBackdrop";

export default function Home() {
  return (
    <main className="relative min-h-dvh overflow-hidden">
      <NetworkBackdrop />
      <div className="relative mx-auto flex min-h-dvh max-w-6xl flex-col px-5 py-6 sm:px-8">
        <header className="flex items-center justify-between">
          <Brand />
          <span className="hidden text-sm text-muted sm:inline">{eventConfig.university}</span>
        </header>

        <section className="flex flex-1 flex-col justify-center py-12">
          <p className="text-base font-semibold text-gold">
            {eventConfig.dateLabel} · {timeLabel()} · {placeLabel()}
          </p>
          <h1 className="display mt-4 max-w-4xl text-[clamp(2.8rem,8vw,6.2rem)] text-white">De apuntes infinitos a aprobar con IA</h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-mist">
            {eventConfig.durationMin} minutos prácticos para estudiar Economía, ADE, Finanzas, Marketing y Contabilidad con {eventConfig.tools.join(", ")}.
            Solo necesitas tu portátil.
          </p>

          <div className="mt-10 grid max-w-4xl gap-3 sm:grid-cols-3">
            <a href="/stand" className="group glass glow-gold rounded-[var(--radius-card)] p-5 transition-colors hover:bg-navy-700/60">
              <Presentation className="text-gold" />
              <span className="mt-3 block text-xl font-bold text-white">Entrar al stand</span>
              <span className="mt-1 block text-sm text-mist">La presentación en directo, en tu pantalla.</span>
              <ArrowRight className="mt-3 text-gold transition-transform group-hover:translate-x-1" size={20} />
            </a>
            <a href="/inscripcion" className="group glass rounded-[var(--radius-card)] p-5 transition-colors hover:border-cyan/50">
              <CalendarCheck className="text-cyan" />
              <span className="mt-3 block text-xl font-bold text-white">Reservar plaza</span>
              <span className="mt-1 block text-sm text-mist">Gratis y con aforo limitado.</span>
              <ArrowRight className="mt-3 text-cyan transition-transform group-hover:translate-x-1" size={20} />
            </a>
            <a href="/asistente" className="group glass rounded-[var(--radius-card)] p-5 transition-colors hover:border-cyan/50">
              <Bot className="text-cyan" />
              <span className="mt-3 block text-xl font-bold text-white">Asistente de Económicas</span>
              <span className="mt-1 block text-sm text-mist">Tu tutor de IA para el examen.</span>
              <ArrowRight className="mt-3 text-cyan transition-transform group-hover:translate-x-1" size={20} />
            </a>
          </div>
        </section>

        <footer className="text-sm text-muted">
          {eventConfig.speakers.join(" y ")} · {eventConfig.faculty}
        </footer>
      </div>
    </main>
  );
}
