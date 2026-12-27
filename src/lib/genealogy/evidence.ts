/**
 * Evidence catalogue: read documents, open questions and what backs each link.
 * Generated from the expert workbook by scripts/evidencia_desde_libro.py.
 */
import data from "../../data/evidencia.json";
import type { Person } from "./types";

export type DocGroup =
  "nacer" | "boda" | "morir" | "bienes" | "justicia" | "otros";

export interface EvidenceDoc {
  id: string;
  titulo: string;
  tipo: string;
  grupo: DocGroup;
  orden?: string;
  escrita?: string;
  anio?: number;
  lugar?: string;
  archivo: string;
  ref?: string;
  lectura: string;
  leido?: string;
  confianza?: string;
  texto?: string;
  prueba?: string;
  cuidado?: string;
  enlaces?: string[];
  personas?: string[];
}

export interface Lead {
  titulo: string;
  favor?: string;
  contra?: string;
  personas?: string[];
}

export interface OpenQuestion {
  id: string;
  pregunta: string;
  personas?: string[];
  sabe?: string;
  docs?: string[];
  papel: string;
  donde: string;
  estado: string;
  /** "padres": unknown parents of `de`. "lazo": undocumented link from `de` to their child. */
  falta?: "padres" | "lazo";
  de?: string;
  pistas?: Lead[];
}

export const DOCS = data.documentos as EvidenceDoc[];
export const QUESTIONS = data.preguntas as OpenQuestion[];
export const TREE_VERSION: number = data.arbol;

const LINKS = data.lazos as Record<string, string>;
/** Children whose own link is weaker than the best document of their family. */
const CHILD_LINKS = data.lazosHijo as Record<string, string>;
const BACKING = data.respaldo as Record<string, string>;
const DOC_BY_ID = new Map(DOCS.map((d) => [d.id, d]));

export const READ_IN_IMAGE = "Leído en la imagen";

/** Evidence levels, strongest first. `short` is what chips show. */
export type LinkLevel = "leido" | "indirecto" | "sin";

function linkValue(familyId: string | undefined, childId?: string) {
  return familyId
    ? ((childId && CHILD_LINKS[childId]) ?? LINKS[familyId])
    : undefined;
}

/** The link rests on a machine reading of the record that nobody has confirmed. */
export function machineRead(familyId: string | undefined, childId?: string) {
  return linkValue(familyId, childId) === "Solo transcripción automática";
}

/** Links with no document that still have a stated reason: what the site says of each. */
const UNDOCUMENTED = {
  "Dicho por la familia": {
    label: "Dicho por la familia, falta el documento",
    reason: "lo cuenta la familia",
  },
  "Muy probable": {
    label: "Muy probable, falta el documento",
    reason: "es muy probable",
  },
  Deducido: {
    label: "Deducido de otros papeles, falta el documento",
    reason: "se deduce de otros papeles",
  },
} as const;

/** Why the link is there when no document read so far shows it. */
export function undocumented(familyId: string | undefined, childId?: string) {
  const v = linkValue(familyId, childId);
  return v && v in UNDOCUMENTED
    ? UNDOCUMENTED[v as keyof typeof UNDOCUMENTED]
    : undefined;
}

export function linkLevel(
  familyId: string | undefined,
  childId?: string,
): LinkLevel {
  const v = linkValue(familyId, childId);
  if (v === "Documento leído en la imagen") return "leido";
  if (!v || v === "Sin documento" || v in UNDOCUMENTED) return "sin";
  return "indirecto";
}

export const LINK_LABEL: Record<LinkLevel, string> = {
  leido: "Con documento leído",
  indirecto: "Con índice, transcripción automática, catálogo o libro",
  sin: "Sin documento",
};

export function getDoc(id: string): EvidenceDoc | undefined {
  return DOC_BY_ID.get(id);
}

export function docsFor(personId: string): EvidenceDoc[] {
  return DOCS.filter((d) => d.personas?.includes(personId));
}

/** Documents naming both people: the ones that can support a link between them. */
export function docsForPair(a: string, b: string): EvidenceDoc[] {
  return DOCS.filter((d) => d.personas?.includes(a) && d.personas.includes(b));
}

export function questionsFor(personId: string): OpenQuestion[] {
  return QUESTIONS.filter(
    (q) => q.de === personId || q.personas?.includes(personId),
  );
}

export function backingFor(personId: string): string | undefined {
  return BACKING[personId];
}

export const BACKING_HELP: Record<string, string> = {
  "Documento leído en la imagen":
    "Se abrió la fotografía del original y se leyó.",
  "Solo transcripción automática":
    "Una máquina leyó la imagen y nadie la ha confirmado.",
  "Impreso de época": "Está en un periódico, una lista o un libro de la época.",
  "Solo índice":
    "Solo se vio la ficha del índice, no el original. Los índices se equivocan.",
  "Solo catálogo de archivo":
    "Solo se conoce por la descripción del catálogo del archivo.",
  "Genealogía publicada, libro o blog":
    "Lo dice una obra escrita después, que no muestra el documento.",
  "Árbol publicado por otra persona": "Sirve de pista, no de prueba.",
  "Dato de familia, sin documento":
    "Lo cuenta la familia. No hay papel que lo muestre.",
};

const MONTHS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

/** "1889-10-04" -> "4 oct 1889". A doubtful or approximate date keeps the source's own words. */
export function docDate(d: EvidenceDoc): string {
  const written = d.escrita ?? "sin fecha";
  const m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(d.orden ?? "");
  if (!m || !m[2]) return written;
  if (!m[3] && /\?|\d a \d/.test(written)) return written;
  const text = [m[3] ? Number(m[3]) : "", MONTHS[Number(m[2]) - 1], m[1]]
    .filter(Boolean)
    .join(" ");
  return written.includes("?") ? `${text} [?]` : text;
}

/** A citation another researcher can check without opening this site. */
export function citation(d: EvidenceDoc): string {
  const parts = [
    `«${d.titulo}»`,
    [d.lugar, docDate(d)].filter(Boolean).join(", "),
    [d.archivo, d.ref].filter(Boolean).join(", "),
    `${d.lectura}${d.leido ? ` (${d.leido})` : ""}`,
  ];
  return `${parts.join(". ")}.${d.enlaces?.length ? ` ${d.enlaces.join(" ")}` : ""}`;
}

const LIVING_AFTER = 1926;

const year = (s?: string) => s?.match(/\d{4}/)?.[0];

export function mayBeAlive(p: Person): boolean {
  return !p.deathDate && Number(year(p.birthDate) ?? 0) >= LIVING_AFTER;
}

/** Dates to show in public. Someone who may be alive gets a year and nothing else. */
export function publicDates(p: Person): string {
  if (mayBeAlive(p)) return year(p.birthDate) ?? "";
  const tidy = (s?: string) =>
    s
      ?.replace(/^<(\d{4}).*/, "antes de $1")
      .replace(/^~(\d{4}).*/, "hacia $1")
      .replace(/^(\d{4})-.*/, "$1");
  const b = tidy(p.birthDate);
  const d = tidy(p.deathDate);
  if (b && d) return `${b} – ${d}`;
  if (b) return `n. ${b}`;
  return d ? `m. ${d}` : "";
}
