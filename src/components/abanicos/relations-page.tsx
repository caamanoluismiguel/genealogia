"use client";

/** Two fans side by side, and a map of every family with what joins it to the rest. */
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { RelationPanel } from "./relation-panel";
import { MiniFan } from "@/components/linea/fan-chart";
import { buildAncestry } from "@/lib/genealogy/ancestry";
import {
  STRENGTH,
  WITH_LINE,
  type Connection,
} from "@/lib/genealogy/connections";
import {
  buildFanCatalogue,
  fullName,
  ZONES,
  type FanFamily,
} from "@/lib/genealogy/families";
import { buildPersonIndex } from "@/lib/genealogy/index-builder";
import { relate } from "@/lib/genealogy/relations";
import { DEFAULT_ROOT } from "@/lib/genealogy/root";
import type { PersonIndex } from "@/lib/genealogy/types";
import { loadFamilyData } from "@/lib/data/loader";

const DEFAULT_OTHER = "p047";
/** First hint to try Manuel E. with: it hangs from Trinidad's side of the diagram. */
const ON_DIAGRAM = "encarnacion";

function Node({
  id,
  label,
  note,
  index,
  picked,
  onPick,
  tone = "teal",
}: {
  id: string;
  label: string;
  note?: string;
  index: PersonIndex;
  picked: boolean;
  onPick: (id: string) => void;
  tone?: "teal" | "weak" | "violet" | "slate";
}) {
  const edge = {
    teal: "border-teal-700",
    weak: "border-dashed border-slate-500",
    violet: "border-dashed border-violet-500",
    slate: "border-slate-300",
  }[tone];
  return (
    <button
      type="button"
      onClick={() => onPick(id)}
      aria-pressed={picked}
      className={`flex h-full w-full min-w-0 flex-col items-center rounded-xl border-2 bg-white px-2 py-2.5 text-center hover:bg-slate-50 ${edge} ${picked ? "ring-4 ring-slate-900" : ""}`}
    >
      <span className="block w-full max-w-24">
        <MiniFan ancestry={buildAncestry(id, index)} />
      </span>
      <span className="mt-1.5 text-sm font-semibold leading-snug text-slate-950">
        {label}
      </span>
      {note && (
        <span className="text-sm leading-snug text-slate-700">{note}</span>
      )}
    </button>
  );
}

function Box({
  x,
  y,
  w = 98,
  lines,
  h = 56,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  lines: string[];
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="6"
        fill="#ffffff"
        stroke="#0f766e"
        strokeWidth="1.8"
      />
      {lines.map((t, i) => (
        <text
          key={t}
          x={x + w / 2}
          y={y + h / 2 + 4 + (i - (lines.length - 1) / 2) * 15.5}
          textAnchor="middle"
          fontSize="12"
          fontWeight="600"
          fill="#0f172a"
        >
          {t}
        </text>
      ))}
    </g>
  );
}

const SOLID = { stroke: "#0f766e", strokeWidth: 2.5, fill: "none" };
const PROBABLE = { ...SOLID, strokeDasharray: "9 5" };
const LOOSE = {
  stroke: "#64748b",
  strokeWidth: 2.5,
  strokeDasharray: "4 4",
  fill: "none",
};
const POSSIBLE = {
  stroke: "#6d28d9",
  strokeWidth: 2.5,
  strokeDasharray: "2 5",
  strokeLinecap: "round" as const,
  fill: "none",
};

/** The couples that hold the big family together. Links here are the tree's own (see the test). */
export function Trunk() {
  return (
    <svg
      viewBox="0 0 340 258"
      className="block w-full"
      role="img"
      aria-label="Manuel E. Caamaño y Faustina Reales son los padres de Benjamín. Faustina Reales, muy probablemente la misma, y Pedro Pablo Rangel son los padres de Rudesinda. Trinidad Caamaño y Damiana Soto son los padres de Miguel, esposo de Rudesinda. José Encarnación y María Pantaleona son los padres de Trinidad y podrían serlo de Manuel E., sin probar."
    >
      <path d="M288 62V96" {...SOLID} />
      <path d="M238 32H52V96" {...POSSIBLE} />
      <text x="62" y="24" fontSize="12.5" fontWeight="600" fill="#5b21b6">
        ¿Padres de Manuel E.?
      </text>
      <path d="M102 124H132" {...PROBABLE} strokeDasharray="7 4" />
      <path d="M117 130V158" stroke="#115e59" strokeWidth="1" />
      <text
        x="117"
        y="172"
        textAnchor="middle"
        fontSize="12.5"
        fontWeight="600"
        fill="#115e59"
      >
        ¿la misma?
      </text>
      <path d="M52 152V212" {...SOLID} />
      <path d="M181 152V186H238V212" {...SOLID} />
      <path d="M288 152V186H238" {...SOLID} />
      <Box x={238} y={6} lines={["José", "Encarnación y", "Pantaleona"]} />
      <Box x={4} y={96} lines={["Manuel E.", "y Faustina", "Reales"]} />
      <Box
        x={132}
        y={96}
        lines={["Faustina", "Reales y Pedro", "Pablo Rangel"]}
      />
      <Box x={238} y={96} lines={["Trinidad", "y Damiana", "Soto"]} />
      <Box x={4} y={212} w={112} h={44} lines={["Benjamín", "y Dominga"]} />
      <Box
        x={136}
        y={212}
        w={200}
        h={44}
        lines={["Rudesinda Rangel", "y Miguel Caamaño Soto"]}
      />
    </svg>
  );
}

