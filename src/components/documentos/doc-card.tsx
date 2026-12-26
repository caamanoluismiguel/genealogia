"use client";

/** One document: what it says, what it proves, what it does not, and how to check it. */
import { useState } from "react";
import Link from "next/link";
import {
  citation,
  docDate,
  READ_IN_IMAGE,
  type EvidenceDoc,
} from "@/lib/genealogy/evidence";

export interface PersonName {
  id: string;
  name: string;
}

export function ReadingChip({ lectura }: { lectura: string }) {
  const read = lectura === READ_IN_IMAGE;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
        read
          ? "bg-teal-700 text-white"
          : "border border-dashed border-slate-400 bg-white text-slate-700"
      }`}
    >
      {lectura}
    </span>
  );
}

/** FamilySearch 3:1 links open the photographed page; 1:1 links open an index card. */
function linkLabel(url: string): string {
  if (url.includes("/ark:/61903/3:1:")) return "Ver la imagen";
  if (url.includes("/ark:/61903/1:1:")) return "Ver la ficha del índice";
  return "Ver la fuente";
}

export function DocCard({
  doc,
  people,
  open,
  onToggle,
}: {
  doc: EvidenceDoc;
  people: PersonName[];
  open: boolean;
  onToggle: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(citation(doc));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable: the reference is on screen to copy by hand.
    }
  }

  return (
    <article
      id={doc.id}
      className={`scroll-mt-20 rounded-xl border bg-white ${open ? "border-teal-600" : "border-slate-200"}`}
    >
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex w-full flex-col items-start gap-1.5 px-4 py-3.5 text-left"
        >
          <span className="text-sm text-slate-600">
            {docDate(doc)}
            {doc.lugar ? ` · ${doc.lugar}` : ""}
          </span>
          <span className="font-serif text-lg font-semibold leading-snug text-slate-950">
            {doc.titulo}
          </span>
          <ReadingChip lectura={doc.lectura} />
        </button>
      </h3>

      {open && (
        <div className="space-y-4 border-t border-slate-200 px-4 py-4 text-base leading-relaxed text-slate-800">
          {doc.texto && (
            <section>
              <h4 className="text-sm font-semibold text-slate-950">
                {doc.lectura === READ_IN_IMAGE ? "Qué dice" : "Resumen"}
              </h4>
              <p className="mt-1 break-words">{doc.texto}</p>
            </section>
          )}
          {doc.prueba && (
            <section>
              <h4 className="text-sm font-semibold text-slate-950">
                Qué prueba
              </h4>
              <p className="mt-1">{doc.prueba}</p>
            </section>
          )}
          {doc.cuidado && (
            <section>
              <h4 className="text-sm font-semibold text-slate-950">
                Qué no prueba
              </h4>
              <p className="mt-1">{doc.cuidado}</p>
            </section>
          )}
          {people.length > 0 && (
            <section>
              <h4 className="text-sm font-semibold text-slate-950">
                A quién nombra
              </h4>
              <ul className="mt-2 flex flex-wrap gap-2">
                {people.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/person/${p.id}`}
                      className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-900 hover:border-teal-600 hover:bg-teal-50"
                    >
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className="rounded-lg bg-slate-50 px-3 py-3 text-sm">
            <h4 className="font-semibold text-slate-950">Dónde está</h4>
            <p className="mt-1">{doc.archivo}</p>
            {doc.ref && <p>{doc.ref}</p>}
            {doc.confianza && (
              <p className="mt-1 text-slate-600">
                Confianza en la lectura: {doc.confianza.toLowerCase()}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {doc.enlaces?.map((url, i) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-700 px-4 font-semibold text-white hover:bg-teal-800"
                >
                  {linkLabel(url)}
                  {doc.enlaces!.length > 1 ? ` ${i + 1}` : ""}
                </a>
              ))}
              <button
                type="button"
                onClick={copy}
                className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 font-semibold text-slate-800 hover:bg-slate-100"
              >
                {copied ? "Cita copiada" : "Copiar la cita"}
              </button>
            </div>
          </section>
        </div>
      )}
    </article>
  );
}
