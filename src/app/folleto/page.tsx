import type { Metadata } from "next";
import { FolletoEditor } from "@/components/folleto/FolletoEditor";

export const metadata: Metadata = { title: "Folleto", robots: { index: false } };

export default function FolletoPage() {
  return <FolletoEditor />;
}
