"use client";

import { useMemo, useState } from "react";
import {
  Circle,
  CircleMarker,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import {
  CERTAINTY,
  NO_UNIT,
  UNIT_COLORS,
  bestCertainty,
  radiusFor,
  spanAt,
  visibleRecords,
  type Certainty,
  type ColorMode,
  type Epoch,
  type HistoricalMapData,
  type HistoricalPlace,
} from "@/lib/map/historical";

interface Props {
  data: HistoricalMapData;
  epoch: Epoch;
  certs: ReadonlySet<Certainty>;
  colorMode: ColorMode;
  selectedId: string | null;
  seeking: boolean;
  onSelect: (id: string) => void;
}

interface Shown {
  place: HistoricalPlace;
  count: number;
  cert: Certainty;
  color: string;
  radius: number;
}

/** Un toque a menos de esta distancia abre el lugar más cercano. */
const TAP_DISTANCE = 26;

type Side = "right" | "left" | "below" | "above";

/** Caja del nombre respecto al centro del círculo, en píxeles. */
function labelBox(
  side: Side,
  radius: number,
  width: number,
): [number, number, number, number] {
  if (side === "right") return [radius + 3, -9, radius + 3 + width, 9];
  if (side === "left") return [-radius - 3 - width, -9, -radius - 3, 9];
  if (side === "below") return [-width / 2, radius + 1, width / 2, radius + 19];
  return [-width / 2, -radius - 19, width / 2, -radius - 1];
}

function labelIcon(text: string, radius: number, width: number, side: Side) {
  const el = document.createElement("span");
  el.textContent = text;
  el.className = "map-place-label";
  const [left, top] = labelBox(side, radius, width);
  el.style.cssText = `left:${left}px;top:${top}px;width:${width}px;text-align:center`;
  return L.divIcon({ className: "", html: el, iconSize: [0, 0] });
}

export function HistoricalLayer({
  data,
  epoch,
  certs,
  colorMode,
  selectedId,
  seeking,
  onSelect,
}: Props) {
  const map = useMap();
  const [tick, setTick] = useState(0);

  const shown = useMemo<Shown[]>(() => {
    const list: Shown[] = [];
    for (const place of data.places) {
      const records = visibleRecords(place, epoch, certs);
      if (records.length === 0) continue;
      const cert = bestCertainty(records);
      let color = CERTAINTY[cert].color;
      if (colorMode !== "certeza") {
        const span = spanAt(
          colorMode === "civil" ? place.civ : place.chu,
          epoch.ref,
        );
        color = (span && UNIT_COLORS[span.u]) || NO_UNIT;
      }
      list.push({
        place,
        count: records.length,
        cert,
        color,
        radius: radiusFor(records.length),
      });
    }
    return list; // los datos vienen de mayor a menor: los chicos quedan encima
  }, [data, epoch, certs, colorMode]);

  const seekAt = useMemo(() => {
    const byPlace = new Map<string, number[]>();
    for (const s of data.seek)
      byPlace.set(s.at, [...(byPlace.get(s.at) ?? []), s.n]);
    return byPlace;
  }, [data]);

  function nearest(at: L.Point, includeSeek: boolean): string | null {
    let best: string | null = null;
    let bestDistance = Infinity;
    const test = (place: HistoricalPlace, radius: number) => {
      const distance = map.latLngToContainerPoint(place.ll).distanceTo(at);
      if (distance - radius > TAP_DISTANCE - 8) return;
      // Si se pisan, gana el círculo grande salvo que se toque el centro del chico.
      const score = distance - radius * 0.7;
      if (score < bestDistance) {
        best = place.id;
        bestDistance = score;
      }
    };
    for (const s of shown) test(s.place, s.radius);
    if (includeSeek)
      for (const p of data.places) if (seekAt.has(p.id)) test(p, 14);
    return best;
  }

  useMapEvents({
    zoomend: () => setTick((t) => t + 1),
    moveend: () => setTick((t) => t + 1),
    click: (e) => {
      const id = nearest(e.containerPoint, seeking);
      if (id) onSelect(id);
    },
  });

  // Nombres que caben sin pisarse; primero el elegido y los de más registros.
  const labels = useMemo(() => {
    void tick;
    if (seeking) return [];
    const size = map.getSize();
    const boxes: [number, number, number, number][] = shown.map((s) => {
      const p = map.latLngToContainerPoint(s.place.ll);
      const r = Math.min(s.radius, 10);
      return [p.x - r, p.y - r, p.x + r, p.y + r];
    });
    const out: { s: Shown; side: Side; width: number }[] = [];
    const order = [...shown].sort(
      (a, b) =>
        Number(b.place.id === selectedId) - Number(a.place.id === selectedId) ||
        b.count - a.count,
    );
    for (const s of order) {
      if (out.length >= 40) break;
      const p = map.latLngToContainerPoint(s.place.ll);
      if (p.x < 0 || p.y < 0 || p.x > size.x || p.y > size.y) continue;
      const width = Math.round(s.place.n.length * 6.9 + 4);
      const own = shown.indexOf(s);
      let best: { side: Side; box: [number, number, number, number] } | null =
        null;
      for (const side of ["right", "left", "below", "above"] as const) {
        const [x1, y1, x2, y2] = labelBox(side, s.radius, width);
        const box: [number, number, number, number] = [
          p.x + x1,
          p.y + y1,
          p.x + x2,
          p.y + y2,
        ];
        if (box[0] < 2 || box[2] > size.x - 2 || box[3] > size.y - 2) continue;
        const clash = boxes.some(
          (b, i) =>
            i !== own &&
            box[0] < b[2] &&
            box[2] > b[0] &&
            box[1] < b[3] &&
            box[3] > b[1],
        );
        if (!clash) {
          best = { side, box };
          break;
        }
        // Los lugares con más registros llevan nombre aunque tapen un círculo.
        const overLabel = boxes
          .slice(shown.length)
          .some(
            (b) =>
              box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1],
          );
        const important = s.count >= 40 || s.place.id === selectedId;
        if (important && !overLabel && !best) best = { side, box };
      }
      if (!best) continue;
      boxes.push(best.box);
      out.push({ s, side: best.side, width });
    }
    return out;
  }, [shown, map, tick, selectedId, seeking]);

  return (
    <>
      {shown
        .filter((s) => s.place.rad)
        .map((s) => (
          <Circle
            key={`zona-${s.place.id}`}
            center={s.place.ll}
            radius={s.place.rad!}
            interactive={false}
            pathOptions={{
              color: s.color,
              weight: 1.5,
              dashArray: "4 5",
              fillOpacity: 0.06,
            }}
          />
        ))}
      {shown.map((s) => {
        const active = s.place.id === selectedId;
        const read = s.cert === 0;
        return (
          <CircleMarker
            key={s.place.id}
            center={s.place.ll}
            radius={s.radius}
            interactive={false}
            pathOptions={{
              color: active ? "#0f172a" : read ? "#ffffff" : s.color,
              weight: active ? 4 : 2,
              dashArray: s.cert >= 2 && !active ? "3 3" : undefined,
              fillColor: read ? s.color : "#ffffff",
              fillOpacity: seeking ? 0.35 : 0.9,
              opacity: seeking ? 0.5 : 1,
            }}
          />
        );
      })}
      {labels.map(({ s, side, width }) => (
        <Marker
          key={`nombre-${s.place.id}`}
          position={s.place.ll}
          interactive={false}
          keyboard={false}
          icon={labelIcon(s.place.n, s.radius, width, side)}
        />
      ))}
      {seeking &&
        data.places
          .filter((p) => seekAt.has(p.id))
          .map((p) => (
            <Marker
              key={`archivo-${p.id}`}
              position={p.ll}
              interactive={false}
              keyboard={false}
              icon={L.divIcon({
                className: "",
                html: `<span class="map-seek-pin">${seekAt.get(p.id)!.join(", ")}</span>`,
                iconSize: [28, 28],
                iconAnchor: [14, 14],
              })}
            />
          ))}
    </>
  );
}
