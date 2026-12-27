/**
 * Every ancestor fan in the tree, sorted by family.
 * A family is a set of people joined by recorded links; a line is a fan that is
 * not already contained in the fan of a descendant. Everything here is worked out
 * from the tree, so new people show up on their own; only titles are written by hand.
 */
import { buildAncestry, type Ancestry } from "./ancestry";
import type { Person, PersonIndex } from "./types";

export type Zone =
  "linea" | "morales" | "banco" | "mompos" | "galicia" | "america" | "otras";

export const ZONES: { id: Zone; title: string }[] = [
  { id: "linea", title: "La familia de Manuel E. y de Trinidad" },
  { id: "morales", title: "Rioviejo, Morales y Norosí" },
  { id: "banco", title: "El Banco" },
  { id: "mompos", title: "Mompós" },
  { id: "galicia", title: "Galicia" },
  { id: "america", title: "De Galicia a América" },
  { id: "otras", title: "Otras familias" },
];

/** Anchor person, where the family goes, and the name people know it by. */
const FAMILIES: [anchor: string, zone: Zone, title: string][] = [
  ["col083", "morales", "Estevan Camaño y Bernabela Flórez"],
  ["col106", "morales", "Felipe Camaño y María del Rosario Soto"],
  ["col011", "morales", "Manuel Antonio Caamaño y Raimunda Mesa"],
  ["col069", "morales", "Manuel Estevan Caamaño y Antonia Aquilina"],
  ["col075", "morales", "Manuel E. Camaño e Inés Faustina Campo"],
  ["col093", "morales", "Isidro Caamaño y Calista Cañas"],
  ["col101", "morales", "José de los Santos Caamaño y Vicenta Tafur"],
  ["col114", "morales", "Pedro José Camaño y Águeda López"],
  ["col034", "morales", "Nicolás Caamaño y Agustina Caña"],
  ["col020", "morales", "Facundo Caamaño y María Manuela García, de Arenal"],
  ["col024", "morales", "Pedro Francisco Caamaño y Águeda López, de Arenal"],
  ["col028", "morales", "Policarpo Caamaño y Tomasa Mejía, de Regidor"],
  ["col041", "morales", "Pedro Francisco Camaño y Donata Graterón, de Norosí"],
  ["fs017", "morales", "José Tomás Caamaño y Virginia Benavides"],
  ["col046", "banco", "Nicolasa Camaño y Juan Salas"],
  ["col053", "banco", "Manuel Camaño y Pabla Sierra [?]"],
  ["col056", "banco", "María Ramona Camaño y Andrés López"],
  ["col089", "banco", "Melchor Camaño y Benedicta Rolles [¿Robles?]"],
  ["p195", "banco", "Tomás Caamaño y Eusebia Romero"],
  ["p001", "banco", "José Tomás Caamaño, el de la tradición oral"],
  ["col060", "mompos", "Juliana Pastora Camaño y José María de Mier"],
  ["col064", "mompos", "Emeteria Camaño y su hijo Félix"],
  ["col120", "mompos", "Segundo Camaño y Francisca Muñoz"],
  ["h001", "galicia", "Los señores de Caamaño, desde Noia"],
  ["fs030", "galicia", "García de Caamaño y Constanza Romero, de Noia"],
  ["h029", "galicia", "Álvaro de Caamaño y Ribadeneira, de Romelle"],
  ["pa003", "galicia", "Santos de Caamaño, de Santa María de Caamaño"],
  ["gn007", "galicia", "Los Bazarra Caamaño, de Porto do Son"],
  ["gn010", "galicia", "Jacobo Caamaño y Josefa Cernadas, de Porto do Son"],
  ["fs003", "galicia", "Pablo Caamaño Villa, de Palmeira"],
  ["pa020", "galicia", "Los Luaces de Caamaño, de Muros"],
  ["fs045", "galicia", "José Caamaño y Manuela Pardo, de Padrón"],
  ["fs035", "galicia", "Los Caamaño de Ferrol"],
  ["pa026", "galicia", "Matías Caamaño y Rosa Estévez, de Cambados"],
  ["pa023", "galicia", "Domingo Varela Camaño, de Bergantiños"],
  ["gc001", "america", "Juan de Caamaño: de Muros a Antioquia"],
  ["gn043", "america", "Domingo Antonio Caamaño: a Tlaxcala y Puebla"],
  ["p198", "america", "Ramón Caamaño García: a República Dominicana"],
  ["gn045", "america", "Tomás Caamaño López, de Puerto Rico"],
  ["cm001", "america", "Tomás Caamaño: a Buenos Aires en 1905"],
];

/** The big family is split by the branch a line comes through, nearest first. */
const MAIN_ANCHOR = "col003";
const BRANCHES: [anchor: string, title: string][] = [
  ["p013", "Benjamín Caamaño Reales y Dominga Castro"],
  ["p047", "Jacob Caamaño Rangel y Salvadora Blanquicet"],
  ["p046", "José Licerio Caamaño Rangel"],
  ["p045", "Brígida Caamaño Rangel"],
];
const MAIN_REST = "Manuel E., Trinidad y sus hijos";
/** Joined by marriage: nobody up their line is Manuel E. or Trinidad. */
const MAIN_WIVES = "Las familias de las esposas";
const MAIN_HEADS = [MAIN_ANCHOR, "fs022"];

