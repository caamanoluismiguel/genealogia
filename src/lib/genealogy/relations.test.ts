import { describe, expect, it } from "vitest";
import familyData from "../../data/caamano-family.json";
import { CONNECTIONS } from "./connections";
import { linkLevel } from "./evidence";
import { buildFanCatalogue } from "./families";
import { buildPersonIndex } from "./index-builder";
import { relate } from "./relations";
import type { GenealogyData } from "./types";

const index = buildPersonIndex(familyData as unknown as GenealogyData);
const all = buildFanCatalogue(index);
const roots = all.families.flatMap((f) => f.lines.map((l) => l.rootId));
const ids = (r: ReturnType<typeof relate>) => r.nearest.map((n) => n.id);

describe("relate", () => {
  it("finds the nearest shared couple, not the ones above", () => {
    const r = relate(index, "p047", "p046");
    expect(r.kind).toBe("comparten");
    expect(ids(r).sort()).toEqual(["p008", "p009"]);
    expect(r.sameWoman).toBe(false);
  });

  it("says when the tie rests on one woman being the same in two entries", () => {
    const r = relate(index, "p151", "p047");
    expect(ids(r)).toEqual(["p007"]);
    expect(r.sameWoman).toBe(true);
    expect(r.levels.sin).toBeGreaterThan(0);
  });

  it("tells a marriage between families from shared blood", () => {
    const r = relate(index, "p013", "fs022");
    expect(r.kind).toBe("familia");
    expect(r.shared.size).toBe(0);
    expect(r.chain.some((s) => s.kind === "pareja")).toBe(true);
    expect(r.possible.map((c) => c.id)).toEqual(["encarnacion"]);
  });

  it("never puts an unproved link in a chain", () => {
    for (const c of CONNECTIONS) {
      if (!c.abre || c.id === "encarnacion") continue;
      const r = relate(index, "p151", c.abre);
      expect(r.kind).toBe("posible");
      expect(r.chain).toEqual([]);
      expect(r.possible.map((x) => x.id)).toContain(c.id);
    }
  });

  it("has nothing to say about families nobody has tied", () => {
    expect(relate(index, "p151", "p205").kind).toBe("nada");
  });

  it("gives the same answer both ways, for every pair", () => {
    for (const a of roots)
      for (const b of roots) {
        if (a >= b) continue;
        const [x, y] = [relate(index, a, b), relate(index, b, a)];
        expect(x.kind).toBe(y.kind);
        expect(x.shared.size).toBe(y.shared.size);
        expect(x.possible.length).toBe(y.possible.length);
        if (x.chain.length > 0) {
          expect(x.chain[0].id).toBe(a);
          expect(x.chain[x.chain.length - 1].id).toBe(b);
        }
      }
  }, 60_000);

  it("knows when a path rests on a machine reading", () => {
    const machine = (a: string, b: string) =>
      relate(index, a, b).chain.some((s) => s.machine);
    expect(machine("p013", "p019")).toBe(true);
    expect(machine("p013", "p039")).toBe(false); // through Emilio, p160
    expect(machine("p013", "p023")).toBe(false);
  });

  it("draws a trunk the tree agrees with, on read documents", () => {
    for (const [child, parents] of [
      ["p013", ["col003", "p007"]],
      ["p009", ["col005", "p007"]],
      ["p008", ["fs022", "fs023"]],
      ["fs022", ["col006", "col007"]],
    ] as const) {
      const f = index.childIn.get(child)!;
      expect([...index.families.get(f)!.parents].sort()).toEqual([...parents]);
      expect(linkLevel(f)).toBe("leido");
    }
  });
});
