"use client";

import { useState } from "react";
import {
  CERTAINTY,
  EPOCHS,
  NO_UNIT,
  UNIT_COLORS,
  type Certainty,
  type ColorMode,
  type Epoch,
} from "@/lib/map/historical";

interface Props {
  epoch: Epoch;
  onEpoch: (id: string) => void;
  certs: ReadonlySet<Certainty>;
  onCerts: (next: ReadonlySet<Certainty>) => void;
  colorMode: ColorMode;
  onColorMode: (mode: ColorMode) => void;
  onSeek: () => void;
  onList: () => void;
}

const COLOR_MODES: [ColorMode, string][] = [
  ["certeza", "Certeza"],
  ["civil", "Provincia o Estado"],
  ["iglesia", "Obispado"],
];

/** Unidades que existen en el año de referencia de la época. */
function legendUnits(mode: ColorMode, epoch: Epoch): string[] {
  if (mode === "iglesia")
    return epoch.ref < 1864 && epoch.ref > 1772
      ? ["Cartagena", "Santa Marta", "Sin fecha exacta"]
      : ["Cartagena", "Santa Marta"];
  if (epoch.ref < 1826) return ["Cartagena", "Santa Marta"];
  if (epoch.ref < 1857) return ["Mompós", "Santa Marta", "Cartagena"];
  return ["Bolívar", "Magdalena"];
}

export function HistoricalControls({
  epoch,
  onEpoch,
  certs,
  onCerts,
  colorMode,
  onColorMode,
  onSeek,
  onList,
}: Props) {
  const [open, setOpen] = useState(false);

  function toggle(id: Certainty) {
    const next = new Set(certs);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onCerts(next);
  }

  return (
    <div className="mt-2 space-y-2">
      <div
        role="group"
        aria-label="Época"
        className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 md:mx-0 md:flex-wrap md:px-0"
      >
        {EPOCHS.map((e) => (
          <button
            key={e.id}
            type="button"
            aria-pressed={e.id === epoch.id}
            onClick={() => onEpoch(e.id)}
            className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors md:min-h-9 ${
              e.id === epoch.id
                ? "border-teal-700 bg-teal-700 text-white"
                : "border-slate-300 bg-white text-slate-700 hover:border-teal-400"
            }`}
          >
            {e.label}
          </button>
        ))}
      </div>

      <p className="max-w-3xl text-sm leading-snug text-slate-700">
        {epoch.text}
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:border-teal-400 md:min-h-9"
        >
          Filtros
          {certs.size < 4 ? ` (${certs.size}/4)` : ""}
        </button>
        <button
          type="button"
          onClick={onSeek}
          className="min-h-11 rounded-lg border border-teal-300 bg-teal-50 px-3 text-sm font-medium text-teal-800 hover:bg-teal-100 md:min-h-9"
        >
          Dónde buscar
        </button>
        <button
          type="button"
          onClick={onList}
          className="min-h-11 rounded-lg px-3 text-sm font-medium text-slate-700 underline-offset-2 hover:underline lg:hidden"
        >
          Lista
        </button>
      </div>

      {open && (
        <div className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 md:grid-cols-2">
          <fieldset>
            <legend className="mb-1 text-sm font-semibold text-slate-800">
              Qué tan seguro es
            </legend>
            {CERTAINTY.map((c) => (
              <label
                key={c.id}
                className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-700 md:min-h-8"
              >
                <input
                  type="checkbox"
                  checked={certs.has(c.id)}
                  onChange={() => toggle(c.id)}
                  className="size-5 accent-teal-700"
                />
                <span
                  aria-hidden
                  className="inline-block size-4 shrink-0 rounded-full border-2"
                  style={{
                    borderColor: c.color,
                    borderStyle: c.id >= 2 ? "dashed" : "solid",
                    background: c.id === 0 ? c.color : "#fff",
                  }}
                />
                {c.label}
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend className="mb-1 text-sm font-semibold text-slate-800">
              Pintar por
            </legend>
            {COLOR_MODES.map(([id, label]) => (
              <label
                key={id}
                className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-700 md:min-h-8"
              >
                <input
                  type="radio"
                  name="map-color"
                  checked={colorMode === id}
                  onChange={() => onColorMode(id)}
                  className="size-5 accent-teal-700"
                />
                {label}
              </label>
            ))}
          </fieldset>
        </div>
      )}

      {colorMode !== "certeza" && (
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700">
          <span className="font-medium">
            {colorMode === "civil" ? "Gobierno" : "Obispado"} en {epoch.ref}:
          </span>
          {legendUnits(colorMode, epoch).map((u) => (
            <span key={u} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden
                className="inline-block size-3 rounded-full"
                style={{ background: UNIT_COLORS[u] }}
              />
              {u}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className="inline-block size-3 rounded-full"
              style={{ background: NO_UNIT }}
            />
            otra, o sin investigar
          </span>
        </p>
      )}
    </div>
  );
}
