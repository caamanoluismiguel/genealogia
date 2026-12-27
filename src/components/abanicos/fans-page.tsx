"use client";

/** Every ancestor fan in the tree by family, and the families that might join the main line. */
import { useMemo, useState } from "react";
import Link from "next/link";
import { ConnectionCard } from "./connection-card";
import { FanLegend, MiniFan } from "@/components/linea/fan-chart";
import {
  AMONG_OTHERS,
  CONNECTIONS,
  STRENGTH,
  WITH_LINE,
  type Connection,
} from "@/lib/genealogy/connections";
import {
  buildFanCatalogue,
  fullName,
  ZONES,
  type FanFamily,
  type FanLine,
} from "@/lib/genealogy/families";
import { buildPersonIndex } from "@/lib/genealogy/index-builder";
import { loadFamilyData } from "@/lib/data/loader";

const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

function LineLink({
  line,
  names,
}: {
  line: FanLine;
  names: Record<string, string>;
}) {
  const [first, ...rest] = line.siblings;
  return (
    <li>
      <Link
        href={`/linea?de=${first}`}
        className="flex h-full items-center gap-4 rounded-xl border border-slate-300 bg-white px-3 py-3 hover:border-teal-700 hover:bg-teal-50"
      >
        <span className="w-24 shrink-0">
          <MiniFan ancestry={line.ancestry} />
        </span>
        <span className="min-w-0">
          <span className="block text-base font-semibold leading-snug text-slate-950">
            {names[first]}
          </span>
          {rest.length > 0 && (
            <span className="block text-sm leading-snug text-slate-700">
              {rest.length === 1
                ? `y ${names[rest[0]]}`
                : `y ${rest.length} más`}
            </span>
          )}
          <span className="mt-0.5 block text-sm tabular-nums text-slate-700">
            {plural(line.known, "antepasado", "antepasados")} ·{" "}
            {plural(line.gaps, "hueco", "huecos")}
          </span>
        </span>
      </Link>
    </li>
  );
}

