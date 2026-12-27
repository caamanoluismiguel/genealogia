/**
 * Links somebody has proposed and nobody has proved. They live apart from the
 * tree on purpose: nothing here joins two people in the family data.
 * Written from the expert workbook, sheet "Hipótesis y conflictos".
 */
import data from "../../data/conexiones.json";
import type { PossibleLink } from "./ancestry";

export type Strength = "indicio" | "coincide" | "apellido" | "tradicion";

export interface Connection {
  id: string;
  /** Row of the workbook it comes from. */
  hip?: string;
  fuerza: Strength;
  titulo: string;
  personas: string[];
  favor: string;
  contra: string;
  /** The paper that would settle it. */
  papel: string;
  /** Whose fan shows this family. Absent when nobody there has known parents. */
  abre?: string;
  /** Lets the main line be drawn as it would look if this were true. */
  une?: PossibleLink;
}

export interface ConnectionGroup {
  clase: string;
  titulo: string;
  lista: Connection[];
}

export const WITH_LINE = data.conLaLinea as ConnectionGroup[];
export const AMONG_OTHERS = data.entreOtras as Omit<
  Connection,
  "fuerza" | "abre" | "une"
>[];
export const CONNECTIONS = WITH_LINE.flatMap((g) => g.lista);

export const STRENGTH: Record<Strength, { label: string; level: number }> = {
  indicio: { label: "Un indicio toca a las dos familias", level: 3 },
  coincide: { label: "Coinciden el pueblo o el nombre", level: 2 },
  apellido: { label: "Solo el apellido y la zona", level: 1 },
  tradicion: { label: "Solo la tradición oral", level: 1 },
};

/** Candidates to fill the hole above `childId`, best supported first. */
export function candidatesFor(childId: string): Connection[] {
  return CONNECTIONS.filter((c) => c.une?.childId === childId);
}
