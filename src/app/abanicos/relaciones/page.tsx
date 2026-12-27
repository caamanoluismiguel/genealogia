import type { Metadata } from "next";
import { RelationsPage } from "@/components/abanicos/relations-page";

export const metadata: Metadata = {
  title: "Cómo se relacionan los abanicos — Árbol Caamaño",
  description:
    "Qué une a dos familias del árbol Caamaño: los antepasados que comparten, los matrimonios que las juntaron y, aparte, las uniones que nadie ha probado.",
};

export default function Page() {
  return <RelationsPage />;
}
