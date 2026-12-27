import type { Metadata } from "next";
import { FansPage } from "@/components/abanicos/fans-page";

export const metadata: Metadata = {
  title: "Todos los abanicos — Árbol Caamaño",
  description:
    "El abanico de antepasados de cada familia del árbol, y las familias que podrían unirse a la línea de Manuel E. Caamaño, con su indicio y el papel que lo probaría.",
};

export default function Page() {
  return <FansPage />;
}
