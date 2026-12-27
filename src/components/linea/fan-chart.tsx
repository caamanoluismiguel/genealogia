"use client";

/**
 * Ancestor fan. Known people are filled by how their link is documented;
 * what is missing is drawn as an open, tappable slot.
 */
import type { Ancestry, AncestorSlot } from "@/lib/genealogy/ancestry";
import { ancestorLabel } from "@/lib/genealogy/ancestry";
import { linkLevel, LINK_LABEL, undocumented } from "@/lib/genealogy/evidence";
import type { Person } from "@/lib/genealogy/types";

const HUB = 46;
const MAX_RADIUS = 196;
const MAX_RING = 46;
/** Beyond five generations the fan grows instead of squeezing its rings. */
const DEEP_RING = 27;
const FONT = 10.5;
const FONT_SMALL = 8.8;

const FILL = {
  leido: {
    fill: "#0f766e",
    text: "#ffffff",
    stroke: "#ffffff",
    dash: undefined,
  },
  indirecto: {
    fill: "#99d5cd",
    text: "#0b3b37",
    stroke: "#ffffff",
    dash: undefined,
  },
  sin: { fill: "#f8fafc", text: "#1e293b", stroke: "#64748b", dash: "3 2.5" },
  gap: { fill: "#fffbeb", text: "#92400e", stroke: "#b45309", dash: "3 2.5" },
  posible: {
    fill: "url(#rayas-posible)",
    text: "#4c1d95",
    stroke: "#6d28d9",
    dash: "1.5 2.5",
  },
} as const;

/** Stripes: an unproved link must not look like any of the others, even in grey. */
function PossiblePattern({ id = "rayas-posible" }: { id?: string }) {
  return (
    <pattern
      id={id}
      width="6"
      height="6"
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(45)"
    >
      <rect width="6" height="6" fill="#faf5ff" />
      <rect width="1.6" height="6" fill="#ddd6fe" />
    </pattern>
  );
}

/** 0 is the left end of the half circle, 1 the right end. */
function point(r: number, t: number): [number, number] {
  const a = Math.PI * (1 - t);
  return [
    Number((r * Math.cos(a)).toFixed(2)),
    Number((-r * Math.sin(a)).toFixed(2)),
  ];
}

function slice(r0: number, r1: number, t0: number, t1: number): string {
  const [ax, ay] = point(r1, t0);
  const [bx, by] = point(r1, t1);
  const [cx, cy] = point(r0, t1);
  const [dx, dy] = point(r0, t0);
  return `M${ax} ${ay}A${r1} ${r1} 0 0 1 ${bx} ${by}L${cx} ${cy}A${r0} ${r0} 0 0 0 ${dx} ${dy}Z`;
}

function arc(r: number, t0: number, t1: number): string {
  const [ax, ay] = point(r, t0);
  const [bx, by] = point(r, t1);
  return `M${ax} ${ay}A${r} ${r} 0 0 1 ${bx} ${by}`;
}

function initials(p: Person): string {
  return [p.firstName, p.lastName]
    .map((s) => s.replace(/[^\p{L}]/gu, "").charAt(0))
    .join("");
}

