"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { copyText } from "@/lib/client";

export function CopyButton({
  text,
  label = "Copiar",
  doneLabel = "Copiado",
  className = "btn-ghost !px-3 !py-2 text-sm",
}: {
  text: string;
  label?: string;
  doneLabel?: string;
  className?: string;
}) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        if (await copyText(text)) {
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        }
      }}
      aria-live="polite"
    >
      {done ? <Check size={16} /> : <Copy size={16} />}
      {done ? doneLabel : label}
    </button>
  );
}
