"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** `short` replaces `label` below the xl width, where the full bar won't fit. */
const NAV_LINKS: { href: string; label: string; short?: string }[] = [
  { href: "/tree", label: "Árbol" },
  { href: "/linea", label: "Línea directa", short: "Línea" },
  { href: "/abanicos", label: "Abanicos" },
  { href: "/documentos", label: "Documentos" },
  { href: "/timeline", label: "Línea del Tiempo", short: "Tiempo" },
  { href: "/map", label: "Mapa" },
  { href: "/historia", label: "Historia" },
  { href: "/estadisticas", label: "Estadísticas" },
  { href: "/novedades", label: "Novedades" },
  { href: "/research", label: "Investigar" },
  { href: "/add", label: "Contribuir" },
];

/** A small fan chart. The folding-fan emoji is missing on older phones. */
function FanIcon() {
  return (
    <svg width="24" height="18" viewBox="0 0 24 18" aria-hidden="true">
      <path d="M1 15a11 11 0 0 1 5.5-9.5L12 15Z" fill="#0d9488" />
      <path d="M6.5 5.5a11 11 0 0 1 11 0L12 15Z" fill="#f59e0b" />
      <path d="M17.5 5.5A11 11 0 0 1 23 15H12Z" fill="#7c3aed" />
      <path
        d="M6 15a6 6 0 0 1 12 0M12 15 6.5 5.5M12 15l5.5-9.5"
        fill="none"
        stroke="#fff"
        strokeWidth="1.25"
      />
      <path d="M9 15a3 3 0 0 1 6 0Z" fill="#334155" />
    </svg>
  );
}

// Mobile bottom tab items (subset for bottom bar)
const MOBILE_TABS: { href: string; label: string; icon: ReactNode }[] = [
  { href: "/tree", label: "Árbol", icon: "🌳" },
  { href: "/linea", label: "Línea", icon: "🧬" },
  { href: "/abanicos", label: "Abanicos", icon: <FanIcon /> },
  { href: "/timeline", label: "Tiempo", icon: "📅" },
  { href: "/map", label: "Mapa", icon: "🗺️" },
  { href: "/historia", label: "Historia", icon: "📖" },
  { href: "/add", label: "Contribuir", icon: "✏️" },
];

function FamilyCrest() {
  return (
    <svg
      width="28"
      height="32"
      viewBox="0 0 28 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M14 1.5L2.5 6V17C2.5 23.5 7.5 29 14 30.5C20.5 29 25.5 23.5 25.5 17V6L14 1.5Z"
        stroke="#92400e"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="#fef3c7"
      />
      <path
        d="M14 4.5L5 8.5V17C5 22.5 9 27.5 14 28.5C19 27.5 23 22.5 23 17V8.5L14 4.5Z"
        stroke="#d97706"
        strokeWidth="0.75"
        strokeLinejoin="round"
        fill="none"
        opacity="0.5"
      />
      <text
        x="14"
        y="19.5"
        textAnchor="middle"
        fontSize="12"
        fontFamily="Georgia, serif"
        fontWeight="600"
        fill="#92400e"
      >
        C
      </text>
    </svg>
  );
}

export function NavHeader() {
  const pathname = usePathname();

  return (
    <>
      {/* ── Desktop top bar ── */}
      <header className="sticky top-0 z-50 h-14 border-b border-slate-300 bg-slate-50 shadow-sm max-md:h-12">
        <nav className="flex h-full items-center gap-4 px-4 md:px-6">
          {/* Logo */}
          <Link
            href="/tree"
            className="flex items-center gap-2 transition-opacity hover:opacity-80"
          >
            <FamilyCrest />
            <span className="font-serif text-sm font-semibold tracking-wide text-slate-950 md:text-base">
              <span className="hidden sm:max-md:inline xl:inline">
                Genealogía
              </span>{" "}
              Caamaño
            </span>
          </Link>

          {/* Desktop nav links — hidden on mobile */}
          <div className="hidden min-w-0 items-center overflow-x-auto md:flex xl:gap-1">
            {NAV_LINKS.map(({ href, label, short }) => {
              const isActive =
                pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`shrink-0 whitespace-nowrap rounded-md px-1.5 py-1.5 text-sm font-medium transition-colors duration-150 xl:px-2 2xl:px-3 ${
                    isActive
                      ? "bg-slate-200 text-slate-800"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-950"
                  }`}
                >
                  {short ? (
                    <>
                      <span className="xl:hidden">{short}</span>
                      <span className="hidden xl:inline">{label}</span>
                    </>
                  ) : (
                    label
                  )}
                </Link>
              );
            })}
          </div>

          {/* Donate — always visible, pushed right */}
          <a
            href="https://www.paypal.com/donate/?business=caamano.luismiguel%40gmail.com&currency_code=USD&item_name=Apoyo+al+%C3%81rbol+Geneal%C3%B3gico+Caama%C3%B1o"
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto shrink-0 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-teal-700 active:scale-95 md:rounded-xl md:px-4 md:py-2 md:text-sm"
            title="Tu donación financia la búsqueda de registros históricos"
          >
            <span className="hidden 2xl:inline">
              🔍 Ayúdanos a encontrar más registros
            </span>
            <span className="2xl:hidden">🔍 Apoyar</span>
          </a>
        </nav>
      </header>

      {/* ── Mobile bottom tab bar ── */}
      <nav className="fixed bottom-0 inset-x-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur-sm md:hidden safe-bottom">
        <div className="flex items-stretch">
          {MOBILE_TABS.map(({ href, label, icon }) => {
            const isActive =
              pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-center transition-colors ${
                  isActive ? "text-teal-600" : "text-slate-500"
                }`}
              >
                <span className="flex h-[18px] items-center text-lg leading-none">
                  {icon}
                </span>
                <span className="text-[10px] font-medium leading-none">
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
