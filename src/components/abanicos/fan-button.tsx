/**
 * Button to a person's ancestor fan. Nothing is drawn for whoever has no known
 * parent: their fan would be a single hole.
 */
import Link from "next/link";
import { FanIcon } from "./fan-icon";
import { loadFamilyData } from "@/lib/data/loader";
import { buildPersonIndex } from "@/lib/genealogy/index-builder";
import { hasKnownParent } from "@/lib/genealogy/ancestry";

// The fan page reads the published tree, so what a visitor adds on their own does not count.
const index = buildPersonIndex(loadFamilyData());

export function FanButton({ personId }: { personId: string }) {
  if (!hasKnownParent(personId, index)) return null;
  return (
    <Link
      href={`/linea?de=${personId}`}
      className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl border border-teal-700 bg-white px-4 py-2.5 text-base font-semibold text-teal-900 transition-colors hover:bg-teal-50"
    >
      <FanIcon />
      Ver su abanico
    </Link>
  );
}
