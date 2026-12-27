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

  it("hangs both grandparent couples of someone who married in, with their other children", () => {
    const { layout, row, hasLine } = draw([
      [
        ["a1", "a2"],
        ["b1", "b2"],
      ],
      [["b1", "x1"], []],
      [
        ["b2", "wife"],
        ["c1", "c2"],
      ],
      [["k1", "k2"], ["x1"]],
      [["g1", "g2"], ["father"]],
      [["h1", "h2"], ["mother"]],
      [
        ["father", "mother"],
        ["wife", "s1", "s2"],
      ],
      [
        ["r1", "r2"],
        ["a1", "a3"],
      ],
      [["a3", "a4"], ["b3"]],
    ]);
    expect(new Set(layout.nodes.map((n) => n.personId)).size).toBe(
      layout.nodes.length,
    );
    expect(layout.nodes).toHaveLength(23);
    expect(hasLine("father", "wife")).toBe(true);
    expect(hasLine("father", "s1")).toBe(true);
    expect(hasLine("g1", "father")).toBe(true);
    expect(hasLine("h1", "mother")).toBe(true);
    expect(row("father")).toBe(row("wife")! - 1);
    expect(row("s1")).toBe(row("wife"));
  });

  it("draws a wife's line that goes back further than her husband's tree", () => {
    const { layout, row, hasLine } = draw([
      [
        ["a1", "a2"],
        ["b1", "b2"],
      ],
      [["b1", "x1"], ["c1"]],
      [
        ["b2", "x2"],
        ["husband", "c2"],
      ],
      [["m1", "m2"], ["x2"]],
      [["husband", "wife"], ["me"]],
      [["father", "mother"], ["wife"]],
      [
        ["k1", "k2"],
        ["father", "s1"],
      ],
      [["n1", "n2"], ["mother"]],
      [
        ["g1", "g2"],
        ["k2", "s2"],
      ],
      [["h1", "h2"], ["g2"]],
      [["i1", "i2"], ["h2"]],
    ]);
    for (const [from, to] of [
      ["husband", "me"],
      ["m1", "x2"],
      ["father", "wife"],
      ["k1", "father"],
      ["n1", "mother"],
      ["g1", "k2"],
      ["h1", "g2"],
      ["i1", "h2"],
    ])
      expect(hasLine(from, to)).toBe(true);
    expect(row("wife")).toBe(row("husband"));
    expect(row("father")).toBe(row("wife")! - 1);
    expect(Math.min(...layout.nodes.map((n) => n.generation))).toBe(0);
    expect(Math.min(...layout.nodes.map((n) => n.y))).toBe(0);
  });

  it("draws a line once when a wife's parents were cousins", () => {
    const { layout, row, hasLine } = draw([
      [
        ["a1", "a2"],
        ["husband", "b1"],
      ],
      [["b1", "b2"], ["c1"]],
      [["husband", "wife"], ["me"]],
      [["father", "mother"], ["wife"]],
      [
        ["f1", "sister1"],
        ["father", "uncle"],
      ],
      [["m1", "sister2"], ["mother"]],
      [
        ["old1", "old2"],
        ["sister1", "sister2"],
      ],
    ]);
    const ids = layout.nodes.map((n) => n.personId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const [from, to] of [
      ["husband", "me"],
      ["father", "wife"],
      ["f1", "father"],
      ["m1", "mother"],
      ["old1", "sister1"],
      ["old1", "sister2"],
    ])
      expect(hasLine(from, to)).toBe(true);
    expect(row("sister1")).toBe(row("sister2"));
    expect(row("old1")).toBe(row("sister1")! - 1);
  });

  it("keeps a line in place when an uncle married and had no children", () => {
    const { row, hasLine } = draw([
      [
        ["a1", "a2"],
        ["husband", "b1"],
      ],
      [["b1", "b2"], ["c1"]],
      [["husband", "wife"], ["me"]],
      [["father", "mother"], ["wife"]],
      [
        ["f1", "f2"],
        ["father", "uncle"],
      ],
      [["uncle", "aunt"], []],
      [["g1", "g2"], ["aunt"]],
    ]);
    expect(hasLine("father", "wife")).toBe(true);
    expect(hasLine("f1", "uncle")).toBe(true);
    expect(hasLine("g1", "aunt")).toBe(true);
    expect(row("aunt")).toBe(row("father"));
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
