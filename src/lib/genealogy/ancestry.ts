/**
 * Direct ancestry of one person, with its holes.
 * An unknown couple is a slot of its own, so the chart shows what is missing
 * instead of leaving blank paper.
 */
import type { PersonIndex } from "./types";

export interface AncestorSlot {
  kind: "person" | "gap";
  key: string;
  /** 1 = parents, 2 = grandparents… */
  generation: number;
  /** Person shown. Absent in a gap. */
  personId?: string;
  /** The descendant this slot hangs from. */
  childId: string;
  /** Family that joins both, when it exists. */
  familyId?: string;
  /** Gaps only: both parents missing, or just one. */
  missing?: "padres" | "padre" | "madre";
  /** Hangs from a link nobody has proved: drawn apart, never as known. */
  possible?: boolean;
  /** Angular span, 0 (left) to 1 (right). */
  start: number;
  end: number;
}

export interface GenerationCount {
  generation: number;
  known: number;
  total: number;
}

export interface Ancestry {
  rootId: string;
  slots: AncestorSlot[];
  counts: GenerationCount[];
  depth: number;
}

/** An unproved link to try on a line. It never touches the family data. */
export interface PossibleLink {
  childId: string;
  parents: string[];
}

interface Node {
  slot: Omit<AncestorSlot, "start" | "end">;
  parents: Node[];
  weight: number;
}

export function buildAncestry(
  rootId: string,
  index: PersonIndex,
  maybe?: PossibleLink,
): Ancestry {
  const usable = (ids: string[], path: Set<string>) =>
    ids.filter(
      (id) =>
        index.persons.has(id) &&
        index.persons.get(id)!.source !== "gap" &&
        !path.has(id),
    );

  const parentsOf = (
    childId: string,
    generation: number,
    path: Set<string>,
    possible = false,
  ): Node[] => {
    const familyId = index.childIn.get(childId);
    const family = familyId ? index.families.get(familyId) : undefined;
    let ids = usable(family?.parents ?? [], path);
    if (ids.length === 0 && maybe?.childId === childId) {
      ids = usable(maybe.parents, path);
      possible = ids.length > 0;
    }
    const gap = (missing: AncestorSlot["missing"]): Node => ({
      slot: {
        kind: "gap",
        key: `gap-${childId}-${missing}`,
        generation,
        childId,
        familyId,
        missing,
      },
      parents: [],
      weight: 1,
    });
    // Above an unproved link, one more hole would say nothing.
    if (ids.length === 0) return possible ? [] : [gap("padres")];

    const isMother = (id: string) =>
      index.persons.get(id)!.gender === "female" ? 1 : 0;
    const nodes = [...ids]
      .sort((a, b) => isMother(a) - isMother(b))
      .slice(0, 2)
      .map((id): Node => {
        const parents = parentsOf(
          id,
          generation + 1,
          new Set([...path, id]),
          possible,
        );
        const sum = parents.reduce((n, p) => n + p.weight, 0);
        return {
          slot: {
            kind: "person",
            key: id,
            generation,
            personId: id,
            childId,
            familyId,
            ...(possible && { possible }),
          },
          parents,
          // A floor keeps a branch nobody has researched wide enough to read and tap.
          weight: Math.max(sum, [2.2, 2][generation - 1] ?? 1),
        };
      });
    if (nodes.length === 1) {
      if (possible) return nodes;
      return isMother(ids[0])
        ? [gap("padre"), nodes[0]]
        : [nodes[0], gap("madre")];
    }
    return nodes;
  };

  const slots: AncestorSlot[] = [];
  const used = new Map<string, number>();
  const place = (nodes: Node[], start: number, end: number) => {
    const total = nodes.reduce((n, x) => n + x.weight, 0);
    let at = start;
    for (const node of nodes) {
      const next = at + ((end - start) * node.weight) / total;
      // The same ancestor can come through two sides: each place needs its own key.
      const n = (used.get(node.slot.key) ?? 0) + 1;
      used.set(node.slot.key, n);
      const key = n === 1 ? node.slot.key : `${node.slot.key}-${n}`;
      slots.push({ ...node.slot, key, start: at, end: next });
      place(node.parents, at, next);
      at = next;
    }
  };
  place(parentsOf(rootId, 1, new Set([rootId])), 0, 1);

  const depth = slots.reduce((n, s) => Math.max(n, s.generation), 1);
  const counts: GenerationCount[] = [];
  for (let g = 1; g <= depth; g++) {
    const known = slots.filter(
      (s) => s.kind === "person" && s.generation === g && !s.possible,
    ).length;
    if (g > 1 && known === 0) break;
    counts.push({ generation: g, known, total: 2 ** g });
  }
  return { rootId, slots, counts, depth };
}

/** Whether a fan opened from this person would show at least one name. */
export function hasKnownParent(id: string, index: PersonIndex): boolean {
  const family = index.families.get(index.childIn.get(id) ?? "");
  return !!family?.parents.some(
    (p) => index.persons.has(p) && index.persons.get(p)!.source !== "gap",
  );
}

/** The place just below this one, on the same side of the fan. */
export function slotBelow(
  ancestry: Ancestry,
  slot: AncestorSlot,
): AncestorSlot | undefined {
  const middle = (slot.start + slot.end) / 2;
  return ancestry.slots.find(
    (s) =>
      s.personId === slot.childId &&
      s.generation === slot.generation - 1 &&
      s.start <= middle &&
      middle <= s.end,
  );
}

/** Couples or people who come up twice, with the children that lead to them. */
export function repeatedAncestors(
  ancestry: Ancestry,
): { parents: string[]; children: string[] }[] {
  const ways = new Map<string, Set<string>>();
  for (const s of ancestry.slots)
    if (s.personId && !s.possible)
      ways.set(
        s.personId,
        new Set([...(ways.get(s.personId) ?? []), s.childId]),
      );
  const couples = new Map<string, { parents: string[]; children: string[] }>();
  // Whoever is only above someone repeated has one way in, and adds nothing.
  for (const [id, children] of ways) {
    if (children.size < 2) continue;
    const key = [...children].join();
    const couple = couples.get(key) ?? {
      parents: [],
      children: [...children],
    };
    couple.parents.push(id);
    couples.set(key, couple);
  }
  return [...couples.values()];
}

const NAMES = [
  ["", ""],
  ["Padre", "Madre"],
  ["Abuelo", "Abuela"],
  ["Bisabuelo", "Bisabuela"],
  ["Tatarabuelo", "Tatarabuela"],
  ["Trastatarabuelo", "Trastatarabuela"],
];

export function ancestorLabel(generation: number, female: boolean): string {
  return (
    NAMES[generation]?.[female ? 1 : 0] ??
    `${female ? "Antepasada" : "Antepasado"}, ${generation}.ª generación`
  );
}

export function generationLabel(generation: number): string {
  if (generation === 1) return "Padres";
  return generation < NAMES.length
    ? `${NAMES[generation][0]}s`
    : `${generation}.ª generación`;
}
