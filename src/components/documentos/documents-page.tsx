"use client";

/** Searchable catalogue of every document behind the tree. */
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DocCard, type PersonName } from "./doc-card";
import {
  DOCS,
  READ_IN_IMAGE,
  type DocGroup,
  type EvidenceDoc,
} from "@/lib/genealogy/evidence";

const GROUPS: { id: DocGroup; label: string }[] = [
  { id: "nacer", label: "Bautismos" },
  { id: "boda", label: "Bodas" },
  { id: "morir", label: "Entierros" },
  { id: "bienes", label: "Testamentos y bienes" },
  { id: "justicia", label: "Pleitos" },
  { id: "otros", label: "Otros" },
];

const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const chip = (on: boolean) =>
  `min-h-[44px] shrink-0 rounded-full border px-4 text-sm font-medium transition-colors ${
    on
      ? "border-slate-900 bg-slate-900 text-white"
      : "border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
  }`;

interface Props {
  names: Record<string, string>;
  /** Direct line of the family, oldest known ancestor included. */
  lineIds: string[];
}

export function DocumentsPage({ names, lineIds }: Props) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<DocGroup | null>(null);
  const [onlyLine, setOnlyLine] = useState(false);
  const [onlyRead, setOnlyRead] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const line = useMemo(() => new Set(lineIds), [lineIds]);
  const sorted = useMemo(
    () =>
      [...DOCS].sort((a, b) => {
        const k = (d: EvidenceDoc) =>
          d.orden ?? (d.escrita?.includes("XVIII") ? "1799" : "1500");
        return k(a).localeCompare(k(b)) || a.id.localeCompare(b.id);
      }),
    [],
  );
  const text = useMemo(
    () =>
      new Map(
        DOCS.map((d) => [
          d.id,
          plain(
            [
              d.titulo,
              d.texto,
              d.lugar,
              d.archivo,
              d.ref,
              d.escrita,
              d.anio,
              d.tipo,
              ...(d.personas ?? []).map((i) => names[i]),
            ].join(" "),
          ),
        ]),
      ),
    [names],
  );

  const found = useMemo(() => {
    const words = plain(query).split(/\s+/).filter(Boolean);
    return sorted.filter(
      (d) =>
        (!group || d.grupo === group) &&
        (!onlyRead || d.lectura === READ_IN_IMAGE) &&
        (!onlyLine || d.personas?.some((i) => line.has(i))) &&
        words.every((w) => text.get(d.id)!.includes(w)),
    );
  }, [sorted, query, group, onlyRead, onlyLine, line, text]);

  // A link like /documentos#D127 opens that document.
  useEffect(() => {
    const go = () => {
      const id = window.location.hash.slice(1);
      if (!DOCS.some((d) => d.id === id)) return;
      setQuery("");
      setGroup(null);
      setOnlyLine(false);
      setOnlyRead(false);
      setOpenId(id);
      requestAnimationFrame(() =>
        document.getElementById(id)?.scrollIntoView({ block: "start" }),
      );
    };
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);

  const people = (d: EvidenceDoc): PersonName[] =>
    (d.personas ?? []).map((id) => ({ id, name: names[id] ?? id }));

  const readCount = DOCS.filter((d) => d.lectura === READ_IN_IMAGE).length;
  const filtered = group || onlyLine || onlyRead || query;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-12 pt-6 md:px-6 md:pt-8">
      <h1 className="font-serif text-3xl font-semibold text-slate-950 text-balance">
        Documentos
      </h1>
      <p className="mt-2 max-w-prose text-base leading-relaxed text-slate-700">
        Los {DOCS.length} papeles que hay detrás del árbol, con lo que prueba
        cada uno y lo que no. {readCount} se leyeron en la fotografía del
        original.
      </p>

      <div className="mt-5">
        <label htmlFor="buscar-documento" className="sr-only">
          Buscar en los documentos
        </label>
        <input
          id="buscar-documento"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Nombre, pueblo, año o archivo"
          className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-950 placeholder:text-slate-500 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/25"
        />
      </div>

      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
        <button
          type="button"
          aria-pressed={onlyLine}
          onClick={() => setOnlyLine((v) => !v)}
          className={chip(onlyLine)}
        >
          Línea directa
        </button>
        <button
          type="button"
          aria-pressed={onlyRead}
          onClick={() => setOnlyRead((v) => !v)}
          className={chip(onlyRead)}
        >
          Leídos en la imagen
        </button>
        {GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            aria-pressed={group === g.id}
            onClick={() => setGroup((v) => (v === g.id ? null : g.id))}
            className={chip(group === g.id)}
          >
            {g.label}
          </button>
        ))}
      </div>

      <div
        className="mt-5 flex min-h-[44px] items-center justify-between gap-3 text-sm text-slate-700"
        aria-live="polite"
      >
        <p>
          {found.length === 1
            ? "1 documento"
            : `${found.length} documentos, del más antiguo al más nuevo`}
        </p>
        {filtered && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setGroup(null);
              setOnlyLine(false);
              setOnlyRead(false);
            }}
            className="min-h-[44px] shrink-0 font-semibold text-teal-800 underline underline-offset-4"
          >
            Ver todos
          </button>
        )}
      </div>

      {found.length > 0 ? (
        <div className="mt-1 space-y-3">
          {found.map((d) => (
            <DocCard
              key={d.id}
              doc={d}
              people={people(d)}
              open={openId === d.id}
              onToggle={() => setOpenId((v) => (v === d.id ? null : d.id))}
            />
          ))}
        </div>
      ) : (
        <p className="mt-2 rounded-xl border border-dashed border-slate-300 p-6 text-base text-slate-700">
          Ningún documento dice eso. Prueba con una sola palabra, o con otra
          forma del apellido: Camaño, Caamaño, Camano.
        </p>
      )}

      <section className="mt-10 border-t border-slate-200 pt-6 text-base leading-relaxed text-slate-700">
        <h2 className="font-serif text-xl font-semibold text-slate-950">
          Antes de citar uno
        </h2>
        <p className="mt-2 max-w-prose">
          Las lecturas las hizo un asistente de inteligencia artificial sobre la
          fotografía, y ningún paleógrafo las ha revisado. Abre el original y
          léelo. Los enlaces de FamilySearch piden una cuenta gratuita. El signo
          [?] marca una lectura dudosa.
        </p>
        <p className="mt-3">
          <Link
            href="/linea"
            className="font-semibold text-teal-800 underline underline-offset-4"
          >
            Ver qué papeles faltan en la línea directa
          </Link>
        </p>
      </section>
    </div>
  );
}
