"use client";

/** What joins two fans, in words, with the people in between and how solid each step is. */
import Link from "next/link";
import { ConnectionCard } from "./connection-card";
import { MiniFan } from "@/components/linea/fan-chart";
import {
  ancestorLabel,
  buildAncestry,
  generationLabel,
} from "@/lib/genealogy/ancestry";
import { fullName } from "@/lib/genealogy/families";
import {
  DEDUCED,
  type ChainStep,
  type Relation,
} from "@/lib/genealogy/relations";
import type { PersonIndex } from "@/lib/genealogy/types";

const list = (items: string[]) =>
  items.length < 2
    ? (items[0] ?? "")
    : `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;

const LINE = {
  leido: "border-solid border-teal-700",
  indirecto: "border-solid border-teal-400",
  sin: "border-dashed border-slate-500",
} as const;

const LEVEL_TEXT = {
  leido: "con documento leído",
  indirecto: "con índice, transcripción automática o libro",
  sin: "sin documento",
} as const;

function Fan({
  id,
  index,
  shared,
}: {
  id: string;
  index: PersonIndex;
  shared: Set<string>;
}) {
  const p = index.persons.get(id)!;
  return (
    <figure className="min-w-0">
      <MiniFan ancestry={buildAncestry(id, index)} shared={shared} />
      <figcaption className="mt-1.5 text-center text-base font-semibold leading-snug text-slate-950">
        <Link
          href={`/linea?de=${id}`}
          className="inline-block py-1 underline underline-offset-4 hover:text-teal-900"
        >
          {fullName(p)}
        </Link>
      </figcaption>
    </figure>
  );
}

function Chain({ chain, index }: { chain: ChainStep[]; index: PersonIndex }) {
  const name = (id: string) => fullName(index.persons.get(id)!);
  const female = (id: string) => index.persons.get(id)!.gender === "female";
  const role = (s: ChainStep) => {
    const word = {
      padre: ["su padre", "su madre"],
      hijo: ["su hijo", "su hija"],
      pareja: ["su pareja", "su pareja"],
    }[s.kind!][female(s.id) ? 1 : 0];
    return `${word}, ${LEVEL_TEXT[s.level!]}`;
  };
  return (
    <ol className="mt-2">
      {chain.map((s, i) => (
        <li key={`${s.id}-${i}`}>
          {i > 0 && (
            <div
              className={`ml-2 border-l-4 py-1 pl-4 text-sm text-slate-700 ${LINE[s.level!]}`}
            >
              {role(s)}
            </div>
          )}
          <Link
            href={`/person/${s.id}`}
            className="inline-flex min-h-[40px] items-center text-base font-semibold text-slate-950 underline decoration-slate-300 underline-offset-4 hover:decoration-teal-700"
          >
            {name(s.id)}
          </Link>
        </li>
      ))}
    </ol>
  );
}

export function RelationPanel({
  a,
  b,
  relation: r,
  index,
}: {
  a: string;
  b: string;
  relation: Relation;
  index: PersonIndex;
}) {
  const name = (id: string) => fullName(index.persons.get(id)!);
  const names = Object.fromEntries(
    [...index.persons.values()].map((p) => [p.id, fullName(p)]),
  );
  const far = (generation: number, female: boolean, of: string) =>
    generation <= 5
      ? `${ancestorLabel(generation, female).toLowerCase()} de ${name(of)}`
      : `en la ${generationLabel(generation)} de ${name(of)}`;

  const direct = r.nearest.find((n) => n.fromA === 0 || n.fromB === 0);
  const couples = r.chain.filter((s) => s.kind === "pareja");
  const title = {
    misma: "Es el mismo abanico",
    comparten: direct
      ? `${name(direct.id)} ya está en el otro abanico`
      : `Comparten a ${list(r.nearest.map((n) => name(n.id)))}`,
    familia: "Son de la misma familia por un matrimonio",
    posible: "Podrían conectarse, sin probar",
    nada: r.tradition
      ? "La tradición las unía, los papeles no"
      : "Nada las une en el árbol",
  }[r.kind];
  const steps = (["leido", "indirecto", "sin"] as const)
    .filter((k) => r.levels[k] > 0)
    .map((k) => `${r.levels[k]} ${LEVEL_TEXT[k]}`);

  return (
    <div
      className={`rounded-2xl border-2 bg-white px-4 py-5 md:px-6 ${
        r.kind === "posible"
          ? "border-dashed border-violet-500"
          : r.kind === "nada" || r.kind === "misma"
            ? "border-slate-300"
            : r.sameWoman || r.levels.sin > 0
              ? "border-dashed border-teal-700"
              : "border-teal-700"
      }`}
    >
      <h2 className="font-serif text-2xl font-semibold leading-snug text-slate-950 text-balance">
        {title}
      </h2>

      {r.kind !== "misma" && (
        <div className="mt-4 grid grid-cols-2 gap-4 sm:gap-8">
          <Fan id={a} index={index} shared={r.shared} />
          <Fan id={b} index={index} shared={r.shared} />
        </div>
      )}
      {r.kind === "comparten" && (
        <>
          <p className="mt-3 text-sm text-slate-700">
            Los que están en los dos abanicos van con borde oscuro.
          </p>
          {!direct && (
            <ul className="mt-2 max-w-prose space-y-1 text-base leading-relaxed text-slate-800">
              {r.nearest.map((n) => {
                const f = index.persons.get(n.id)!.gender === "female";
                return (
                  <li key={n.id}>
                    <strong className="font-semibold">{name(n.id)}:</strong>{" "}
                    {far(n.fromA, f, a)} y {far(n.fromB, f, b)}.
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
      {r.kind === "familia" && couples.length > 0 && (
        <p className="mt-3 max-w-prose text-base leading-relaxed text-slate-800">
          No se les conoce un antepasado en común. Los une la pareja de{" "}
          {list(
            couples.map(
              (s) =>
                `${name(r.chain[r.chain.indexOf(s) - 1].id)} y ${name(s.id)}`,
            ),
          )}
          .
        </p>
      )}
      {r.kind === "nada" && (
        <p className="mt-3 max-w-prose text-base leading-relaxed text-slate-800">
          {r.tradition
            ? "La familia contaba que José Tomás Caamaño era el origen de esta línea. La boda de Benjamín, en 1889, nombra a otro padre: Manuel E. Caamaño."
            : r.bothMaybe
              ? "No hay un papel que las junte. Las dos podrían conectarse con la línea de Manuel E. Caamaño, cada una por su lado y sin probar."
              : "No hay un papel que las junte ni una pista escrita. Llevar el mismo apellido no basta."}
        </p>
      )}

      {r.chain.length > 1 && (
        <p className="mt-3 max-w-prose text-base leading-relaxed text-slate-800">
          Entre los dos hay{" "}
          {r.chain.length === 2 ? "una unión" : `${r.chain.length - 1} uniones`}
          : {list(steps)}.
        </p>
      )}
      {r.sameWoman && (
        <p className="mt-4 max-w-prose rounded-xl border-2 border-dashed border-teal-700 px-4 py-3 text-base leading-relaxed text-slate-900">
          <strong className="font-semibold">Muy probable.</strong>{" "}
          {DEDUCED.text}
        </p>
      )}
      {r.chain.length > 1 && (
        <details open={r.chain.length < 8} className="mt-4">
          <summary className="flex min-h-[44px] cursor-pointer items-center text-base font-semibold text-teal-800">
            El camino, persona por persona
          </summary>
          <Chain chain={r.chain} index={index} />
        </details>
      )}

      {r.possible.length > 0 && (
        <div className={r.kind === "posible" ? "" : "mt-5"}>
          {r.kind !== "posible" && (
            <p className="text-base font-semibold text-violet-900">
              Podría haber otro lazo, sin probar
            </p>
          )}
          <ul className="divide-y divide-slate-200">
            {r.possible.map((c) => (
              <ConnectionCard key={c.id} item={c} names={names} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
