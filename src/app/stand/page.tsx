import type { Metadata } from "next";
import { StandApp } from "@/components/stand/StandApp";

export const metadata: Metadata = { title: "Stand en directo" };

export default async function StandPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const projector = sp.modo === "proyector";
  return <StandApp projector={projector} />;
}
