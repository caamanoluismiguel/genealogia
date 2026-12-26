"use client";

/** Direct ancestry of one person: the fan, what is missing, and which paper would fill it. */
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { FanChart, FanLegend } from "./fan-chart";
import { DocLinks, QuestionCard } from "./question-card";
import {
  ancestorLabel,
  buildAncestry,
  generationLabel,
  type AncestorSlot,
} from "@/lib/genealogy/ancestry";
import {
  docsForPair,
  linkLevel,
  mayBeAlive,
  publicDates,
  QUESTIONS,
} from "@/lib/genealogy/evidence";
import { DEFAULT_ROOT } from "@/lib/genealogy/root";
import { searchPersons } from "@/lib/genealogy/search";
import { buildPersonIndex } from "@/lib/genealogy/index-builder";
import { loadFamilyData } from "@/lib/data/loader";
import type { Person } from "@/lib/genealogy/types";

const fullName = (p: Person) => `${p.firstName} ${p.lastName}`;

const buttonClass =
  "inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 text-base font-semibold text-slate-800 hover:bg-slate-100";

export function LinePage() {
  const data = useMemo(() => loadFamilyData(), []);
  const index = useMemo(() => buildPersonIndex(data), [data]);
  const [rootId, setRootId] = useState(DEFAULT_ROOT);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [query, setQuery] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);

  // /linea?de=p013 opens that person's ancestry.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("de");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (id && index.persons.has(id)) setRootId(id);
  }, [index]);

  const root = index.persons.get(rootId)!;
  const ancestry = useMemo(() => buildAncestry(rootId, index), [rootId, index]);
  const selected = ancestry.slots.find((s) => s.key === selectedKey) ?? null;
  const gaps = ancestry.slots.filter((s) => s.kind === "gap");

  const names = useMemo(
    () => Object.fromEntries(data.persons.map((p) => [p.id, fullName(p)])),
    [data],
  );

  const inLine = useMemo(
    () =>
      new Set([
        rootId,
        ...ancestry.slots.flatMap((s) => (s.personId ? [s.personId] : [])),
      ]),
    [ancestry, rootId],
  );
  // Questions about people in this line, holes first; the rest go apart.
  const [mine, others] = useMemo(() => {
    const a = QUESTIONS.filter((q) =>
      q.de ? inLine.has(q.de) : q.personas?.some((id) => inLine.has(id)),
    );
    const rank = (q: (typeof QUESTIONS)[number]) =>
      q.falta === "padres" ? 0 : q.falta === "lazo" ? 1 : 2;
    a.sort((x, y) => rank(x) - rank(y));
    return [a, QUESTIONS.filter((q) => !a.includes(q))];
  }, [inLine]);

  const results = query ? searchPersons(query, data.persons, 8) : [];

  function chooseRoot(id: string) {
    setRootId(id);
    setSelectedKey(null);
    setChoosing(false);
    setQuery("");
    const url = new URL(window.location.href);
    if (id === DEFAULT_ROOT) url.searchParams.delete("de");
    else url.searchParams.set("de", id);
    window.history.replaceState({}, "", url.toString());
  }

  function select(key: string) {
    setSelectedKey(key);
    // On a phone the answer sits below the fan: bring it into view only if it is hidden.
    requestAnimationFrame(() =>
      panelRef.current?.scrollIntoView({ block: "nearest" }),
    );
  }

  const last = ancestry.counts[ancestry.counts.length - 1];

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-12 pt-6 md:px-6 md:pt-8">
      <h1 className="font-serif text-3xl font-semibold text-slate-950 text-balance">
        De quién viene {root.firstName}
      </h1>
      <p className="mt-2 max-w-prose text-base leading-relaxed text-slate-700">
        {gaps.length > 0
          ? `Toca un nombre para ver con qué papel se une a la familia, o un hueco para ver qué falta. Hay ${gaps.length} ${gaps.length === 1 ? "hueco abierto" : "huecos abiertos"}.`
          : "Toca un nombre para ver con qué papel se une a la familia."}
      </p>

      <div className="mt-4">
        {choosing ? (
          <div className="max-w-md">
            <label
              htmlFor="elegir-persona"
              className="text-sm font-semibold text-slate-950"
            >
              Ver la línea de otra persona
            </label>
            <input
              id="elegir-persona"
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Escribe un nombre"
              className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-950 placeholder:text-slate-500 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/25"
            />
            <ul className="mt-1 divide-y divide-slate-100">
              {results.map(({ person }) => (
                <li key={person.id}>
                  <button
                    type="button"
                    onClick={() => chooseRoot(person.id)}
                    className="flex min-h-[48px] w-full items-baseline gap-2 px-2 py-2.5 text-left text-base text-slate-950 hover:bg-teal-50"
                  >
                    {fullName(person)}
                    <span className="text-sm text-slate-600">
                      {publicDates(person)}
                    </span>
                  </button>
                </li>
              ))}
              {query.length > 1 && results.length === 0 && (
                <li className="px-2 py-3 text-base text-slate-700">
                  No hay nadie con ese nombre en el árbol.
                </li>
              )}
            </ul>
            <button
              type="button"
              onClick={() => {
                setChoosing(false);
                setQuery("");
              }}
              className="min-h-[44px] text-base font-semibold text-teal-800 underline underline-offset-4"
            >
              Cerrar
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setChoosing(true)}
              className={buttonClass}
            >
              Ver la de otra persona
            </button>
            {rootId !== DEFAULT_ROOT && (
              <button
                type="button"
                onClick={() => chooseRoot(DEFAULT_ROOT)}
                className={buttonClass}
              >
                Volver a {index.persons.get(DEFAULT_ROOT)!.firstName}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-6">
        <FanChart
          key={rootId}
          ancestry={ancestry}
          root={root}
          persons={index.persons}
          selectedKey={selectedKey}
          onSelect={select}
        />
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
        {ancestry.counts.map((c) => (
          <div key={c.generation}>
            <dt className="text-sm text-slate-700">
              {generationLabel(c.generation)}
            </dt>
            <dd className="font-serif text-xl font-semibold tabular-nums text-slate-950">
              {c.known} de {c.total}
            </dd>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-amber-100">
              <div
                className="h-full bg-teal-700"
                style={{ width: `${(100 * c.known) / c.total}%` }}
              />
            </div>
          </div>
        ))}
      </dl>
      {last.known === 0 && (
        <p className="mt-3 text-base text-slate-700">
          El árbol todavía no tiene a sus padres.
        </p>
      )}

      <div ref={panelRef} className="mt-6 scroll-mb-20" aria-live="polite">
        {selected && (
          <SlotPanel
            slot={selected}
            persons={index.persons}
            names={names}
            onRoot={chooseRoot}
          />
        )}
      </div>

      <div className="mt-6">
        <FanLegend />
      </div>

      {mine.length > 0 && (
        <section className="mt-10">
          <h2 className="font-serif text-2xl font-semibold text-slate-950 text-balance">
            Lo que falta para cerrar esta línea
          </h2>
          <div className="divide-y divide-slate-200">
            {mine.map((q) => (
              <QuestionCard key={q.id} question={q} names={names} />
            ))}
          </div>
          <div className="rounded-xl bg-teal-50 px-4 py-4 text-base leading-relaxed text-slate-800">
            <p className="font-semibold text-slate-950">
              ¿Tienes uno de estos papeles en la casa?
            </p>
            <p className="mt-1">
              Un registro civil, una partida de bautismo o una foto con nombres
              por detrás pueden cerrar un hueco.
            </p>
            <Link
              href="/add"
              className="mt-3 inline-flex min-h-[48px] items-center rounded-lg bg-teal-700 px-5 font-semibold text-white hover:bg-teal-800"
            >
              Contar lo que sé
            </Link>
          </div>
        </section>
      )}

      {others.length > 0 && (
        <details className="mt-8 border-t border-slate-200 pt-4">
          <summary className="flex min-h-[48px] cursor-pointer items-center text-lg font-semibold text-slate-950">
            Otras {others.length} preguntas abiertas del árbol
          </summary>
          <div className="divide-y divide-slate-200">
            {others.map((q) => (
              <QuestionCard key={q.id} question={q} names={names} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

export function SlotPanel({
  slot,
  persons,
  names,
  onRoot,
}: {
  slot: AncestorSlot;
  persons: Map<string, Person>;
  names: Record<string, string>;
  onRoot: (id: string) => void;
}) {
  const child = persons.get(slot.childId)!;
  const boxClass =
    "rounded-xl border border-slate-300 bg-white px-4 py-4 md:px-5";

  if (slot.kind === "gap") {
    const q = QUESTIONS.find(
      (x) => x.falta === "padres" && x.de === slot.childId,
    );
    const what =
      slot.missing === "padres"
        ? "los padres"
        : slot.missing === "padre"
          ? "el padre"
          : "la madre";
    return (
      <div className={boxClass}>
        <h2 className="font-serif text-2xl font-semibold leading-snug text-slate-950">
          No sabemos quién{slot.missing === "padres" ? "es fueron" : " fue"}{" "}
          {what} de {fullName(child)}
        </h2>
        {q ? (
          <>
            {q.sabe && (
              <p className="mt-2 text-base leading-relaxed text-slate-800">
                {q.sabe}
              </p>
            )}
            <p className="mt-2 text-base leading-relaxed text-slate-800">
              <strong className="font-semibold">El papel que falta:</strong>{" "}
              {q.papel}
            </p>
            <a
              href={`#${q.id}`}
              className="mt-3 inline-flex min-h-[44px] items-center text-base font-semibold text-teal-800 underline underline-offset-4"
            >
              Ver dónde se está buscando
            </a>
          </>
        ) : (
          <p className="mt-2 text-base leading-relaxed text-slate-800">
            Ningún documento leído lo dice. Lo primero que se busca es su
            bautismo o su matrimonio.
          </p>
        )}
      </div>
    );
  }

  const person = persons.get(slot.personId!)!;
  const level = linkLevel(slot.familyId);
  const docs = docsForPair(person.id, child.id);
  const weak = QUESTIONS.find((x) => x.falta === "lazo" && x.de === person.id);
  const female = person.gender === "female";

  return (
    <div className={boxClass}>
      <p className="text-sm text-slate-700">
        {ancestorLabel(slot.generation, female)}
        {publicDates(person) && ` · ${publicDates(person)}`}
      </p>
      <h2 className="font-serif text-2xl font-semibold leading-snug text-slate-950">
        {fullName(person)}
      </h2>
      <div className="mt-2 text-base leading-relaxed text-slate-800">
        {docs.length > 0 && level !== "sin" ? (
          <>
            <p>
              {docs.length === 1
                ? `Un documento ${female ? "la" : "lo"} nombra`
                : `${docs.length} documentos ${female ? "la" : "lo"} nombran`}{" "}
              junto a {names[child.id]}:
            </p>
            <DocLinks ids={docs.map((d) => d.id)} />
          </>
        ) : level === "sin" ? (
          <p>
            {weak?.sabe ??
              (mayBeAlive(child)
                ? "Lo dice la familia. Todavía no hay un papel en este archivo."
                : `Ningún documento leído dice que ${female ? "fuera la madre" : "fuera el padre"} de ${names[child.id]}.`)}
          </p>
        ) : (
          <p>
            La unión con {names[child.id]} se apoya en un índice, un catálogo o
            un libro. El original no se ha leído.
          </p>
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href={`/person/${person.id}`} className={buttonClass}>
          Abrir la ficha
        </Link>
        <button
          type="button"
          onClick={() => onRoot(person.id)}
          className={buttonClass}
        >
          Ver su línea
        </button>
      </div>
    </div>
  );
}
