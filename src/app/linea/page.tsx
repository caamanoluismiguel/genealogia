import type { Metadata } from "next";
import { LinePage } from "@/components/linea/line-page";

export const metadata: Metadata = {
  title: "Línea directa — Árbol Caamaño",
  description:
    "La línea directa de la familia, con el documento que prueba cada unión y los huecos que faltan por cerrar.",
};

export default function Page() {
  return <LinePage />;
}
