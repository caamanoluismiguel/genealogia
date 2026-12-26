import { describe, expect, it } from "vitest";
import raw from "../../data/historical-map.json";
import {
  EPOCHS,
  spanAt,
  visibleRecords,
  type Certainty,
  type HistoricalMapData,
} from "./historical";

const data = raw as unknown as HistoricalMapData;
const all = new Set<Certainty>([0, 1, 2, 3]);
const get = (id: string) => data.places.find((p) => p.id === id)!;

describe("datos del mapa histórico", () => {
  it("cada lugar tiene punto válido, id único y al menos un registro", () => {
    expect(new Set(data.places.map((p) => p.id)).size).toBe(data.places.length);
    for (const p of data.places) {
      expect(Math.abs(p.ll[0])).toBeLessThan(90);
      expect(Math.abs(p.ll[1])).toBeLessThan(180);
      expect(p.r.length).toBeGreaterThan(0);
    }
  });

  it("los índices a palabras y fuentes existen", () => {
    for (const p of data.places) {
      for (const r of p.r) {
        expect(data.words[r.t]).toBeTruthy();
        expect(data.words[r.h]).toBeTruthy();
        expect(r.s === -1 || !!data.words[r.s]).toBe(true);
      }
      for (const s of [...(p.civ ?? []), ...(p.chu ?? [])])
        for (const [i] of s.f) expect(data.sources[i]).toBeTruthy();
    }
  });

  it("no publica registros recientes salvo los documentos del árbol", () => {
    for (const p of data.places)
      for (const r of p.r)
        if (r.y > 1926) expect(r.id).toMatch(/^D1(51|52|57|58)$/);
  });

  it("las fechas imposibles del índice no entran en ninguna época", () => {
    for (const e of EPOCHS.slice(1))
      for (const p of data.places)
        for (const r of visibleRecords(p, e, all)) expect(r.b).toBeUndefined();
  });

  it("los tramos van en orden", () => {
    for (const p of data.places)
      for (const spans of [p.civ ?? [], p.chu ?? []])
        spans.forEach((s, i) => {
          expect(s.a).toBeLessThanOrEqual(s.b);
          if (i > 0) expect(s.a).toBeGreaterThanOrEqual(spans[i - 1].b);
        });
  });

  it("en 1869 Rioviejo y El Banco están en Estados distintos", () => {
    expect(spanAt(get("rioviejo").civ, 1869)?.u).toBe("Bolívar");
    expect(spanAt(get("el-banco").civ, 1869)?.u).toBe("Magdalena");
    expect(spanAt(get("rioviejo").chu, 1869)?.u).toBe("Santa Marta");
    expect(spanAt(get("el-banco").chu, 1869)?.u).toBe("Santa Marta");
  });

  it("en el año del cambio manda el tramo con fuente", () => {
    expect(spanAt(get("morales").chu, 1889)?.u).toBe("Santa Marta");
    expect(spanAt(get("simiti").chu, 1864)?.u).toBe("Santa Marta");
  });

  it("no nombra a personas que pueden estar vivas", () => {
    const text = JSON.stringify(raw);
    for (const name of [
      "Garizábal",
      "Garizabal",
      "Fambrant",
      "Persona privada",
    ])
      expect(text).not.toContain(name);
  });

  it("los archivos por buscar apuntan a lugares que existen", () => {
    for (const s of data.seek)
      for (const id of [s.at, ...s.zone]) expect(get(id)).toBeTruthy();
  });
});
