"use client";

/** One unproved link between two families: the hint, what goes against it, and the paper that would settle it. */
import Link from "next/link";
import { STRENGTH, type Connection } from "@/lib/genealogy/connections";

function Strength({ value }: { value: Connection["fuerza"] }) {
  const { label, level } = STRENGTH[value];
  return (
    <p className="flex items-center gap-2 text-sm text-slate-700">
      <span className="flex gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={`h-2.5 w-2.5 rounded-full border border-violet-700 ${n <= level ? "bg-violet-700" : "bg-white"}`}
          />
        ))}
      </span>
      {label}
    </p>
  );
}

const linkClass =
  "inline-flex min-h-[44px] items-center text-base font-semibold text-teal-800 underline underline-offset-4 hover:text-teal-950";

export function ConnectionCard({
  item,
  names,
}: {
  item: Omit<Connection, "fuerza"> & { fuerza?: Connection["fuerza"] };
  names: Record<string, string>;
}) {
  return (
    <li id={item.id} className="scroll-mt-20 py-5">
      <h4 className="font-serif text-xl font-semibold leading-snug text-slate-950 text-balance">
        {item.titulo}
      </h4>
      {item.fuerza && (
        <div className="mt-1">
          <Strength value={item.fuerza} />
        </div>
      )}
      <div className="mt-2 max-w-prose space-y-1.5 text-base leading-relaxed text-slate-800">
        <p>
          <strong className="font-semibold">A favor:</strong> {item.favor}
        </p>
        <p>
          <strong className="font-semibold">En contra:</strong> {item.contra}
        </p>
        <p>
          <strong className="font-semibold">Lo probaría:</strong> {item.papel}
        </p>
      </div>
      <div className="mt-1 flex flex-wrap gap-x-5">
        {item.une && (
          <Link href={`/linea?si=${item.id}`} className={linkClass}>
            Ver cómo quedaría la línea
          </Link>
        )}
        {item.abre ? (
          <Link href={`/linea?de=${item.abre}`} className={linkClass}>
            Abrir su abanico
          </Link>
        ) : (
          item.personas.slice(0, 3).map((id) => (
            <Link key={id} href={`/person/${id}`} className={linkClass}>
              {names[id] ?? id}
            </Link>
          ))
        )}
      </div>
    </li>
  );
}
