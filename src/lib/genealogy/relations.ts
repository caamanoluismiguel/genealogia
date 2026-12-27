/**
 * How two fans touch: ancestors they share, a marriage between their families,
 * a link nobody has proved, or nothing at all. Possible links are always
 * reported apart; they never become part of a chain.
 */
import { AMONG_OTHERS, CONNECTIONS, type Connection } from "./connections";
import { linkLevel, machineRead, type LinkLevel } from "./evidence";
import type { PersonIndex } from "./types";

export type StepKind = "hijo" | "padre" | "pareja";

export interface ChainStep {
  id: string;
  /** What this person is to the one before in the chain. Absent in the first. */
  kind?: StepKind;
  familyId?: string;
  level?: LinkLevel;
  /** The link rests on a machine reading that nobody has confirmed. */
  machine?: boolean;
}

/** A connection between two families, with or without a place in the main line. */
export type Possible = Omit<Connection, "fuerza"> &
  Partial<Pick<Connection, "fuerza">>;

export interface Relation {
  kind: "misma" | "comparten" | "familia" | "posible" | "nada";
  /** Everyone who is in both fans. */
  shared: Set<string>;
  /** The nearest shared ancestors, with how far they are from each root. */
  nearest: { id: string; fromA: number; fromB: number }[];
  /** From the first person to the second, through recorded links only. */
  chain: ChainStep[];
  levels: Record<LinkLevel, number>;
  /** The chain needs two entries to speak of the same woman, which none says. */
  sameWoman: boolean;
  possible: Possible[];
  /** Neither is tied to the other, but each might be to the main line. */
  bothMaybe: boolean;
  /** One of them is the family of the oral tradition, which a document replaced. */
  tradition: boolean;
}

/**
 * Faustina Reales is one record in the tree: wife of Pedro Pablo Rangel and later
 * of Manuel E. It follows from the name and the town; no entry states it.
 */
export const DEDUCED = {
  id: "p007",
  families: ["f005", "f042"] as const,
  text: "Este camino cuenta con que Faustina Reales, la esposa de Pedro Pablo Rangel, es la misma que se casó con Manuel E. Caamaño. Es muy probable, por el nombre y el pueblo, pero ninguna partida lo dice.",
};

const real = (index: PersonIndex, id: string) =>
  index.persons.has(id) && index.persons.get(id)!.source !== "gap";

/** The person and all known ancestors, with the generation each one is at. */
function upward(index: PersonIndex, id: string): Map<string, number> {
  const found = new Map([[id, 0]]);
  const queue = [id];
  for (let at = queue.shift(); at !== undefined; at = queue.shift()) {
    const family = index.families.get(index.childIn.get(at) ?? "");
    for (const p of family?.parents ?? [])
      if (real(index, p) && !found.has(p)) {
        found.set(p, found.get(at)! + 1);
        queue.push(p);
      }
  }
  return found;
}

function chainBetween(
  index: PersonIndex,
  a: string,
  b: string,
  only?: Set<string>,
): ChainStep[] {
  const near = new Map<string, ChainStep[]>();
  const add = (from: string, step: ChainStep) => {
    if (only && !(only.has(from) && only.has(step.id))) return;
    near.set(from, [...(near.get(from) ?? []), step]);
  };
  for (const f of index.families.values()) {
    const parents = f.parents.filter((id) => real(index, id));
    const children = f.children.filter((id) => real(index, id));
    const link = { familyId: f.id, level: linkLevel(f.id) };
    const via = (c: string) => ({
      ...link,
      level: linkLevel(f.id, c),
      machine: machineRead(f.id, c),
    });
    for (const p of parents) {
      for (const c of children) {
        add(c, { id: p, kind: "padre", ...via(c) });
        add(p, { id: c, kind: "hijo", ...via(c) });
      }
      for (const q of parents)
        if (p !== q) add(p, { id: q, kind: "pareja", ...link });
    }
  }
  const came = new Map<string, { from: string; step: ChainStep } | null>([
    [a, null],
  ]);
  const queue = [a];
  for (let at = queue.shift(); at !== undefined; at = queue.shift()) {
    if (at === b) break;
    for (const step of near.get(at) ?? [])
      if (!came.has(step.id)) {
        came.set(step.id, { from: at, step });
        queue.push(step.id);
      }
  }
  if (!came.has(b)) return [];
  const chain: ChainStep[] = [];
  for (let at = came.get(b); at; at = came.get(at.from)) chain.unshift(at.step);
  return [{ id: a }, ...chain];
}

