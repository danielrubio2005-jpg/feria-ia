import { eventConfig } from "@config/event";

export function BrandMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className={className}>
      <path d="M14 34 L27 46 L50 18" fill="none" stroke="#E9B949" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="14" cy="34" r="5" fill="#071029" stroke="#5FE3F0" strokeWidth="3" />
      <circle cx="27" cy="46" r="5" fill="#071029" stroke="#5FE3F0" strokeWidth="3" />
      <circle cx="50" cy="18" r="6" fill="#5FE3F0" />
    </svg>
  );
}

export function Brand({ size = 30, className = "" }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark size={size} />
      <span className="text-lg font-extrabold tracking-tight" style={{ fontStretch: "112%" }}>
        {eventConfig.standName}
      </span>
    </span>
  );
}
