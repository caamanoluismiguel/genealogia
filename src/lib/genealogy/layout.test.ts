import { describe, expect, it } from "vitest";
import { computeTreeLayout } from "./layout";
import type { Family, Person, PersonIndex } from "./types";

type Couple = [parents: string[], children: string[]];

function buildIndex(couples: Couple[]): PersonIndex {
  const index: PersonIndex = {
    persons: new Map(),
    parentOf: new Map(),
    childIn: new Map(),
    families: new Map(),
  };
  couples.forEach(([parents, children], i) => {
    const id = `f${i}`;
    index.families.set(id, { id, parents, children } as Family);
    for (const personId of [...parents, ...children]) {
      index.persons.set(personId, { id: personId } as Person);
    }
    for (const parentId of parents) {
      const families = index.parentOf.get(parentId) ?? [];
      index.parentOf.set(parentId, [...families, id]);
    }
    for (const childId of children) index.childIn.set(childId, id);
  });
  return index;
}

function draw(couples: Couple[]) {
  const layout = computeTreeLayout(buildIndex(couples));
  const row = (id: string) =>
    layout.nodes.find((node) => node.personId === id)?.generation;
  const hasLine = (from: string, to: string) =>
    layout.edges.some((edge) => edge.fromId === from && edge.toId === to);
  return { layout, row, hasLine };
}

describe("computeTreeLayout", () => {
  it("draws a spouse's parents one row above, with their line", () => {
    const { layout, row, hasLine } = draw([
      [
        ["a1", "a2"],
        ["b1", "b2"],
      ],
      [["b1", "wife"], ["c1"]],
      [["z1", "z2"], ["wife"]],
    ]);
    expect(layout.nodes).toHaveLength(8);
    expect(row("wife")).toBe(1);
    expect(row("z1")).toBe(0);
    expect(row("z2")).toBe(0);
    expect(hasLine("z1", "wife")).toBe(true);
    expect(hasLine("a1", "b1")).toBe(true);
  });

  it("keeps the larger family's tree even if the other root comes first", () => {
    const { row, hasLine } = draw([
      [["a1", "a2"], ["wife"]],
      [
        ["m1", "m2"],
        ["n1", "n2"],
      ],
      [["n1", "wife"], ["o1"]],
    ]);
    expect(hasLine("m1", "n1")).toBe(true);
    expect(hasLine("a1", "wife")).toBe(true);
    expect(row("wife")).toBe(1);
  });

  it("draws both sides when each one is a single line", () => {
    const { layout, hasLine } = draw([
      [["a1", "a2"], ["b"]],
      [["m1"], ["n"]],
      [
        ["b", "n"],
        ["c1", "c2"],
      ],
    ]);
    expect(layout.nodes).toHaveLength(7);
    expect(hasLine("a1", "b")).toBe(true);
    expect(hasLine("m1", "n")).toBe(true);
  });

  it("never draws two people on top of each other", () => {
    const { layout } = draw([
      [
        ["a1", "a2"],
        ["b1", "b2"],
      ],
      [["b1", "w1"], []],
      [["b2", "w2"], []],
      [["x1", "x2"], ["w1"]],
      [["y1", "y2"], ["w2"]],
    ]);
    const spots = [...layout.nodes].sort((p, q) => p.y - q.y || p.x - q.x);
    spots.slice(1).forEach((node, i) => {
      if (node.y === spots[i].y) {
        expect(node.x - spots[i].x).toBeGreaterThanOrEqual(240);
      }
    });
  });
});
