import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import { ChatApp } from "@/components/ChatApp";

export const metadata: Metadata = {
  title: "Asistente de Económicas",
  description: "Tutor de IA para Matemáticas, Economía, Estadística, Contabilidad, Finanzas y Marketing.",
};

export default function AsistentePage() {
  return <ChatApp />;
}
