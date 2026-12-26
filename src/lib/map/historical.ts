/**
 * Lógica del mapa histórico: épocas, certeza y jurisdicciones.
 *
 * Los datos vienen de src/data/historical-map.json, que se genera a partir del
 * libro para expertos y de la investigación de jurisdicciones (ver
 * docs/MAPA-HISTORICO-2026-12.md). Nada aquí deduce parentescos.
 */

/** 0 leído en el documento, 1 índice o publicación, 2 deducción, 3 tradición */
export type Certainty = 0 | 1 | 2 | 3;

/** [nombre, papel en el documento] */
export type RecordPerson = [string, string];

export interface PlaceRecord {
  /** año para ordenar y filtrar */
  y: number;
  /** fecha como se conoce */
  d: string;
  /** tipo de registro (posición en `words`) */
  t: number;
  c: Certainty;
  /** cómo se leyó (posición en `words`) */
  h: number;
  /** archivo o libro (posición en `words`, -1 si no hay) */
  s: number;
  p: RecordPerson[];
  id?: string;
  u?: string;
  n?: string;
  q?: string;
  k?: string;
  /** fecha del índice que no puede ser */
  b?: string;
  /** duda sobre el lugar */
  w?: string;
}

export interface JurisdictionSpan {
  a: number;
  b: number;
  t: string;
  /** parroquia (solo iglesia) */
  p?: string;
  /** unidad corta para el color */
  u: string;
  c: "doc" | "ded" | "dud";
  n: string;
  /** [posición en `sources`, cita] */
  f: [number, string][];
}

export interface HistoricalPlace {
  id: string;
  n: string;
  h: string;
  ll: [number, number];
  /** 0 exacta, 1 aproximada, 2 sin confirmar */
  x: 0 | 1 | 2;
  co: 0 | 1;
  a: string[];
  r: PlaceRecord[];
  why?: string;
  /** radio en metros de la zona posible */
  rad?: number;
  civ?: JurisdictionSpan[];
  chu?: JurisdictionSpan[];
}

export interface SeekEntry {
  n: number;
  at: string;
  a: string;
  q: string;
  y: string;
  no: string;
  zone: string[];
}

export interface HistoricalMapData {
  v: string;
  places: HistoricalPlace[];
  words: string[];
  sources: [string, string, string | null][];
  seek: SeekEntry[];
  unplaced: {
    colombia: number;
    lista: [string, number][];
    reservados: number;
    sinFecha: number;
  };
}

export interface Epoch {
  id: string;
  label: string;
  from: number;
  to: number;
  /** año que se usa para colorear por jurisdicción */
  ref: number;
  text: string;
}

export const EPOCHS: Epoch[] = [
  {
    id: "todas",
    label: "Todas",
    from: 0,
    to: 9999,
    ref: 1869,
    text: "Cada círculo es un lugar donde un registro nombra a un Caamaño. La cercanía no prueba parentesco.",
  },
  {
    id: "colonia",
    label: "Hasta 1809",
    from: 0,
    to: 1809,
    ref: 1772,
    text: "Colonia. En 1772 Río Viejo era del curato de Norosí, en la provincia y el obispado de Cartagena. Un catálogo lo pone en 1791 en Tamalameque, provincia de Santa Marta: sin resolver.",
  },
  {
    id: "independencia",
    label: "1810 a 1825",
    from: 1810,
    to: 1825,
    ref: 1824,
    text: "Independencia. En 1824 Rioviejo debió quedar en el cantón de Simití, provincia de Cartagena. El «Departamento del Magdalena» de esos años incluía a Cartagena, Santa Marta y Riohacha.",
  },
  {
    id: "mompos",
    label: "1826 a 1856",
    from: 1826,
    to: 1856,
    ref: 1835,
    text: "Provincia de Mompós. Rioviejo era de su cantón de Simití. El Banco pasó de la provincia de Santa Marta a la de Mompós en 1853.",
  },
  {
    id: "estados",
    label: "1857 a 1885",
    from: 1857,
    to: 1885,
    ref: 1874,
    text: "Estados. En 1857 la provincia de Mompós se partió por el río: Rioviejo quedó en Bolívar y El Banco en el Magdalena. Los libros de Rioviejo de 1868 en adelante ya son de la diócesis de Santa Marta.",
  },
  {
    id: "departamentos",
    label: "Desde 1886",
    from: 1886,
    to: 9999,
    ref: 1889,
    text: "Departamentos. Rioviejo en Bolívar y El Banco en el Magdalena. En 1889 Morales todavía era de la diócesis de Santa Marta.",
  },
];

export const CERTAINTY: {
  id: Certainty;
  label: string;
  short: string;
  color: string;
}[] = [
  { id: 0, label: "Leído en el documento", short: "Leído", color: "#0f766e" },
  {
    id: 1,
    label: "Solo índice o publicación",
    short: "Índice",
    color: "#b45309",
  },
  { id: 2, label: "Deducción", short: "Deducción", color: "#6d28d9" },
  {
    id: 3,
    label: "Tradición de la familia",
    short: "Tradición",
    color: "#be185d",
  },
];

export type ColorMode = "certeza" | "civil" | "iglesia";

/** Colores por jurisdicción. Lo que no está aquí se pinta gris. */
export const UNIT_COLORS: Record<string, string> = {
  Cartagena: "#c2410c",
  "Santa Marta": "#0369a1",
  Mompós: "#7c3aed",
  Ocaña: "#a16207",
  Sabanilla: "#be185d",
  Bolívar: "#c2410c",
  Magdalena: "#0369a1",
  Santander: "#a16207",
  Atlántico: "#be185d",
  Magangué: "#7c3aed",
  "Sin fecha exacta": "#57534e",
};
export const NO_UNIT = "#a8a29e";

/** Tramo de jurisdicción vigente en un año. */
export function spanAt(
  spans: JurisdictionSpan[] | undefined,
  year: number,
): JurisdictionSpan | undefined {
  // Dos tramos pueden tocarse en el año del cambio: vale el que tiene fuente
  // directa y, si no, el que empieza.
  const at = spans?.filter((s) => year >= s.a && year <= s.b) ?? [];
  return at.find((s) => s.c === "doc") ?? at.at(-1);
}

/** Registros de un lugar que pasan los filtros. */
export function visibleRecords(
  place: HistoricalPlace,
  epoch: Epoch,
  certs: ReadonlySet<Certainty>,
): PlaceRecord[] {
  return place.r.filter(
    (r) =>
      certs.has(r.c) &&
      (epoch.id === "todas" || (!r.b && r.y >= epoch.from && r.y <= epoch.to)),
  );
}

/** Certeza más fuerte de una lista de registros. */
export function bestCertainty(records: PlaceRecord[]): Certainty {
  return records.reduce<Certainty>((m, r) => (r.c < m ? r.c : m), 3);
}

/** Radio del círculo en píxeles, por área. */
export function radiusFor(count: number): number {
  return Math.min(18, 5 + Math.sqrt(count) * 1.1);
}

/** Dirección completa de una fuente ("fs:" abrevia FamilySearch). */
export function recordUrl(u?: string): string | undefined {
  if (!u) return undefined;
  return u.startsWith("fs:")
    ? `https://www.familysearch.org/ark:/61903/${u.slice(3)}`
    : u;
}

/** Texto sin tildes ni mayúsculas, para buscar. */
export function plain(s: string): string {
  return s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}
