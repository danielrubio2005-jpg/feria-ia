import { BRANDS, LOGO_FILES, type BrandId } from "@/content/brands";

/** Insignia de una IA: logo local si existe; si no, iniciales sobre su color */
export function ModelBadge({ id, size = 36, ring = false }: { id: BrandId; size?: number; ring?: boolean }) {
  const b = BRANDS[id];
  const logo = LOGO_FILES[id];
  const dark = id === "grok";
  return (
    <span
      className="inline-grid shrink-0 place-items-center overflow-hidden rounded-[30%] font-extrabold"
      style={{
        width: size,
        height: size,
        background: logo ? (logo.bg ?? "#ffffff") : `linear-gradient(145deg, ${b.color}, ${b.color}bb)`,
        color: dark ? "#071029" : "#ffffff",
        fontSize: size * (b.mono.length > 2 ? 0.34 : 0.42),
        fontStretch: "105%",
        letterSpacing: "-0.02em",
        boxShadow: ring ? `0 0 0 2px #071029, 0 0 0 4px ${b.color}` : undefined,
      }}
      aria-hidden
    >
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/logos/${logo.file}`}
          alt=""
          width={Math.round(size * (logo.fill ? 1 : 0.74))}
          height={Math.round(size * (logo.fill ? 1 : 0.74))}
          className="block"
          draggable={false}
        />
      ) : (
        b.mono
      )}
    </span>
  );
}

export function ModelTag({ id, size = 22 }: { id: BrandId; size?: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-semibold text-white">
      <ModelBadge id={id} size={size} />
      {BRANDS[id].name}
    </span>
  );
}
