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

interface Node {
  slot: Omit<AncestorSlot, "start" | "end">;
  parents: Node[];
  weight: number;
}

export function buildAncestry(
  rootId: string,
  index: PersonIndex,
  maxGenerations = 5,
): Ancestry {
  const parentsOf = (
    childId: string,
    generation: number,
    path: Set<string>,
  ): Node[] => {
    if (generation > maxGenerations) return [];
    const familyId = index.childIn.get(childId);
    const family = familyId ? index.families.get(familyId) : undefined;
    const ids = (family?.parents ?? []).filter(
      (id) =>
        index.persons.has(id) &&
        index.persons.get(id)!.source !== "gap" &&
        !path.has(id),
    );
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
    if (ids.length === 0) return [gap("padres")];

    const isMother = (id: string) =>
      index.persons.get(id)!.gender === "female" ? 1 : 0;
    const nodes = [...ids]
      .sort((a, b) => isMother(a) - isMother(b))
      .slice(0, 2)
      .map((id): Node => {
        const parents = parentsOf(id, generation + 1, new Set([...path, id]));
        const sum = parents.reduce((n, p) => n + p.weight, 0);
        return {
          slot: {
            kind: "person",
            key: id,
            generation,
            personId: id,
            childId,
            familyId,
          },
          parents,
          // A floor keeps a branch nobody has researched wide enough to read and tap.
          weight: Math.max(sum, [2.2, 2][generation - 1] ?? 1),
        };
      });
    if (nodes.length === 1) {
      return isMother(ids[0])
        ? [gap("padre"), nodes[0]]
        : [nodes[0], gap("madre")];
    }
    return nodes;
  };

  const slots: AncestorSlot[] = [];
  const place = (nodes: Node[], start: number, end: number) => {
    const total = nodes.reduce((n, x) => n + x.weight, 0);
    let at = start;
    for (const node of nodes) {
      const next = at + ((end - start) * node.weight) / total;
      slots.push({ ...node.slot, start: at, end: next });
      place(node.parents, at, next);
      at = next;
    }
  };
  place(parentsOf(rootId, 1, new Set([rootId])), 0, 1);

  const counts: GenerationCount[] = [];
  for (let g = 1; g <= maxGenerations; g++) {
    const known = slots.filter(
      (s) => s.kind === "person" && s.generation === g,
    ).length;
    if (g > 1 && known === 0) break;
    counts.push({ generation: g, known, total: 2 ** g });
  }
  return {
    rootId,
    slots,
    counts,
    depth: slots.reduce((n, s) => Math.max(n, s.generation), 1),
  };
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
  return NAMES[generation]?.[female ? 1 : 0] ?? `Generación ${generation}`;
}

export function generationLabel(generation: number): string {
  return generation === 1 ? "Padres" : `${ancestorLabel(generation, false)}s`;
}