export function RelationsPage() {
  const data = useMemo(() => loadFamilyData(), []);
  const index = useMemo(() => buildPersonIndex(data), [data]);
  const all = useMemo(() => buildFanCatalogue(index), [index]);
  const [a, setA] = useState(DEFAULT_ROOT);
  const [b, setB] = useState(DEFAULT_OTHER);
  const panelRef = useRef<HTMLDivElement>(null);

  // /abanicos/relaciones?a=p151&b=fs022 opens that pair.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const known = (id: string | null): id is string =>
      id !== null && index.childIn.has(id) && index.persons.has(id);
    const [x, y] = [q.get("a"), q.get("b")];
    /* eslint-disable react-hooks/set-state-in-effect */
    if (known(x)) setA(x);
    if (known(y)) setB(y);
    else if (x === DEFAULT_OTHER) setB(DEFAULT_ROOT);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [index]);

  const relation = useMemo(() => relate(index, a, b), [index, a, b]);
  const name = (id: string) => fullName(index.persons.get(id)!);

  function choose(nextA: string, nextB: string, jump = false) {
    setA(nextA);
    setB(nextB);
    const url = new URL(window.location.href);
    url.searchParams.set("a", nextA);
    url.searchParams.set("b", nextB);
    window.history.replaceState({}, "", url.toString());
    if (jump)
      requestAnimationFrame(() =>
        panelRef.current?.scrollIntoView({ block: "start" }),
      );
  }
  const pick = (id: string) => choose(a, id, true);

  const main = all.families.filter((f) => f.zone === "linea");
  const listed = new Set(
    all.families.flatMap((f) => f.lines.map((l) => l.rootId)),
  );
  const options = (current: string) => (
    <>
      {!listed.has(current) && <option value={current}>{name(current)}</option>}
      {all.families
        .filter((f) => f.lines.length > 0)
        .map((f) => (
          <optgroup key={f.key} label={f.title}>
            {f.lines.map((l) => (
              <option key={l.rootId} value={l.rootId}>
                {name(l.rootId)}
                {l.siblings.length > 1 && ` y ${l.siblings.length - 1} más`}
              </option>
            ))}
          </optgroup>
        ))}
    </>
  );
  const selectClass =
    "mt-1.5 h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-950 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/25";

  // Undocumented steps between the couple on the diagram and each fan.
  const branch = (f: FanFamily | undefined, anchor: string) =>
    f?.lines.map((l) => {
      const { levels, chain } = relate(index, anchor, l.rootId);
      const loose = levels.sin;
      const proof =
        loose === 0
          ? chain.some((s) => s.machine)
            ? "Todo con documento, índice o transcripción automática"
            : "Todo con documento o índice"
          : `${loose} ${loose === 1 ? "unión" : "uniones"} sin documento`;
      return (
        // The wrapper keeps the card from taking the height of the whole column.
        <div key={l.rootId}>
          <Node
            id={l.rootId}
            label={
              name(l.rootId) +
              (l.siblings.length > 1 ? ` y ${l.siblings.length - 1} más` : "")
            }
            note={proof}
            index={index}
            picked={l.rootId === a || l.rootId === b}
            onPick={pick}
            tone={loose === 0 ? "teal" : "weak"}
          />
        </div>
      );
    });

  const maybe = WITH_LINE.map((g) => ({
    ...g,
    lista: g.lista.filter((c) => c.id !== ON_DIAGRAM),
  }));
  const tied = new Set(
    WITH_LINE.flatMap((g) => g.lista).flatMap((c) => (c.abre ? [c.abre] : [])),
  );
  const alone = all.families.filter(
    (f) => f.zone !== "linea" && !f.withFan.some((id) => tied.has(id)),
  );

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-12 pt-6 md:px-6 md:pt-8">
      <h1 className="font-serif text-3xl font-semibold text-slate-950 text-balance">
        Cómo se relacionan los abanicos
      </h1>
      <p className="mt-2 max-w-prose text-base leading-relaxed text-slate-700">
        Escoge dos, o toca uno en el mapa de abajo, y mira qué los une.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-slate-950">
          Este abanico
          <select
            value={a}
            onChange={(e) => choose(e.target.value, b)}
            className={selectClass}
          >
            {options(a)}
          </select>
        </label>
        <label className="text-sm font-semibold text-slate-950">
          Con este otro
          <select
            value={b}
            onChange={(e) => choose(a, e.target.value)}
            className={selectClass}
          >
            {options(b)}
          </select>
        </label>
      </div>

      <div ref={panelRef} className="mt-6 scroll-mt-16" aria-live="polite">
        <RelationPanel a={a} b={b} relation={relation} index={index} />
      </div>

      <h2 className="mt-12 font-serif text-2xl font-semibold text-slate-950 text-balance">
        El mapa de las familias
      </h2>
      <p className="mt-1 max-w-prose text-base leading-relaxed text-slate-800">
        Toca un abanico para compararlo con el de {name(a)}.
      </p>
      <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-base text-slate-800 sm:grid-cols-2">
        {(
          [
            [SOLID, "Con documento o índice"],
            [LOOSE, "Le falta algún documento"],
            [PROBABLE, "Muy probable, se deduce"],
            [POSSIBLE, "Posible, sin probar"],
          ] as const
        ).map(([look, text]) => (
          <li key={text} className="flex items-center gap-2.5">
            <svg width="44" height="8" aria-hidden="true" className="shrink-0">
              <path d="M2 4H42" {...look} />
            </svg>
            {text}
          </li>
        ))}
      </ul>

      <section className="mt-6">
        <h3 className="text-lg font-semibold text-slate-950">
          La familia que ya está unida
        </h3>
        <div className="mx-auto mt-3 max-w-xl">
          <Trunk />
          <div className="grid grid-cols-[35fr_61fr] gap-x-[4%]">
            <div className="ml-3 space-y-3 border-l-[3px] border-dashed border-slate-500 pb-1 pl-2 pt-4">
              {branch(main[0], "p013")}
            </div>
            <div className="ml-3 space-y-5 border-l-[3px] border-dashed border-slate-500 pb-1 pl-2 pt-4">
              {main.slice(1, 4).map((f) => (
                <div key={f.key}>
                  <h4 className="text-sm font-semibold leading-snug text-slate-800">
                    {f.title}
                  </h4>
                  <div className="mt-1.5 grid gap-2 min-[420px]:grid-cols-2">
                    {branch(f, "p008")}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <h3 className="text-lg font-semibold text-violet-900">
          Las que podrían unirse a ella
        </h3>
        {maybe.map((g) => (
          <div key={g.clase} className="mt-4">
            <h4 className="text-base font-semibold text-slate-950">
              {g.titulo}
            </h4>
            <ul className="relative mt-2 grid grid-cols-2 gap-x-8 gap-y-4 before:absolute before:inset-y-0 before:left-1/2 before:-ml-px before:border-l-[3px] before:border-dotted before:border-violet-500">
              {g.lista.map((c, i) => (
                <li
                  key={c.id}
                  className={`relative before:absolute before:top-1/2 before:w-4 before:border-t-[3px] before:border-dotted before:border-violet-500 ${i % 2 === 0 ? "before:-right-4" : "before:-left-4"}`}
                >
                  <PossibleNode
                    item={c}
                    index={index}
                    picked={c.abre === a || c.abre === b}
                    onPick={pick}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="mt-10">
        <h3 className="text-lg font-semibold text-slate-950">
          Las que no tienen nada que las una a ella
        </h3>
        {ZONES.map((z) => {
          const own = alone.filter((f) => f.zone === z.id);
          if (own.length === 0) return null;
          return (
            <div key={z.id} className="mt-4">
              <h4 className="text-base font-semibold text-slate-800">
                {z.title}
              </h4>
              <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {own.map((f) => (
                  <li key={f.key}>
                    <Node
                      id={f.lines[0].rootId}
                      label={f.title}
                      index={index}
                      picked={f.lines.some(
                        (l) => l.rootId === a || l.rootId === b,
                      )}
                      onPick={pick}
                      tone="slate"
                    />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      <p className="mt-10">
        <Link
          href="/abanicos"
          className="inline-flex min-h-[44px] items-center text-base font-semibold text-teal-800 underline underline-offset-4"
        >
          Todos los abanicos, uno por uno
        </Link>
      </p>
    </div>
  );
}

function PossibleNode({
  item,
  index,
  picked,
  onPick,
}: {
  item: Connection;
  index: PersonIndex;
  picked: boolean;
  onPick: (id: string) => void;
}) {
  const { level, label } = STRENGTH[item.fuerza];
  if (item.abre)
    return (
      <Node
        id={item.abre}
        label={item.titulo}
        note={label}
        index={index}
        picked={picked}
        onPick={onPick}
        tone="violet"
      />
    );
  return (
    <Link
      href={`/abanicos#${item.id}`}
      data-level={level}
      className="flex h-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-violet-500 bg-white px-2 py-3 text-center hover:bg-slate-50"
    >
      <span className="text-sm font-semibold leading-snug text-slate-950">
        {item.titulo}
      </span>
      <span className="text-sm leading-snug text-slate-700">
        Sin abanico todavía. {label}
      </span>
    </Link>
  );
}
