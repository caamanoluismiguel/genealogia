"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import type { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import rawData from "@/data/historical-map.json";
import {
  EPOCHS,
  type Certainty,
  type ColorMode,
  type HistoricalMapData,
} from "@/lib/map/historical";
import { HistoricalLayer } from "./historical-layer";
import { HistoricalControls } from "./historical-controls";
import { PlacePanel, type PanelView } from "./place-panel";
import { RoutesLayer } from "./routes-layer";
import { RoutesLegend } from "./routes-legend";

const DATA = rawData as unknown as HistoricalMapData;

/** De El Banco a Morales y Mompós: la zona donde está la familia. */
const RIVER_BOUNDS: [[number, number], [number, number]] = [
  [7.9, -74.8],
  [9.4, -73.45],
];

/** Vistas rápidas: al cambiar de época los lugares pueden quedar lejos. */
const VIEWS: [string, [[number, number], [number, number]]][] = [
  ["Río", RIVER_BOUNDS],
  [
    "Colombia",
    [
      [0.5, -78.5],
      [11.6, -71.8],
    ],
  ],
  [
    "Todo",
    [
      [-38, -92],
      [50, 5],
    ],
  ],
];

type Mode = "lugares" | "rutas";

/** Lleva el mapa a la vista de cada modo cuando cambia. */
function ViewSetter({ mode }: { mode: Mode }) {
  const map = useMap();
  useEffect(() => {
    map.closePopup();
    if (mode === "lugares") map.fitBounds(RIVER_BOUNDS);
    else map.setView([15, -35], map.getSize().x < 640 ? 2 : 3);
  }, [map, mode]);
  return null;
}

/** Leaflet no se entera solo de que su caja cambió de tamaño. */
function ResizeWatcher() {
  const map = useMap();
  useEffect(() => {
    const watcher = new ResizeObserver(() => map.invalidateSize());
    watcher.observe(map.getContainer());
    return () => watcher.disconnect();
  }, [map]);
  return null;
}

interface MapContentProps {
  /** Fondo distinto al de OpenStreetMap, para verlo donde no carga. */
  base?: React.ReactNode;
}

export default function MapContent({ base }: MapContentProps) {
  const [mode, setMode] = useState<Mode>("lugares");
  const [epochId, setEpochId] = useState("todas");
  const [certs, setCerts] = useState<ReadonlySet<Certainty>>(
    () => new Set<Certainty>([0, 1, 2, 3]),
  );
  const [colorMode, setColorMode] = useState<ColorMode>("certeza");
  const [view, setView] = useState<PanelView>({ kind: "list" });
  const [panelOpen, setPanelOpen] = useState(false);
  const mapRef = useRef<LeafletMap | null>(null);

  const epoch = EPOCHS.find((e) => e.id === epochId) ?? EPOCHS[0];
  const placeById = useMemo(
    () => new Map(DATA.places.map((p) => [p.id, p])),
    [],
  );

  /** En celular la ficha tapa la parte de abajo: el punto queda arriba. */
  function centerAbovePanel(ll: [number, number], zoom: number) {
    const map = mapRef.current;
    if (!map) return;
    const point = map.project(ll, zoom);
    if (map.getSize().x < 1024) point.y += map.getSize().y * 0.3;
    map.setView(map.unproject(point, zoom), zoom);
  }

  function openPlace(id: string, zoomIn: boolean, search?: string) {
    setView({ kind: "place", id, search });
    setPanelOpen(true);
    const place = placeById.get(id);
    const map = mapRef.current;
    if (!place || !map) return;
    const small = window.matchMedia("(max-width: 1023px)").matches;
    if (zoomIn || small)
      centerAbovePanel(
        place.ll,
        zoomIn ? Math.max(map.getZoom(), 9) : map.getZoom(),
      );
  }

  function openSeek() {
    setView({ kind: "seek" });
    setPanelOpen(true);
    const map = mapRef.current;
    if (!map) return;
    const small = window.matchMedia("(max-width: 1023px)").matches;
    // En celular solo cabe la zona del río; los demás archivos están en la lista.
    map.fitBounds(
      small ? RIVER_BOUNDS : DATA.seek.map((s) => placeById.get(s.at)!.ll),
      {
        paddingTopLeft: small ? [0, 0] : [40, 40],
        paddingBottomRight: small ? [0, map.getSize().y * 0.6] : [40, 40],
      },
    );
  }

  const tab = (id: Mode, label: string) => (
    <button
      type="button"
      onClick={() => setMode(id)}
      aria-pressed={mode === id}
      className={`min-h-11 flex-1 rounded-md px-3 text-sm font-medium transition-colors md:min-h-9 md:flex-none ${
        mode === id
          ? "bg-white text-teal-800 shadow-sm"
          : "text-slate-600 hover:text-slate-900"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-slate-200 bg-white px-3 py-2 md:px-6">
        <div className="flex rounded-lg bg-slate-100 p-1 md:inline-flex">
          {tab("lugares", "Lugares y épocas")}
          {tab("rutas", "Rutas de migración")}
        </div>
        {mode === "lugares" && (
          <HistoricalControls
            epoch={epoch}
            onEpoch={setEpochId}
            certs={certs}
            onCerts={setCerts}
            colorMode={colorMode}
            onColorMode={setColorMode}
            onSeek={openSeek}
            onList={() => {
              setView({ kind: "list" });
              setPanelOpen(true);
            }}
          />
        )}
      </div>

      <div className="relative flex min-h-0 flex-1">
        {/* isolate: los controles de Leaflet no tapan el menú de abajo */}
        <div className="relative isolate z-0 min-w-0 flex-1">
          <MapContainer
            ref={mapRef}
            bounds={RIVER_BOUNDS}
            style={{ height: "100%", width: "100%", background: "#dbe7ec" }}
            scrollWheelZoom
          >
            {base ?? (
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
            )}
            <ResizeWatcher />
            <ViewSetter mode={mode} />
            {mode === "rutas" ? (
              <RoutesLayer />
            ) : (
              <HistoricalLayer
                data={DATA}
                epoch={epoch}
                certs={certs}
                colorMode={colorMode}
                selectedId={view.kind === "place" ? view.id : null}
                seeking={view.kind === "seek"}
                onSelect={(id) => openPlace(id, false)}
              />
            )}
          </MapContainer>
          {mode === "rutas" ? (
            <RoutesLegend />
          ) : (
            <div
              role="group"
              aria-label="Acercar a"
              className={`absolute top-2.5 right-2.5 z-[500] overflow-hidden rounded-lg border border-slate-300 bg-white shadow-sm ${panelOpen ? "hidden md:flex" : "flex"}`}
            >
              {VIEWS.map(([label, bounds]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setPanelOpen(false);
                    mapRef.current?.fitBounds(bounds);
                  }}
                  className="min-h-11 border-l border-slate-200 px-3 text-sm font-medium text-slate-700 first:border-l-0 hover:bg-slate-50 md:min-h-9"
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {mode === "lugares" && (
          <PlacePanel
            data={DATA}
            epoch={epoch}
            certs={certs}
            view={view}
            open={panelOpen}
            onView={setView}
            onOpenPlace={(id, search) => openPlace(id, true, search)}
            onClose={() => {
              setPanelOpen(false);
              setView({ kind: "list" });
            }}
          />
        )}
      </div>
    </div>
  );
}
