import { describe, expect, it } from "vitest";
import familyData from "../../data/caamano-family.json";
import type { GenealogyData } from "./types";
import { buildPersonIndex } from "./index-builder";
import { buildAncestry } from "./ancestry";
import {
  DOCS,
  QUESTIONS,
  TREE_VERSION,
  docDate,
  linkLevel,
  publicDates,
} from "./evidence";

const data = familyData as unknown as GenealogyData;
const index = buildPersonIndex(data);

// Child c; parents f and m; only f's father is known, nothing about m's family.
const person = (id: string, gender: "male" | "female") => ({
  id,
  gender,
  firstName: id,
  lastName: "",
  events: [],
  migrations: [],
});
const small = buildPersonIndex({
  persons: [
    person("c", "male"),
    person("m", "female"),
    person("f", "male"),
    person("ff", "male"),
  ],
  families: [
    { id: "f1", parents: ["m", "f"], children: ["c"] },
    { id: "f2", parents: ["ff"], children: ["f"] },
  ],
  meta: { lastUpdated: "", version: 0 },
});

describe("buildAncestry", () => {
  const a = buildAncestry("p151", index);

  it("counts known ancestors against the ones there must be", () => {
    const r = buildAncestry("c", small);
    expect(r.counts.map((c) => [c.known, c.total])).toEqual([
      [2, 2],
      [1, 4],
    ]);
  });

  it("draws a hole for each unknown parent, father side first", () => {
    const r = buildAncestry("c", small);
    expect(
      r.slots.map((s) => s.personId ?? `${s.missing} de ${s.childId}`),
    ).toEqual(["f", "ff", "padres de ff", "madre de f", "m", "padres de m"]);
  });

  it("keeps each slot inside the one it hangs from", () => {
    for (const s of a.slots) {
      const child = a.slots.find((c) => c.personId === s.childId);
      if (!child) continue;
      expect(s.start).toBeGreaterThanOrEqual(child.start - 1e-9);
      expect(s.end).toBeLessThanOrEqual(child.end + 1e-9);
    }
  });

  it("works for every person in the tree", () => {
    for (const p of data.persons) {
      const r = buildAncestry(p.id, index);
      expect(r.slots.every((s) => s.end > s.start)).toBe(true);
    }
  });
});

describe("evidence", () => {
  it("only names people who are in the tree", () => {
    for (const d of DOCS)
      for (const id of d.personas ?? [])
        expect(index.persons.has(id)).toBe(true);
    for (const q of QUESTIONS)
      for (const id of q.personas ?? [])
        expect(index.persons.has(id)).toBe(true);
  });

  it("was built for the current tree version", () => {
    expect(TREE_VERSION).toBe(data.meta.version);
  });

  it("does not call the weak link proven", () => {
    expect(linkLevel(index.childIn.get("p037"))).toBe("sin");
    expect(linkLevel(index.childIn.get("p023"))).toBe("leido");
    expect(linkLevel(index.childIn.get("p013"))).toBe("leido");
  });

  it("shows only a year for someone who may be alive", () => {
    expect(publicDates(index.persons.get("p151")!)).toBe("1983");
  });

  it("does not make an approximate date exact", () => {
    const d = DOCS.find((x) => x.escrita?.startsWith("hacia"));
    expect(docDate(d!)).toMatch(/hacia/);
    expect(docDate(DOCS.find((x) => x.id === "D088")!)).toBe("8 oct 1869 [?]");
    expect(docDate(DOCS.find((x) => x.id === "D127")!)).toBe("4 oct 1889");
  });
});
