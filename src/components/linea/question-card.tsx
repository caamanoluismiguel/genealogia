"use client";

/** One open question: what is known, which paper would settle it, and how the search is going. */
import Link from "next/link";
import { getDoc, type OpenQuestion } from "@/lib/genealogy/evidence";

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-0.5 sm:grid-cols-[9.5rem_1fr] sm:gap-4">
      <dt className="text-sm font-semibold text-slate-950 sm:pt-0.5">
        {label}
      </dt>
      <dd className="text-base leading-relaxed text-slate-800">{children}</dd>
    </div>
  );
}

export function DocLinks({ ids }: { ids: string[] }) {
  const docs = ids.map(getDoc).filter((d) => d !== undefined);
  if (docs.length === 0) return null;
  return (
    <ul className="mt-1.5 space-y-1">
      {docs.map((d) => (
        <li key={d.id}>
          <Link
            href={`/documentos#${d.id}`}
            className="inline-block py-1 text-base text-teal-800 underline underline-offset-4 hover:text-teal-950"
          >
            {d.titulo}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function QuestionCard({
  question: q,
  names,
}: {
  question: OpenQuestion;
  names: Record<string, string>;
}) {
  return (
    <article id={q.id} className="scroll-mt-20 py-6">
      <h3 className="font-serif text-xl font-semibold leading-snug text-slate-950 text-balance">
        {q.pregunta}
      </h3>
      <dl className="mt-3 space-y-3">
        {q.sabe && (
          <Row label="Lo que se sabe">
            {q.sabe}
            {q.docs && <DocLinks ids={q.docs} />}
          </Row>
        )}
        <Row label="El papel que falta">{q.papel}</Row>
        <Row label="Dónde buscarlo">{q.donde}</Row>
        <Row label="Cómo va">{q.estado}</Row>
      </dl>
      {q.pistas && q.pistas.length > 0 && (
        <details className="group mt-4 rounded-xl border border-slate-200 bg-white">
          <summary className="flex min-h-[48px] cursor-pointer items-center px-4 text-base font-semibold text-slate-900">
            {q.pistas.length === 1
              ? "La pista que hay"
              : `Las ${q.pistas.length} pistas que hay`}
            , sin probar
          </summary>
          <ul className="divide-y divide-slate-200 border-t border-slate-200">
            {q.pistas.map((h) => (
              <li
                key={h.titulo}
                className="space-y-1.5 px-4 py-4 text-base leading-relaxed text-slate-800"
              >
                <p className="font-serif text-lg font-semibold text-slate-950">
                  {h.titulo}
                </p>
                {h.favor && (
                  <p>
                    <strong className="font-semibold">A favor:</strong>{" "}
                    {h.favor}
                  </p>
                )}
                {h.contra && (
                  <p>
                    <strong className="font-semibold">En contra:</strong>{" "}
                    {h.contra}
                  </p>
                )}
                {h.personas && (
                  <p className="flex flex-wrap gap-x-4">
                    {h.personas.map((id) => (
                      <Link
                        key={id}
                        href={`/person/${id}`}
                        className="py-1 text-teal-800 underline underline-offset-4"
                      >
                        {names[id] ?? id}
                      </Link>
                    ))}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}
    </article>
  );
}
