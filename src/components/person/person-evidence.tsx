/**
 * What backs this person, which documents name them and what is still unknown.
 * Server component: only this person's documents reach the page.
 */
import Link from "next/link";
import {
  BACKING_HELP,
  backingFor,
  docDate,
  docsFor,
  linkLevel,
  machineRead,
  questionsFor,
  undocumented,
  type LinkLevel,
} from "@/lib/genealogy/evidence";
import { hasKnownParent } from "@/lib/genealogy/ancestry";
import type { PersonIndex } from "@/lib/genealogy/types";
import { ReadingChip } from "@/components/documentos/doc-card";

const PARENT_LINK: Record<LinkLevel, string> = {
  leido: "Hay un documento leído que lo une a sus padres.",
  indirecto:
    "La unión se apoya en un índice, un catálogo o un libro. El original no se ha leído.",
  sin: "Ningún documento leído lo une a los padres que tiene en el árbol.",
};

export function PersonEvidence({
  personId,
  index,
}: {
  personId: string;
  index: PersonIndex;
}) {
  const backing = backingFor(personId);
  const docs = docsFor(personId);
  const questions = questionsFor(personId);
  const familyId = index.childIn.get(personId);
  const person = index.persons.get(personId)!;
  if (!backing && docs.length === 0 && questions.length === 0) return null;
  const female = person.gender === "female";
  const byMachine = machineRead(familyId, personId);
  const noDoc = undocumented(familyId, personId);
  const parentLink = byMachine
    ? "Una máquina leyó el documento que lo une a sus padres y nadie lo ha confirmado."
    : PARENT_LINK[linkLevel(familyId, personId)];

  return (
    <section className="mt-6">
      {(backing || noDoc) && (
        <dl className="grid gap-4 rounded-xl border border-slate-300 bg-white px-5 py-4 text-base text-slate-800 sm:grid-cols-2">
          {backing && (
            <div>
              <dt className="text-sm text-slate-600">
                Qué respalda a esta persona
              </dt>
              <dd className="font-semibold text-slate-950">{backing}</dd>
              {BACKING_HELP[backing] && (
                <dd className="mt-0.5 text-sm leading-relaxed text-slate-700">
                  {BACKING_HELP[backing]}
                </dd>
              )}
            </div>
          )}
          <div>
            <dt className="text-sm text-slate-600">La unión con sus padres</dt>
            <dd className="font-semibold text-slate-950">
              {!familyId
                ? "Sin padres en el árbol"
                : {
                    leido: "Con documento leído",
                    indirecto: byMachine
                      ? "Solo transcripción automática"
                      : "Con índice, catálogo o libro",
                    sin: noDoc?.label ?? "Sin documento",
                  }[linkLevel(familyId, personId)]}
            </dd>
            {familyId && (
              <dd className="mt-0.5 text-sm leading-relaxed text-slate-700">
                {female ? parentLink.replace("lo une", "la une") : parentLink}
              </dd>
            )}
          </div>
        </dl>
      )}

      {docs.length > 0 && (
        <div className="mt-6">
          <h2 className="font-serif text-xl font-semibold text-slate-950">
            {docs.length === 1
              ? `El documento que ${female ? "la" : "lo"} nombra`
              : `Los ${docs.length} documentos que ${female ? "la" : "lo"} nombran`}
          </h2>
          <ul className="mt-2 divide-y divide-slate-200 border-y border-slate-200">
            {docs.map((d) => (
              <li key={d.id}>
                <Link
                  href={`/documentos#${d.id}`}
                  className="block py-3 hover:bg-slate-50"
                >
                  <span className="block text-sm text-slate-600">
                    {docDate(d)}
                    {d.lugar ? ` · ${d.lugar}` : ""}
                  </span>
                  <span className="mt-0.5 block text-base font-semibold leading-snug text-slate-950 underline decoration-slate-300 underline-offset-4">
                    {d.titulo}
                  </span>
                  <span className="mt-1.5 block">
                    <ReadingChip lectura={d.lectura} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {questions.length > 0 && (
        <div className="mt-6 rounded-xl border border-dashed border-amber-700 bg-amber-50 px-5 py-4">
          <h2 className="font-serif text-xl font-semibold text-slate-950">
            Lo que falta saber
          </h2>
          <ul className="mt-2 space-y-3">
            {questions.map((q) => (
              <li
                key={q.id}
                className="text-base leading-relaxed text-slate-800"
              >
                <p className="font-semibold text-slate-950">{q.pregunta}</p>
                <p>{q.papel}</p>
              </li>
            ))}
          </ul>
          {/* With a known parent, the fan button above goes to the same page. */}
          {!hasKnownParent(personId, index) && (
            <Link
              href={`/linea?de=${personId}`}
              className="mt-3 inline-flex min-h-[44px] items-center font-semibold text-teal-900 underline underline-offset-4"
            >
              Ver su línea y dónde se está buscando
            </Link>
          )}
        </div>
      )}
    </section>
  );
}

const URL_PATTERN = /(https?:\/\/[^\s)»"',;]+)/g;

/** Working notes, folded when long, with links that can be tapped. */
export function ResearchNotes({ notes }: { notes: string }) {
  const body = notes.split(URL_PATTERN).map((part, i) =>
    i % 2 === 1 ? (
      <a
        key={i}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-teal-800 underline underline-offset-2"
      >
        {part.includes("familysearch.org")
          ? "ver en FamilySearch"
          : "ver la fuente"}
      </a>
    ) : (
      part
    ),
  );
  const text = (
    <p className="text-base leading-relaxed break-words text-slate-800">
      {body}
    </p>
  );
  if (notes.length <= 280) {
    return (
      <section className="rounded-xl border border-slate-200 bg-slate-50/60 p-5">
        <h2 className="mb-2 font-serif text-base font-semibold text-slate-800">
          Notas
        </h2>
        {text}
      </section>
    );
  }
  return (
    <details className="rounded-xl border border-slate-200 bg-slate-50/60">
      <summary className="flex min-h-[52px] cursor-pointer items-center px-5 font-serif text-base font-semibold text-slate-800">
        Notas de la investigación
      </summary>
      <div className="px-5 pb-5">{text}</div>
    </details>
  );
}
