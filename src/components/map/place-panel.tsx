"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CERTAINTY,
  bestCertainty,
  plain,
  recordUrl,
  spanAt,
  visibleRecords,
  type Certainty,
  type Epoch,
  type HistoricalMapData,
  type HistoricalPlace,
  type JurisdictionSpan,
  type PlaceRecord,
} from "@/lib/map/historical";

export type PanelView =
  | { kind: "list" }
  | { kind: "place"; id: string; search?: string }
  | { kind: "seek" };

interface Props {
  data: HistoricalMapData;
  epoch: Epoch;
  certs: ReadonlySet<Certainty>;
  view: PanelView;
  open: boolean;
  onView: (view: PanelView) => void;
  onOpenPlace: (id: string, search?: string) => void;
  onClose: () => void;
}

const PAGE = 15;

const SPAN_CERTAINTY: Record<JurisdictionSpan["c"], string> = {
  doc: "con fuente",
  ded: "deducido",
  dud: "dudoso",
};

function spanYears(s: JurisdictionSpan): string {
  if (s.b >= 2026) return `desde ${s.a}`;
  return s.a === s.b ? `${s.a}` : `${s.a} a ${s.b}`;
}

/** El registro nombra a alguien que coincide con lo buscado. */
function namesPerson(record: PlaceRecord, search: string): boolean {
  const q = plain(search);
  return (
    record.p.some(([name]) => plain(name).includes(q)) ||
    (!!record.n && plain(record.n).includes(q))
  );
}

function Dot({ c }: { c: Certainty }) {
  const info = CERTAINTY[c];
  return (
    <span
      role="img"
      aria-label={info.label}
      title={info.label}
      className="mt-1.5 inline-block size-3 shrink-0 rounded-full border-2"
      style={{
        borderColor: info.color,
        borderStyle: c >= 2 ? "dashed" : "solid",
        background: c === 0 ? info.color : "#fff",
      }}
    />
  );
}

function SpanItem({
  span,
  sources,
}: {
  span: JurisdictionSpan;
  sources: HistoricalMapData["sources"];
}) {
  return (
    <li className="border-l-2 border-slate-200 pl-3">
      <p className="text-sm text-slate-900">
        <span className="font-semibold tabular-nums">{spanYears(span)}:</span>{" "}
        {span.t}
        {span.p && <span className="text-slate-700">. {span.p}</span>}
      </p>
      <details className="text-sm text-slate-600">
        <summary className="inline-flex min-h-8 cursor-pointer items-center text-teal-800 underline-offset-2 hover:underline">
          {SPAN_CERTAINTY[span.c]}
          {span.f.length > 0 &&
            `, ${span.f.length} fuentes`.replace(/1 fuentes$/, "1 fuente")}
        </summary>
        {span.n && <p className="mb-1">{span.n}</p>}
        <ul className="space-y-2 pb-2">
          {span.f.map(([i, quote], k) => {
            const [title, author, url] = sources[i];
            return (
              <li key={k} className="break-words">
                {url ? (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal-800 underline"
                  >
                    {title}
                  </a>
                ) : (
                  title
                )}
                {author && `, ${author}`}
                {quote && <span className="block italic">«{quote}»</span>}
              </li>
            );
          })}
        </ul>
      </details>
    </li>
  );
}

