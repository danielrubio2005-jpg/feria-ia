import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { eventConfig, siteUrl } from "@config/event";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${eventConfig.standName} · Stand de IA para exámenes`, template: `%s · ${eventConfig.standName}` },
  description: `${eventConfig.title}. ${eventConfig.dateLabel}, ${eventConfig.faculty} (${eventConfig.university}).`,
  openGraph: {
    title: eventConfig.standName,
    description: "De apuntes infinitos a aprobar tus exámenes con IA. Trae tu portátil.",
    locale: "es_ES",
    type: "website",
  },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#071029",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
