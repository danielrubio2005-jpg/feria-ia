"use client";

/** Escala 1-5 (o 0-10) con botones grandes, accesible con teclado */
export function Scale({
  value,
  onChange,
  labels,
  min = 1,
  max = 5,
  name,
}: {
  value: number | null;
  onChange: (v: number) => void;
  labels?: readonly string[];
  min?: number;
  max?: number;
  name: string;
}) {
  const values = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  return (
    <div role="radiogroup" aria-label={name} className="w-full">
      <div className="flex gap-1.5">
        {values.map((v) => {
          const active = value === v;
          return (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(v)}
              className={`flex-1 rounded-lg border py-2.5 text-base font-bold transition-colors ${
                active ? "border-gold bg-gold text-navy-950" : "border-line bg-navy-900 text-mist hover:border-cyan/60"
              }`}
            >
              {v}
            </button>
          );
        })}
      </div>
      {labels && (
        <div className="mt-1.5 flex justify-between text-xs text-muted">
          <span>{labels[0]}</span>
          <span>{labels[labels.length - 1]}</span>
        </div>
      )}
    </div>
  );
}

export function Stars({ value, onChange }: { value: number | null; onChange: (v: number) => void }) {
  return (
    <div role="radiogroup" aria-label="Estrellas" className="flex gap-1">
      {[1, 2, 3, 4, 5].map((v) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          aria-label={`${v} estrellas`}
          onClick={() => onChange(v)}
          className="p-1 text-4xl leading-none transition-transform hover:scale-110"
          style={{ color: value !== null && v <= value ? "#E9B949" : "#23407A" }}
        >
          ★
        </button>
      ))}
    </div>
  );
}
