import type { Metadata } from "next";
import { DocumentsPage } from "@/components/documentos/documents-page";
import { loadFamilyData } from "@/lib/data/loader";
import { buildAncestry } from "@/lib/genealogy/ancestry";
import { DOCS } from "@/lib/genealogy/evidence";
import { buildPersonIndex } from "@/lib/genealogy/index-builder";
import { DEFAULT_ROOT } from "@/lib/genealogy/root";

export const metadata: Metadata = {
  title: "Documentos — Árbol Caamaño",
  description:
    "Los documentos que hay detrás del árbol Caamaño: qué dice cada uno, qué prueba, qué no, y dónde está el original.",
};

export default function Page() {
  const index = buildPersonIndex(loadFamilyData());
  const names: Record<string, string> = {};
  for (const d of DOCS)
    for (const id of d.personas ?? []) {
      const p = index.persons.get(id);
      if (p) names[id] = `${p.firstName} ${p.lastName}`;
    }
  const lineIds = buildAncestry(DEFAULT_ROOT, index).slots.flatMap((s) =>
    s.personId ? [s.personId] : [],
  );
  return <DocumentsPage names={names} lineIds={lineIds} />;
}