function FamilyBlock({
  family,
  names,
  maybe,
  open,
}: {
  family: FanFamily;
  names: Record<string, string>;
  maybe?: Connection;
  open: boolean;
}) {
  const tips = new Set(family.lines.map((l) => l.rootId));
  // A withheld name ("Hijo") says nothing out of its own line.
  const others = family.withFan.filter(
    (id) => !tips.has(id) && names[id].includes(" "),
  );
  return (
    <article className="py-5">
      <h3 className="font-serif text-xl font-semibold leading-snug text-slate-950 text-balance">
        {family.title}
      </h3>
      {maybe && (
        <a
          href={`#${maybe.id}`}
          className="mt-0.5 inline-flex min-h-[44px] items-center text-base font-semibold text-violet-800 underline decoration-dotted underline-offset-4"
        >
          Podría conectarse, sin probar
        </a>
      )}
      {family.lines.length > 0 && (
        <ul className="mt-2 grid gap-3 sm:grid-cols-2">
          {family.lines.map((l) => (
            <LineLink key={l.rootId} line={l} names={names} />
          ))}
        </ul>
      )}
      {others.length > 0 && (
        <details key={String(open)} open={open} className="mt-2">
          <summary className="flex min-h-[44px] cursor-pointer items-center text-base font-semibold text-teal-800">
            {family.lines.length === 0
              ? plural(others.length, "persona", "personas")
              : `Empezar desde otra persona (${others.length})`}
          </summary>
          <ul className="flex flex-wrap gap-x-5">
            {others.map((id) => (
              <li key={id}>
                <Link
                  href={`/linea?de=${id}`}
                  className="inline-flex min-h-[44px] items-center text-base text-teal-800 underline underline-offset-4 hover:text-teal-950"
                >
                  {names[id]}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      )}
    </article>
  );
}

export function FansPage() {
  const data = useMemo(() => loadFamilyData(), []);
  const index = useMemo(() => buildPersonIndex(data), [data]);
  const all = useMemo(() => buildFanCatalogue(index), [index]);
  const names = useMemo(
    () => Object.fromEntries(data.persons.map((p) => [p.id, fullName(p)])),
    [data],
  );
  const [query, setQuery] = useState("");

  const words = plain(query).split(/\s+/).filter(Boolean);
  const hit = (text: string) => words.every((w) => plain(text).includes(w));
  const families =
    words.length === 0
      ? all.families
      : all.families.flatMap((f) => {
          if (hit(f.title)) return [f];
          const withFan = f.withFan.filter((id) => hit(names[id]));
          const lines = f.lines.filter((l) =>
            l.siblings.some((id) => hit(names[id])),
          );
          return withFan.length > 0 ? [{ ...f, withFan, lines }] : [];
        });

  const maybeFor = (f: FanFamily) =>
    f.zone === "linea"
      ? undefined
      : CONNECTIONS.find((c) => c.abre && f.withFan.includes(c.abre));
  const alone = all.without.flat();

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-12 pt-6 md:px-6 md:pt-8">
      <h1 className="font-serif text-3xl font-semibold text-slate-950 text-balance">
        Todos los abanicos del árbol
      </h1>
      <p className="mt-2 max-w-prose text-base leading-relaxed text-slate-700">
        Son {all.lineCount} abanicos de {all.familyCount} familias. Cada uno
        llega hasta donde llegan los papeles, y lo que falta queda abierto.
      </p>
      <nav aria-label="En esta página" className="mt-3 flex flex-wrap gap-x-5">
        <a
          href="#conexiones"
          className="inline-flex min-h-[44px] items-center text-base font-semibold text-violet-800 underline underline-offset-4"
        >
          Las que podrían conectarse
        </a>
        <a
          href="#sin-abanico"
          className="inline-flex min-h-[44px] items-center text-base font-semibold text-teal-800 underline underline-offset-4"
        >
          Las que no tienen abanico
        </a>
        <Link
          href="/abanicos/relaciones"
          className="inline-flex min-h-[44px] items-center text-base font-semibold text-teal-800 underline underline-offset-4"
        >
          Ver cómo se relacionan
        </Link>
        <Link
          href="/linea"
          className="inline-flex min-h-[44px] items-center text-base font-semibold text-teal-800 underline underline-offset-4"
        >
          Volver a la línea directa
        </Link>
      </nav>

      <div className="mt-4 max-w-md">
        <label
          htmlFor="buscar-abanico"
          className="text-sm font-semibold text-slate-950"
        >
          Buscar un abanico por nombre
        </label>
        <input
          id="buscar-abanico"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Por ejemplo, Benjamín"
          className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-950 placeholder:text-slate-500 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/25"
        />
      </div>
      <div className="mt-5">
        <FanLegend />
      </div>

      {families.length === 0 && (
        <p className="mt-8 text-base text-slate-800" role="status">
          Nadie con ese nombre tiene abanico. Puede estar en el árbol sin padres
          conocidos.
        </p>
      )}
      {ZONES.map((z) => {
        const own = families.filter((f) => f.zone === z.id);
        if (own.length === 0) return null;
        return (
          <section key={z.id} className="mt-10">
            <h2 className="font-serif text-2xl font-semibold text-slate-950 text-balance">
              {z.title}
            </h2>
            <div className="divide-y divide-slate-200">
              {own.map((f) => (
                <FamilyBlock
                  key={f.key}
                  family={f}
                  names={names}
                  maybe={maybeFor(f)}
                  open={words.length > 0}
                />
              ))}
            </div>
          </section>
        );
      })}

      <section
        id="conexiones"
        className="mt-12 scroll-mt-16 rounded-2xl border-2 border-dashed border-violet-300 px-4 py-5 md:px-6"
      >
        <h2 className="font-serif text-2xl font-semibold text-slate-950 text-balance">
          Familias que podrían conectarse
        </h2>
        <p className="mt-2 max-w-prose text-base leading-relaxed text-slate-800">
          Son {CONNECTIONS.length} conexiones posibles con la línea de Manuel E.
          Caamaño. Ninguna está probada, y por eso el árbol no las une. Los
          puntos dicen cuánto hay a favor:
        </p>
        <ul className="mt-2 space-y-0.5 text-base text-slate-800">
          {(["indicio", "coincide", "apellido"] as const).map((s) => (
            <li key={s}>
              {plural(STRENGTH[s].level, "punto", "puntos")}:{" "}
              {STRENGTH[s].label.toLowerCase()}
              {s === "apellido" && ", o la tradición oral"}.
            </li>
          ))}
        </ul>
        {WITH_LINE.map((g) => (
          <div key={g.clase} className="mt-7">
            <h3 className="text-lg font-semibold text-violet-900">
              {g.titulo}
            </h3>
            <ul className="divide-y divide-slate-200">
              {g.lista.map((c) => (
                <ConnectionCard key={c.id} item={c} names={names} />
              ))}
            </ul>
          </div>
        ))}
        <details className="mt-4 border-t border-slate-200 pt-2">
          <summary className="flex min-h-[48px] cursor-pointer items-center text-lg font-semibold text-violet-900">
            Otras {AMONG_OTHERS.length} posibles, entre familias que no son de
            esta línea
          </summary>
          <ul className="divide-y divide-slate-200">
            {AMONG_OTHERS.map((c) => (
              <ConnectionCard key={c.id} item={c} names={names} />
            ))}
          </ul>
        </details>
      </section>

      <section id="sin-abanico" className="mt-12 scroll-mt-16">
        <h2 className="font-serif text-2xl font-semibold text-slate-950 text-balance">
          Sin abanico todavía
        </h2>
        <p className="mt-2 max-w-prose text-base leading-relaxed text-slate-800">
          De {alone.length} personas no se conoce ni al padre ni a la madre, y
          tampoco tienen hijos en el árbol. No hay abanico que dibujar hasta que
          aparezca un papel.
        </p>
        <details className="mt-1">
          <summary className="flex min-h-[48px] cursor-pointer items-center text-base font-semibold text-teal-800">
            Ver quiénes son
          </summary>
          <ul className="flex flex-wrap gap-x-5">
            {alone.map((id) => (
              <li key={id}>
                <Link
                  href={`/person/${id}`}
                  className="inline-flex min-h-[44px] items-center text-base text-teal-800 underline underline-offset-4 hover:text-teal-950"
                >
                  {names[id]}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </section>
    </div>
  );
}
