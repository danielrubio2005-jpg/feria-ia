/** Gráfico IS-LM: política fiscal expansiva (IS → IS') */
export function ISLMChart({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 170" className={className} role="img" aria-label="Gráfico IS-LM: la curva IS se desplaza a la derecha; suben la renta y el tipo de interés">
      <line x1="34" y1="150" x2="250" y2="150" stroke="#8fa3cc" strokeWidth="1.5" />
      <line x1="34" y1="150" x2="34" y2="12" stroke="#8fa3cc" strokeWidth="1.5" />
      <text x="244" y="164" fill="#8fa3cc" fontSize="11" textAnchor="end">Renta (Y)</text>
      <text x="10" y="18" fill="#8fa3cc" fontSize="11">i</text>
      <path d="M56 140 C 120 110, 170 70, 230 30" fill="none" stroke="#5FE3F0" strokeWidth="2.5" />
      <text x="232" y="28" fill="#5FE3F0" fontSize="12" fontWeight="700">LM</text>
      <path d="M50 40 C 100 70, 140 100, 200 140" fill="none" stroke="#c9d6f2" strokeWidth="2.5" />
      <text x="196" y="136" fill="#c9d6f2" fontSize="12" fontWeight="700" textAnchor="end">IS</text>
      <path d="M90 34 C 140 64, 180 94, 240 134" fill="none" stroke="#E9B949" strokeWidth="2.5" strokeDasharray="6 4" />
      <text x="240" y="128" fill="#E9B949" fontSize="12" fontWeight="700" textAnchor="end">IS′</text>
      <circle cx="120" cy="84" r="4.5" fill="#c9d6f2" />
      <circle cx="157" cy="66" r="4.5" fill="#E9B949" />
      <text x="110" y="80" fill="#c9d6f2" fontSize="11" textAnchor="end">E0</text>
      <text x="167" y="62" fill="#E9B949" fontSize="11">E1</text>
      <path d="M124 92 L 150 76" stroke="#E9B949" strokeWidth="1.5" markerEnd="url(#arr)" />
      <defs>
        <marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0 0 L8 4 L0 8 z" fill="#E9B949" />
        </marker>
      </defs>
    </svg>
  );
}

/** Medidor semicircular velocidad ↔ profundidad */
export function Gauge({ value, className = "" }: { value: number; className?: string }) {
  const angle = -90 + value * 180; // -90 izquierda, 90 derecha
  return (
    <svg viewBox="0 0 220 130" className={className} role="img" aria-label={`Medidor: ${Math.round(value * 100)} % hacia profundidad`}>
      <defs>
        <linearGradient id="gauge" x1="0" x2="1">
          <stop offset="0" stopColor="#5FE3F0" />
          <stop offset="1" stopColor="#E9B949" />
        </linearGradient>
      </defs>
      <path d="M20 115 A 90 90 0 0 1 200 115" fill="none" stroke="#13254f" strokeWidth="18" strokeLinecap="round" />
      <path d="M20 115 A 90 90 0 0 1 200 115" fill="none" stroke="url(#gauge)" strokeWidth="18" strokeLinecap="round" opacity="0.9" />
      <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: "110px 115px", transition: "transform .6s cubic-bezier(.2,.8,.2,1)" }}>
        <line x1="110" y1="115" x2="110" y2="42" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
      </g>
      <circle cx="110" cy="115" r="9" fill="#ffffff" />
      <text x="20" y="128" fill="#8fa3cc" fontSize="11">Velocidad</text>
      <text x="200" y="128" fill="#8fa3cc" fontSize="11" textAnchor="end">Profundidad</text>
    </svg>
  );
}
