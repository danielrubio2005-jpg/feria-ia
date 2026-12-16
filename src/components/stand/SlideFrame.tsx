"use client";

export function SlideFrame({
  section,
  title,
  lead,
  children,
  wide = false,
}: {
  section?: string;
  title: string;
  lead?: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={`mx-auto w-full ${wide ? "max-w-7xl" : "max-w-6xl"} px-5 pt-6 pb-28 sm:px-8 lg:pt-10`}>
      {section && <p className="mb-2 text-sm font-semibold text-cyan">{section}</p>}
      <h1 className="display text-[clamp(2rem,4.6vw,3.6rem)] text-white">{title}</h1>
      {lead && <p className="mt-3 max-w-3xl text-lg leading-relaxed text-mist">{lead}</p>}
      <div className="mt-8">{children}</div>
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`glass rounded-[var(--radius-card)] p-5 ${className}`}>{children}</div>;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.id)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
              active ? "border-cyan bg-cyan text-navy-950" : "border-line bg-navy-800/70 text-mist hover:border-cyan/60"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