/** Longest form of the name that fits the arc, a little smaller before giving up on it. */
function fit(
  p: Person,
  length: number,
  possible = false,
): { text: string; size: number } {
  const wrap = (s: string) => (possible ? `¿${s}?` : s);
  const given = p.firstName.replace(/ de$/, "");
  const surname = p.lastName
    .replace(/^(?:de |la |las |los |del )+/i, "")
    .split(" ")[0];
  const first = given.split(" ")[0];
  const fits = (s: string, size: number) =>
    s.length * size * 0.56 + 5 <= length;
  // "[Persona privada] Caamaño": the surname is all there is to show.
  if (/^(\[|Desconocid)/.test(given))
    return {
      text: wrap(surname),
      size: fits(surname, FONT) ? FONT : FONT_SMALL,
    };
  const options: [string, number][] = [
    [`${given} ${surname}`, FONT],
    [given, FONT],
    [given, FONT_SMALL],
    [first, FONT],
    [first, FONT_SMALL],
  ];
  for (const [text, size] of options)
    if (fits(wrap(text), size)) return { text: wrap(text), size };
  return { text: wrap(initials(p)), size: FONT };
}

interface FanChartProps {
  ancestry: Ancestry;
  root: Person;
  persons: Map<string, Person>;
  selectedKey: string | null;
  onSelect: (key: string) => void;
}

export function FanChart({
  ancestry,
  root,
  persons,
  selectedKey,
  onSelect,
}: FanChartProps) {
  const deep = ancestry.depth > 5;
  const ring = deep
    ? DEEP_RING
    : Math.min((MAX_RADIUS - HUB) / ancestry.depth, MAX_RING);
  // Shallow lines get a smaller canvas, so names keep the same size on screen.
  const half = Math.max(HUB + ring * ancestry.depth, 150) + 4;

  const describe = (s: AncestorSlot): string => {
    const child = persons.get(s.childId)!;
    const childName = `${child.firstName} ${child.lastName}`;
    if (s.kind === "gap") {
      return s.missing === "padres"
        ? `Hueco: no se conocen los padres de ${childName}`
        : `Hueco: no se conoce ${s.missing === "padre" ? "el padre" : "la madre"} de ${childName}`;
    }
    const p = persons.get(s.personId!)!;
    if (s.possible) return `Posible, sin probar: ${p.firstName} ${p.lastName}`;
    return `${p.firstName} ${p.lastName}, ${ancestorLabel(s.generation, p.gender === "female").toLowerCase()}. ${undocumented(s.familyId, s.childId)?.label ?? LINK_LABEL[linkLevel(s.familyId, s.childId)]}`;
  };

  return (
    <svg
      viewBox={`${-half} ${-half} ${half * 2} ${half + 14}`}
      style={{
        maxWidth: half * 3.8,
        minWidth: deep ? half * 1.8 : undefined,
      }}
      className="mx-auto block w-full select-none"
      role="group"
      aria-label={`Ascendencia de ${root.firstName} ${root.lastName}`}
    >
      <defs>
        <PossiblePattern />
      </defs>
      {ancestry.slots.map((s) => {
        const r0 = HUB + ring * (s.generation - 1);
        const r1 = r0 + ring;
        const mid = (r0 + r1) / 2;
        const length = Math.PI * mid * (s.end - s.start);
        const person = s.personId ? persons.get(s.personId) : undefined;
        const look =
          s.kind === "gap"
            ? FILL.gap
            : FILL[s.possible ? "posible" : linkLevel(s.familyId, s.childId)];
        const selected = selectedKey === s.key;
        const label = person
          ? fit(person, length, s.possible)
          : { text: "?", size: 15 };
        const id = `arco-${s.key}`;
        return (
          <g
            key={s.key}
            role="button"
            tabIndex={0}
            aria-label={describe(s)}
            aria-pressed={selected}
            onClick={() => onSelect(s.key)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(s.key);
              }
            }}
            className="fan-slot cursor-pointer outline-none"
            style={{ animationDelay: `${(s.generation - 1) * 70}ms` }}
          >
            <path
              d={slice(r0 + 1, r1 - 1, s.start, s.end)}
              fill={look.fill}
              stroke={look.stroke}
              strokeWidth={look.dash ? 1 : 1.5}
              strokeDasharray={look.dash}
              strokeLinejoin="round"
              className="fan-shape"
            />
            {selected && (
              <path
                d={slice(r0 + 1, r1 - 1, s.start, s.end)}
                fill="none"
                stroke="#0f172a"
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
            )}
            <path
              id={id}
              d={arc(mid - FONT * 0.34, s.start, s.end)}
              fill="none"
            />
            <text
              fill={look.text}
              fontSize={label.size}
              fontWeight={600}
              textAnchor="middle"
              pointerEvents="none"
              {...(s.possible && {
                stroke: "#faf5ff",
                strokeWidth: 3,
                paintOrder: "stroke",
              })}
              dy={s.kind === "gap" ? 1.5 : 0}
            >
              <textPath href={`#${id}`} startOffset="50%">
                {label.text}
              </textPath>
            </text>
          </g>
        );
      })}
      <path
        d={`M${-HUB + 3} 0A${HUB - 3} ${HUB - 3} 0 0 1 ${HUB - 3} 0Z`}
        fill="#0f172a"
      />
      <text
        x={0}
        y={-13}
        textAnchor="middle"
        fill="#ffffff"
        fontSize={root.firstName.length > 9 ? 10 : 12}
        fontWeight={600}
        className="font-serif"
      >
        {root.firstName.length > 16
          ? root.firstName.split(" ")[0]
          : root.firstName}
      </text>
    </svg>
  );
}