/** Everyone joined to this person by recorded links. */
function household(index: PersonIndex, id: string): Set<string> {
  const near = new Map<string, string[]>();
  for (const f of index.families.values()) {
    const ids = [...f.parents, ...f.children].filter((x) => real(index, x));
    for (const x of ids) near.set(x, [...(near.get(x) ?? []), ...ids]);
  }
  const seen = new Set([id]);
  const queue = [id];
  for (let at = queue.pop(); at !== undefined; at = queue.pop())
    for (const n of near.get(at) ?? [])
      if (!seen.has(n)) {
        seen.add(n);
        queue.push(n);
      }
  return seen;
}

/** The family told by oral tradition, kept in the tree as a record of it. */
const TOLD = "p006";

/** Person on the known side of each group of possible links. */
const TARGET = "col003";
const TARGET_OF: Record<string, string> = { benavides: "fs022" };

export function relate(index: PersonIndex, a: string, b: string): Relation {
  const upA = upward(index, a);
  const upB = upward(index, b);
  const shared = new Set([...upA.keys()].filter((id) => upB.has(id)));
  // Parents of someone shared are shared too: only the lowest ones say something.
  const above = new Set(
    [...shared].flatMap(
      (id) => index.families.get(index.childIn.get(id) ?? "")?.parents ?? [],
    ),
  );
  const nearest = [...shared]
    .filter((id) => !above.has(id))
    .map((id) => ({ id, fromA: upA.get(id)!, fromB: upB.get(id)! }))
    .sort((x, y) => x.fromA + x.fromB - (y.fromA + y.fromB));

  const chain =
    a === b
      ? []
      : nearest.length > 0
        ? [
            ...chainBetween(index, a, nearest[0].id, new Set(upA.keys())),
            ...chainBetween(index, nearest[0].id, b, new Set(upB.keys())).slice(
              1,
            ),
          ]
        : chainBetween(index, a, b);

  const levels = { leido: 0, indirecto: 0, sin: 0 };
  for (const s of chain) if (s.level) levels[s.level]++;
  const used = new Set(chain.map((s) => s.familyId));

  const possible: Possible[] = [];
  const homeA = household(index, a);
  const homeB = household(index, b);
  if (!homeA.has(b)) {
    for (const c of CONNECTIONS) {
      const target = TARGET_OF[c.id] ?? TARGET;
      const has = (home: Set<string>) => c.personas.some((id) => home.has(id));
      if (
        (homeA.has(target) && has(homeB) && !homeB.has(target)) ||
        (homeB.has(target) && has(homeA) && !homeA.has(target))
      )
        possible.push(c);
    }
    for (const c of AMONG_OTHERS)
      if (
        c.personas.some((id) => homeA.has(id)) &&
        c.personas.some((id) => homeB.has(id))
      )
        possible.push(c);
  } else {
    // Same family already: one more tie, if Manuel E. were a son of that couple.
    for (const c of CONNECTIONS)
      if (
        c.une &&
        ((upA.has(c.une.childId) && c.une.parents.some((p) => upB.has(p))) ||
          (upB.has(c.une.childId) && c.une.parents.some((p) => upA.has(p))))
      )
        possible.push(c);
  }

  const maybeMain = (home: Set<string>) =>
    !home.has(TARGET) &&
    CONNECTIONS.some((c) => c.personas.some((id) => home.has(id)));

  return {
    kind:
      a === b
        ? "misma"
        : shared.size > 0
          ? "comparten"
          : chain.length > 0
            ? "familia"
            : possible.length > 0
              ? "posible"
              : "nada",
    shared,
    nearest,
    chain,
    levels,
    sameWoman: DEDUCED.families.every((f) => used.has(f)),
    possible,
    bothMaybe: !homeA.has(b) && maybeMain(homeA) && maybeMain(homeB),
    tradition:
      (homeA.has(TOLD) && homeB.has(TARGET)) ||
      (homeB.has(TOLD) && homeA.has(TARGET)),
  };
}