function Jurisdiction({
  title,
  spans,
  epoch,
  sources,
}: {
  title: string;
  spans?: JurisdictionSpan[];
  epoch: Epoch;
  sources: HistoricalMapData["sources"];
}) {
  const all = epoch.id === "todas";
  if (!spans?.length)
    return (
      <div>
        <h4 className="text-sm font-semibold text-slate-800">{title}</h4>
        <p className="text-sm text-slate-600">
          Sin investigar para este lugar.
        </p>
      </div>
    );
  const at1869 = spanAt(spans, 1869);
  const main = all
    ? at1869
      ? [at1869]
      : spans.slice(0, 1)
    : spans.filter((s) => s.a <= epoch.to && s.b >= epoch.from);
  const rest = spans.filter((s) => !main.includes(s));
  return (
    <div>
      <h4 className="mb-1 text-sm font-semibold text-slate-800">
        {title}
        {all && at1869 && (
          <span className="font-normal text-slate-600"> en 1869</span>
        )}
      </h4>
      <ul className="space-y-2">
        {main.map((s) => (
          <SpanItem key={`${s.a}-${s.t}`} span={s} sources={sources} />
        ))}
      </ul>
      {rest.length > 0 && (
        <details className="mt-1">
          <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-medium text-teal-800 underline-offset-2 hover:underline md:min-h-8">
            Ver las otras épocas ({rest.length})
          </summary>
          <ul className="mt-1 space-y-2">
            {rest.map((s) => (
              <SpanItem key={`${s.a}-${s.t}`} span={s} sources={sources} />
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function RecordItem({
  record,
  words,
}: {
  record: PlaceRecord;
  words: string[];
}) {
  const url = recordUrl(record.u);
  const type = words[record.t];
  const people = record.p
    .map(([name, role]) => (role ? `${name} (${role.toLowerCase()})` : name))
    .join(", ");
  return (
    <li className="flex gap-3 py-3">
      <Dot c={record.c} />
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-medium text-slate-900">
          <span className="tabular-nums">
            {record.b ? "Fecha dudosa" : record.d}
          </span>
          {". "}
          {record.n ?? type}
        </p>
        {!record.n && people && <p className="text-slate-700">{people}</p>}
        {record.b && <p className="text-amber-800">{record.b}</p>}
        {record.w && <p className="text-amber-800">{record.w}</p>}
        <details className="text-slate-600">
          <summary className="inline-flex min-h-9 cursor-pointer items-center text-teal-800 underline-offset-2 hover:underline md:min-h-7">
            {CERTAINTY[record.c].short} y fuente
          </summary>
          <div className="space-y-1 pb-1 break-words">
            {record.q && <p className="text-slate-800">{record.q}</p>}
            {record.n && people && <p>Nombra a: {people}.</p>}
            {record.k && <p>Cuidado: {record.k}</p>}
            <p>
              {words[record.h]}.{record.s >= 0 && ` ${words[record.s]}.`}
            </p>
            {url && (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center text-teal-800 underline"
              >
                {url.includes("familysearch.org")
                  ? "Ver la imagen (pide tu cuenta de FamilySearch)"
                  : "Ver la fuente"}
              </a>
            )}
          </div>
        </details>
      </div>
    </li>
  );
}

function PlaceDetail({
  place,
  data,
  epoch,
  certs,
  search,
}: {
  place: HistoricalPlace;
  data: HistoricalMapData;
  epoch: Epoch;
  certs: ReadonlySet<Certainty>;
  /** nombre que se buscó en la lista antes de abrir el lugar */
  search?: string;
}) {
  const [limit, setLimit] = useState(PAGE);
  const [showAll, setShowAll] = useState(false);
  // Lo leído va primero: es lo que vale como prueba.
  const every = useMemo(
    () =>
      [...visibleRecords(place, epoch, certs)].sort(
        (a, b) =>
          Number(a.c === 1) - Number(b.c === 1) ||
          Number(!!a.b) - Number(!!b.b) ||
          a.y - b.y,
      ),
    [place, epoch, certs],
  );
  const matching = useMemo(
    () => (search ? every.filter((r) => namesPerson(r, search)) : []),
    [every, search],
  );
  const records = matching.length > 0 && !showAll ? matching : every;
  const read = records.filter((r) => r.c === 0).length;
  const seek = data.seek.filter(
    (s) => s.at === place.id || s.zone.includes(place.id),
  );
  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm text-slate-600">
          {place.x === 2 ? "" : "Hoy: "}
          {place.h}
        </p>
        {place.a.length > 0 && (
          <p className="text-sm text-slate-600">
            En los registros: {place.a.join("; ")}
          </p>
        )}
        {place.why && (
          <p className="mt-2 rounded-md bg-amber-50 p-2 text-sm text-amber-900">
            {place.x === 0
              ? ""
              : place.x === 1
                ? "Ubicación aproximada. "
                : "Ubicación sin confirmar. "}
            {place.why}
          </p>
        )}
      </div>

      {place.co === 1 && (
        <div className="space-y-3 rounded-lg bg-slate-50 p-3">
          <h3 className="font-serif text-base font-semibold text-slate-950">
            A quién pertenecía
          </h3>
          <Jurisdiction
            title="Gobierno"
            spans={place.civ}
            epoch={epoch}
            sources={data.sources}
          />
          <Jurisdiction
            title="Iglesia"
            spans={place.chu}
            epoch={epoch}
            sources={data.sources}
          />
        </div>
      )}

      {seek.length > 0 && (
        <div className="rounded-lg border border-teal-200 bg-teal-50 p-3">
          <h3 className="font-serif text-base font-semibold text-teal-950">
            Dónde seguir buscando
          </h3>
          <ul className="mt-1 space-y-1 text-sm text-teal-950">
            {seek.map((s) => (
              <li key={s.n}>
                <span className="font-medium">
                  {s.n}. {s.a}:
                </span>{" "}
                {s.q}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h3 className="font-serif text-base font-semibold text-slate-950">
          {records.length === 1 ? "1 registro" : `${records.length} registros`}
          <span className="font-sans text-sm font-normal text-slate-600">
            , {read} {read === 1 ? "leído" : "leídos"} en el documento
          </span>
        </h3>
        {records !== every && (
          <p className="flex flex-wrap items-center gap-x-3 text-sm text-slate-700">
            Solo los que nombran a «{search}».
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="min-h-11 font-medium text-teal-800 underline md:min-h-8"
            >
              Ver los {every.length}
            </button>
          </p>
        )}
        {records.length === 0 && (
          <p className="text-sm text-slate-600">
            Con estos filtros no queda ninguno.
          </p>
        )}
        <ul className="divide-y divide-slate-200">
          {records.slice(0, limit).map((r, i) => (
            <RecordItem
              key={`${r.y}-${r.id ?? ""}-${i}`}
              record={r}
              words={data.words}
            />
          ))}
        </ul>
        {records.length > limit && (
          <button
            type="button"
            onClick={() => setLimit(limit + 40)}
            className="min-h-11 w-full rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700"
          >
            Ver más ({records.length - limit})
          </button>
        )}
      </div>
    </div>
  );
}

function PlaceList({
  data,
  epoch,
  certs,
  onOpenPlace,
}: Pick<Props, "data" | "epoch" | "certs" | "onOpenPlace">) {
  const [query, setQuery] = useState("");
  const rows = useMemo(() => {
    const q = plain(query.trim());
    return data.places
      .map((place) => ({ place, records: visibleRecords(place, epoch, certs) }))
      .filter(
        ({ place, records }) =>
          records.length > 0 &&
          (!q ||
            plain(`${place.n} ${place.h} ${place.a.join(" ")}`).includes(q) ||
            records.some((r) => namesPerson(r, q))),
      )
      .sort(
        (a, b) =>
          b.place.co - a.place.co || b.records.length - a.records.length,
      );
  }, [data, epoch, certs, query]);
  const { unplaced } = data;
  return (
    <div>
      <label className="block text-sm text-slate-700" htmlFor="map-search">
        Busca un lugar o una persona
      </label>
      <input
        id="map-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 outline-none focus-visible:border-teal-600 focus-visible:ring-2 focus-visible:ring-teal-600/30"
      />
      <ul className="mt-2 divide-y divide-slate-200">
        {rows.map(({ place, records }) => (
          <li key={place.id}>
            <button
              type="button"
              onClick={() => onOpenPlace(place.id, query.trim() || undefined)}
              className="flex min-h-12 w-full items-center gap-3 py-2 text-left hover:bg-slate-50"
            >
              <Dot c={bestCertainty(records)} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-slate-900">
                  {place.n}
                </span>
                <span className="block text-sm text-slate-600">{place.h}</span>
              </span>
              <span className="text-sm tabular-nums text-slate-700">
                {records.length}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {rows.length === 0 && (
        <p className="py-4 text-sm text-slate-600">
          No hay nada con ese nombre en esta época.
        </p>
      )}
      <details className="mt-3 text-sm text-slate-600">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-medium text-teal-800">
          Qué no está en el mapa
        </summary>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            {unplaced.reservados.toLocaleString("es-CO")} menciones de personas
            que pueden estar vivas o de fecha reciente.
          </li>
          <li>{unplaced.sinFecha} menciones sin fecha.</li>
          <li>
            {unplaced.colombia} menciones sin un lugar que se pueda ubicar, como
            las que solo dicen «Colombia».
          </li>
        </ul>
      </details>
    </div>
  );
}

function SeekList({ data, onOpenPlace }: Pick<Props, "data" | "onOpenPlace">) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-700">
        Manuel E. Caamaño era natural de Rioviejo y murió en El Banco en octubre
        de 1869. Sus padres no se conocen. Estos archivos salen de quién mandaba
        en Rioviejo en cada época, de mayor a menor probabilidad. El orden es
        deducción.
      </p>
      <ol className="space-y-3">
        {data.seek.map((s) => (
          <li key={s.n} className="flex gap-3">
            <span className="map-seek-pin shrink-0">{s.n}</span>
            <div className="min-w-0 text-sm">
              <button
                type="button"
                onClick={() => onOpenPlace(s.at)}
                className="min-h-8 text-left font-semibold text-teal-900 underline-offset-2 hover:underline"
              >
                {s.a}
              </button>
              <p className="text-slate-900">{s.q}.</p>
              <p className="mt-1 text-slate-600">{s.y}</p>
              <p className="mt-1 text-amber-800">{s.no}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function PlacePanel({
  data,
  epoch,
  certs,
  view,
  open,
  onView,
  onOpenPlace,
  onClose,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const key = view.kind === "place" ? view.id : view.kind;
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [key]);

  const place =
    view.kind === "place"
      ? data.places.find((p) => p.id === view.id)
      : undefined;
  const title =
    place?.n ??
    (view.kind === "seek" ? "Dónde buscar a los padres de Manuel" : "Lugares");

  return (
    <aside
      aria-label={title}
      className={`${open ? "flex" : "hidden"} absolute inset-x-0 bottom-0 z-10 h-[60%] flex-col rounded-t-2xl border-t border-slate-300 bg-white shadow-[0_-8px_24px_rgba(15,23,42,0.18)] lg:static lg:flex lg:h-auto lg:w-[25rem] lg:shrink-0 lg:rounded-none lg:border-t-0 lg:border-l lg:shadow-none`}
    >
      <div className="flex items-center gap-2 min-h-12 border-b border-slate-200 py-1 pr-2 pl-4">
        <h2 className="min-w-0 flex-1 font-serif text-lg leading-tight font-semibold text-slate-950">
          {title}
        </h2>
        {view.kind !== "list" && (
          <button
            type="button"
            onClick={() => onView({ kind: "list" })}
            className="min-h-11 shrink-0 px-2 text-sm font-medium text-teal-800"
          >
            Lista
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 shrink-0 px-2 text-sm font-medium text-slate-700 lg:hidden"
        >
          Cerrar
        </button>
      </div>
      <div
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3"
      >
        {place ? (
          <PlaceDetail
            key={`${place.id}-${view.kind === "place" ? (view.search ?? "") : ""}`}
            search={view.kind === "place" ? view.search : undefined}
            place={place}
            data={data}
            epoch={epoch}
            certs={certs}
          />
        ) : view.kind === "seek" ? (
          <SeekList data={data} onOpenPlace={onOpenPlace} />
        ) : (
          <PlaceList
            data={data}
            epoch={epoch}
            certs={certs}
            onOpenPlace={onOpenPlace}
          />
        )}
      </div>
    </aside>
  );
}
