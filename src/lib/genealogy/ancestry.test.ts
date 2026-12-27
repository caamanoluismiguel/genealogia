import { describe, expect, it } from "vitest";
import familyData from "../../data/caamano-family.json";
import type { GenealogyData } from "./types";
import { buildPersonIndex } from "./index-builder";
import {
  buildAncestry,
  hasKnownParent,
  repeatedAncestors,
  slotBelow,
} from "./ancestry";
import { AMONG_OTHERS, CONNECTIONS } from "./connections";
import { buildFanCatalogue } from "./families";
import {
  DOCS,
  QUESTIONS,
  TREE_VERSION,
  docDate,
  linkLevel,
  machineRead,
  undocumented,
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
      const child = slotBelow(a, s);
      if (s.generation === 1) continue;
      if (!child) throw new Error(`${s.key} hangs from nobody`);
      expect(s.start).toBeGreaterThanOrEqual(child.start - 1e-9);
      expect(s.end).toBeLessThanOrEqual(child.end + 1e-9);
    }
  });

  it("tells apart the two sides that lead to the same couple", () => {
    const eliecer = a.slots.filter((s) => s.personId === "p233");
    expect(eliecer.map((s) => s.childId).sort()).toEqual(["p224", "p232"]);
    for (const s of eliecer) expect(slotBelow(a, s)?.personId).toBe(s.childId);
    const holes = a.slots.filter((s) => s.childId === "p233");
    expect(
      holes.map((h) => slotBelow(a, slotBelow(a, h)!)?.personId).sort(),
    ).toEqual(["p224", "p232"]);
    expect(repeatedAncestors(a)).toEqual([
      { parents: ["p233", "p234"], children: ["p224", "p232"] },
    ]);
  });

  it("offers a fan only to whoever has a name to show in it", () => {
    for (const id of index.persons.keys())
      expect(hasKnownParent(id, index)).toBe(
        buildAncestry(id, index).slots.some((s) => s.kind === "person"),
      );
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

  it("grades the link of each child, not of the family", () => {
    const level = (id: string) => linkLevel(index.childIn.get(id), id);
    for (const id of [
      "p013",
      "p023",
      "p009",
      "p047",
      "p161",
      "p160",
      "p039",
      "fs022",
    ])
      expect(level(id)).toBe("leido");
    for (const id of ["p037", "p010", "p011", "p018", "p045", "p042", "pa004"])
      expect(level(id)).toBe("sin");
    for (const id of ["p046", "p163"]) expect(level(id)).toBe("indirecto");
  });

  it("labels as a machine reading only the links that rest on one", () => {
    const ids = [...index.persons.keys()].filter((id) =>
      machineRead(index.childIn.get(id), id),
    );
    expect(ids.sort()).toEqual(["fs074", "p019", "p046"]);
  });

  it("never counts what the family tells, or what is worked out, as a document read", () => {
    const ids = [...index.persons.keys()].filter((id) =>
      undocumented(index.childIn.get(id), id),
    );
    expect(ids.sort()).toEqual([
      "p024",
      "p206",
      "p221",
      "p222",
      "p223",
      "p224",
      "p241",
      "p243",
    ]);
    for (const id of ids)
      expect(linkLevel(index.childIn.get(id), id)).toBe("sin");
    for (const id of ["p225", "p227", "p228", "p232"])
      expect(linkLevel(index.childIn.get(id), id)).toBe("leido");
    expect(linkLevel(index.childIn.get("p024"), "p024")).toBe("sin");
    expect(linkLevel(index.childIn.get("p210"), "p210")).toBe("leido");
    expect(linkLevel(index.childIn.get("p211"), "p211")).toBe("leido");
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

describe("a possible link", () => {
  const maybe = { childId: "ff", parents: ["x", "y"] };
  const withPair = buildPersonIndex({
    persons: [
      ...small.persons.values(),
      person("x", "male"),
      person("y", "female"),
    ],
    families: [...small.families.values()],
    meta: { lastUpdated: "", version: 0 },
  });

  it("fills the hole as possible and never counts as known", () => {
    const r = buildAncestry("c", withPair, maybe);
    expect(r.slots.filter((s) => s.possible).map((s) => s.personId)).toEqual([
      "x",
      "y",
    ]);
    expect(r.counts.map((c) => c.known)).toEqual([2, 1]);
  });

  it("gives way to recorded parents", () => {
    const r = buildAncestry("c", withPair, { childId: "f", parents: ["x"] });
    expect(r.slots.some((s) => s.possible)).toBe(false);
  });

  it("only names people in the tree, and never a pair the tree already joins", () => {
    for (const c of [...CONNECTIONS, ...AMONG_OTHERS])
      for (const id of c.personas) expect(index.persons.has(id)).toBe(true);
    for (const c of CONNECTIONS) {
      if (c.abre) expect(index.childIn.has(c.abre)).toBe(true);
      if (!c.une) continue;
      expect(index.childIn.has(c.une.childId)).toBe(false);
      const r = buildAncestry("p151", index, c.une);
      expect(r.slots.filter((s) => s.possible).map((s) => s.personId)).toEqual(
        c.une.parents,
      );
    }
  });
});

describe("fan catalogue", () => {
  const all = buildFanCatalogue(index);

  it("reaches everyone with a known parent, once", () => {
    const listed = all.families.flatMap((f) => f.withFan);
    expect(new Set(listed).size).toBe(listed.length);
    expect(listed.length).toBe(all.fanCount);
    const people = data.persons.filter((p) => p.source !== "gap").length;
    const joined = all.families.filter((f) => f.zone !== "linea");
    expect(
      all.without.flat().length +
        joined.reduce((n, f) => n + f.people, 0) +
        all.families.find((f) => f.zone === "linea")!.people,
    ).toBe(people);
  });

  it("draws no fan already inside another, and none for a withheld name", () => {
    const roots = all.families.flatMap((f) => f.lines.map((l) => l.rootId));
    const inside = new Set(
      all.families.flatMap((f) =>
        f.lines.flatMap((l) => l.ancestry.slots.map((s) => s.personId)),
      ),
    );
    for (const id of roots) {
      expect(inside.has(id)).toBe(false);
      expect(index.persons.get(id)!.lastName.trim()).not.toBe("");
    }
  });

  it("puts every family where a reader would look for it", () => {
    expect(all.families.filter((f) => f.zone === "otras")).toEqual([]);
  });
});
