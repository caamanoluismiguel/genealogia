/**
 * Two-line summary for the tree sidebar: how many documents name this person.
 * Reads the small counts file so the tree does not load the whole catalogue.
 */
import Link from "next/link";
import counts from "@/data/evidencia-resumen.json";

const COUNTS = counts as unknown as Record<string, [number, number]>;

export function EvidenceSummary({ personId }: { personId: string }) {
  const [docs, questions] = COUNTS[personId] ?? [0, 0];
  if (docs + questions === 0) return null;
  const parts = [
    docs > 0 && `${docs} ${docs === 1 ? "documento" : "documentos"}`,
    questions > 0 &&
      `${questions} ${questions === 1 ? "pregunta abierta" : "preguntas abiertas"}`,
  ].filter(Boolean);
  return (
    <Link
      href={`/person/${personId}`}
      className="flex min-h-[48px] items-center justify-between gap-3 rounded-xl border border-teal-700 px-4 py-2.5 text-sm font-semibold text-teal-900 transition-colors hover:bg-teal-50"
    >
      Ver {parts.join(" y ")}
      <span aria-hidden="true">→</span>
    </Link>
  );
}
