import { POI_ICONS } from "@/data/places-of-interest";

const COUNTRIES: [string, string][] = [
  ["Colombia", "#10B981"],
  ["Rep. Dominicana", "#F59E0B"],
  ["Ecuador", "#0EA5E9"],
  ["Argentina", "#8B5CF6"],
  ["EEUU (Ellis Island)", "#EF4444"],
  ["Uruguay", "#EC4899"],
];

const POI_LABELS: Record<keyof typeof POI_ICONS, string> = {
  church: "Iglesia o capilla",
  castle: "Castillo o fortaleza",
  city: "Ciudad",
  port: "Puerto",
  landmark: "Lugar histórico",
};

/** Leyenda de las rutas. Cerrada al abrir, para no tapar el mapa en celular. */
export function RoutesLegend() {
  return (
    <details className="absolute bottom-12 left-3 z-[500] max-h-[80%] overflow-y-auto rounded-lg border border-slate-200 bg-white/95 text-xs shadow-md">
      <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-semibold text-slate-700">
        Qué significa cada línea
      </summary>
      <div className="space-y-1 px-3 pb-3 text-slate-600">
        {COUNTRIES.map(([name, color]) => (
          <div key={name} className="flex items-center gap-2">
            <span
              className="inline-block h-0.5 w-4"
              style={{ background: color }}
            />
            {name}
          </div>
        ))}
        <p className="max-w-52 pt-1">
          Rayas: hay registros de pasajeros o una genealogía publicada. Puntos
          finos: solo lo cuenta la familia, sin documento.
        </p>
        <div className="mt-2 border-t border-slate-200 pt-2">
          {(Object.keys(POI_LABELS) as (keyof typeof POI_ICONS)[]).map((k) => (
            <div key={k} className="flex items-center gap-2">
              <span>{POI_ICONS[k].emoji}</span>
              {POI_LABELS[k]}
            </div>
          ))}
        </div>
      </div>
    </details>
  );
}