export interface FanLine {
  /** Person the fan opens from. */
  rootId: string;
  /** Brothers and sisters who share it, the root included. */
  siblings: string[];
  parents: string[];
  ancestry: Ancestry;
  known: number;
  gaps: number;
  generations: number;
}

export interface FanFamily {
  key: string;
  zone: Zone;
  title: string;
  lines: FanLine[];
  people: number;
  /** Everyone here with at least one known parent. */
  withFan: string[];
}

export interface FanCatalogue {
  /** The big family takes several entries here, one for each branch. */
  families: FanFamily[];
  familyCount: number;
  lineCount: number;
  fanCount: number;
  /** Groups where nobody's parents are known: there is no fan to draw. */
  without: string[][];
}

export const fullName = (p: Person) => `${p.firstName} ${p.lastName}`.trim();

/** Withheld names (no surname on purpose) never head a fan of their own. */
const isWithheld = (p: Person) => p.lastName.trim() === "";

const real = (p: Person | undefined): p is Person =>
  p !== undefined && p.source !== "gap";

function components(index: PersonIndex): string[][] {
  const place = new Map([...index.persons.keys()].map((id, i) => [id, i]));
  const seen = new Set<string>();
  const near = new Map<string, Set<string>>();
  for (const f of index.families.values()) {
    const ids = [...f.parents, ...f.children].filter((id) =>
      real(index.persons.get(id)),
    );
    for (const id of ids)
      near.set(id, new Set([...(near.get(id) ?? []), ...ids]));
  }
  const groups: string[][] = [];
  for (const [id, p] of index.persons) {
    if (seen.has(id) || !real(p)) continue;
    const group: string[] = [];
    const queue = [id];
    seen.add(id);
    while (queue.length > 0) {
      const at = queue.pop()!;
      group.push(at);
      for (const n of near.get(at) ?? [])
        if (!seen.has(n)) {
          seen.add(n);
          queue.push(n);
        }
    }
    groups.push(group.sort((a, b) => place.get(a)! - place.get(b)!));
  }
  return groups;
}

export function buildFanCatalogue(index: PersonIndex): FanCatalogue {
  const parentsOf = (id: string) =>
    (index.families.get(index.childIn.get(id) ?? "")?.parents ?? []).filter(
      (p) => real(index.persons.get(p)),
    );
  // People already drawn inside someone else's fan.
  const inside = new Set<string>();
  for (const [id, p] of index.persons)
    if (!isWithheld(p)) for (const q of parentsOf(id)) inside.add(q);

  const families: FanFamily[] = [];
  const without: string[][] = [];
  let fanCount = 0;

  for (const group of components(index)) {
    const withFan = group.filter((id) => parentsOf(id).length > 0);
    if (withFan.length === 0) {
      without.push(group);
      continue;
    }
    fanCount += withFan.length;

    const byFamily = new Map<string, string[]>();
    for (const id of withFan) {
      if (isWithheld(index.persons.get(id)!)) continue;
      const f = index.childIn.get(id)!;
      byFamily.set(f, [...(byFamily.get(f) ?? []), id]);
    }
    const lines = [...byFamily.values()]
      .filter((siblings) => !siblings.some((id) => inside.has(id)))
      .map((siblings): FanLine => {
        const ancestry = buildAncestry(siblings[0], index);
        const known = ancestry.slots.filter((s) => s.kind === "person");
        return {
          rootId: siblings[0],
          siblings,
          parents: parentsOf(siblings[0]),
          ancestry,
          // Someone who comes up on two sides is still one person.
          known: new Set(known.map((s) => s.personId)).size,
          gaps: new Set(
            ancestry.slots.flatMap((s) =>
              s.kind === "gap" ? [`${s.childId}-${s.missing}`] : [],
            ),
          ).size,
          generations: Math.max(...known.map((s) => s.generation)),
        };
      })
      .sort((a, b) => b.known - a.known);

    const members = new Set(group);
    if (members.has(MAIN_ANCHOR)) {
      const branchOf = (id: string) => {
        const up = new Set([
          id,
          ...buildAncestry(id, index).slots.map((s) => s.personId),
        ]);
        return (
          BRANCHES.find(([anchor]) => up.has(anchor))?.[1] ??
          (MAIN_HEADS.some((head) => up.has(head)) ? MAIN_REST : MAIN_WIVES)
        );
      };
      for (const title of [...BRANCHES.map((b) => b[1]), MAIN_REST, MAIN_WIVES])
        families.push({
          key: `${MAIN_ANCHOR}-${families.length + 1}`,
          zone: "linea",
          title,
          lines: lines.filter((l) => branchOf(l.rootId) === title),
          people: group.length,
          withFan: withFan.filter((id) => branchOf(id) === title),
        });
      continue;
    }

    const known = FAMILIES.find(([id]) => members.has(id));
    const top = lines[0].parents.map((id) => index.persons.get(id)!);
    families.push({
      key: known?.[0] ?? lines[0].rootId,
      zone: known?.[1] ?? "otras",
      title: known?.[2] ?? top.map(fullName).join(" y "),
      lines,
      people: group.length,
      withFan,
    });
  }

  const order = FAMILIES.map(([id]) => id);
  const rank = (f: FanFamily) =>
    f.zone === "linea" ? -1 : order.indexOf(f.key) + 1 || 999;
  families.sort((a, b) => rank(a) - rank(b));
  return {
    families,
    familyCount: families.filter((f) => f.zone !== "linea").length + 1,
    lineCount: families.reduce((n, f) => n + f.lines.length, 0),
    fanCount,
    without,
  };
}
