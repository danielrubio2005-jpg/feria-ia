/** Identidad visual de cada IA: color característico e insignia propia */
export type BrandId = "chatgpt" | "claude" | "gemini" | "copilot" | "grok" | "perplexity";

export const BRANDS: Record<BrandId, { name: string; maker: string; color: string; mono: string }> = {
  chatgpt: { name: "ChatGPT", maker: "OpenAI", color: "#10a37f", mono: "GPT" },
  claude: { name: "Claude", maker: "Anthropic", color: "#d97757", mono: "Cl" },
  gemini: { name: "Gemini", maker: "Google", color: "#4f8ff7", mono: "Ge" },
  copilot: { name: "Copilot", maker: "Microsoft", color: "#a46cf5", mono: "Co" },
  grok: { name: "Grok", maker: "xAI", color: "#e6e9f0", mono: "Gk" },
  perplexity: { name: "Perplexity", maker: "Perplexity", color: "#22b8cd", mono: "Px" },
};

/**
 * Logos oficiales opcionales. Guarda el SVG en public/logos/ y pon aquí el archivo,
 * por ejemplo: chatgpt: "chatgpt.svg". Si no hay archivo se usa la insignia de iniciales.
 */
export const LOGO_FILES: Partial<Record<BrandId, string>> = {};
