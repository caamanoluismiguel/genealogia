"use client";

import dynamic from "next/dynamic";

const MapContent = dynamic(() => import("./map-content"), {
  ssr: false,
  loading: () => (
    <p className="p-6 text-sm text-slate-600">Cargando el mapa…</p>
  ),
});

/** Ocupa la pantalla menos el menú de arriba (56) y el de abajo en celular. */
export function MigrationMap() {
  return (
    <div className="h-[calc(100dvh-56px-56px)] min-h-[560px] w-full md:h-[calc(100dvh-56px)]">
      <MapContent />
    </div>
  );
}