/** The same fan with no names, to tell one line from another in a list. */
export function MiniFan({
  ancestry,
  shared,
}: {
  ancestry: Ancestry;
  /** People to pick out; the rest fades. */
  shared?: Set<string>;
}) {
  const hub = 9;
  const ring = 41 / ancestry.depth;
  return (
    <svg
      viewBox="-52 -52 104 54"
      className="block w-full"
      aria-hidden="true"
      focusable="false"
    >
      {ancestry.slots.map((s) => {
        const look =
          s.kind === "gap" ? FILL.gap : FILL[linkLevel(s.familyId, s.childId)];
        const r0 = hub + ring * (s.generation - 1);
        return (
          <path
            key={s.key}
            d={slice(r0, r0 + ring, s.start, s.end)}
            fill={look.fill}
            stroke={look.dash ? look.stroke : "#ffffff"}
            strokeWidth={look.dash ? 0.5 : 0.8}
            opacity={shared && !shared.has(s.personId ?? "") ? 0.3 : 1}
          />
        );
      })}
      {shared &&
        ancestry.slots
          .filter((s) => s.personId && shared.has(s.personId))
          .map((s) => {
            const r0 = hub + ring * (s.generation - 1);
            return (
              <path
                key={`c-${s.key}`}
                d={slice(r0, r0 + ring, s.start, s.end)}
                fill="none"
                stroke="#0f172a"
                strokeWidth={1.6}
                strokeLinejoin="round"
              />
            );
          })}
      <path d={`M${-hub} 0A${hub} ${hub} 0 0 1 ${hub} 0Z`} fill="#0f172a" />
    </svg>
  );
}

export function FanLegend({ possible = false }: { possible?: boolean }) {
  const items: [keyof typeof FILL, string][] = [
    ["leido", "Unión con documento leído"],
    [
      "indirecto",
      "Unión con índice, transcripción automática, catálogo o libro",
    ],
    ["sin", "Unión sin documento, o solo dicha por la familia"],
    ["gap", "Hueco: no sabemos quién fue"],
  ];
  if (possible) items.push(["posible", "Posible, sin probar"]);
  return (
    <ul className="grid gap-x-5 gap-y-1.5 text-sm text-slate-700 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(([k, label]) => (
        <li key={k} className="flex items-center gap-2">
          <svg width="18" height="14" aria-hidden="true" className="shrink-0">
            {k === "posible" && <PossiblePattern id="rayas-leyenda" />}
            <rect
              x="1"
              y="1"
              width="16"
              height="12"
              rx="2"
              fill={k === "posible" ? "url(#rayas-leyenda)" : FILL[k].fill}
              stroke={FILL[k].dash ? FILL[k].stroke : FILL[k].fill}
              strokeDasharray={FILL[k].dash}
            />
          </svg>
          {label}
        </li>
      ))}
    </ul>
  );
}
