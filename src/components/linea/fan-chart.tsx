"use client";

/**
 * Ancestor fan. Known people are filled by how their link is documented;
 * what is missing is drawn as an open, tappable slot.
 */
import type { Ancestry, AncestorSlot } from "@/lib/genealogy/ancestry";
import { ancestorLabel } from "@/lib/genealogy/ancestry";
import { linkLevel, LINK_LABEL } from "@/lib/genealogy/evidence";
import type { Person } from "@/lib/genealogy/types";

const HUB = 46;
const MAX_RADIUS = 196;
const MAX_RING = 46;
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
} as const;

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
function fit(p: Person, length: number): { text: string; size: number } {
  const given = p.firstName.replace(/ de$/, "");
  const surname = p.lastName
    .replace(/^(?:de |la |las |los |del )+/i, "")
    .split(" ")[0];
  const first = given.split(" ")[0];
  const fits = (s: string, size: number) =>
    s.length * size * 0.56 + 5 <= length;
  const options: [string, number][] = [
    [`${given} ${surname}`, FONT],
    [given, FONT],
    [given, FONT_SMALL],
    [first, FONT],
    [first, FONT_SMALL],
  ];
  for (const [text, size] of options)
    if (fits(text, size)) return { text, size };
  return { text: initials(p), size: FONT };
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
  const ring = Math.min((MAX_RADIUS - HUB) / ancestry.depth, MAX_RING);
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
    return `${p.firstName} ${p.lastName}, ${ancestorLabel(s.generation, p.gender === "female").toLowerCase()}. ${LINK_LABEL[linkLevel(s.familyId)]}`;
  };

  return (
    <svg
      viewBox={`${-half} ${-half} ${half * 2} ${half + 14}`}
      style={{ maxWidth: half * 3.8 }}
      className="mx-auto block w-full select-none"
      role="group"
      aria-label={`Ascendencia de ${root.firstName} ${root.lastName}`}
    >
      {ancestry.slots.map((s) => {
        const r0 = HUB + ring * (s.generation - 1);
        const r1 = r0 + ring;
        const mid = (r0 + r1) / 2;
        const length = Math.PI * mid * (s.end - s.start);
        const person = s.personId ? persons.get(s.personId) : undefined;
        const look = s.kind === "gap" ? FILL.gap : FILL[linkLevel(s.familyId)];
        const selected = selectedKey === s.key;
        const label = person ? fit(person, length) : { text: "?", size: 15 };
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

export function FanLegend() {
  const items = [
    ["leido", "Unión con documento leído"],
    ["indirecto", "Unión con índice, catálogo o libro"],
    ["sin", "Unión sin documento"],
    ["gap", "Hueco: no sabemos quién fue"],
  ] as const;
  return (
    <ul className="grid gap-x-5 gap-y-1.5 text-sm text-slate-700 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(([k, label]) => (
        <li key={k} className="flex items-center gap-2">
          <svg width="18" height="14" aria-hidden="true" className="shrink-0">
            <rect
              x="1"
              y="1"
              width="16"
              height="12"
              rx="2"
              fill={FILL[k].fill}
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
