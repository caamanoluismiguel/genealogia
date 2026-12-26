# Mapa histórico de los Caamaño (diciembre de 2026)

La página `/map` muestra dónde y cuándo un registro nombra a un Caamaño, y a qué gobierno y a qué obispado pertenecía ese lugar en esa fecha. Estar en el mismo lugar no prueba parentesco: el mapa no une a nadie con líneas.

## Datos

`src/data/historical-map.json` se armó el 26 de diciembre de 2026 con el árbol v50 (commit `fd8bbec`) y el libro para expertos v50. Tiene 173 lugares y 2.295 registros: 104 leídos en el documento, 2.183 de índice o publicación, 2 deducciones y 6 de tradición familiar.

- **Fuera del mapa, por posible persona viva:** registros posteriores a 1926, salvo D151, D152, D157 y D158, y todo lo que el libro marca «reservado». Tampoco salen los hijos y las esposas que el índice añade a un nacimiento de 1892 a 1914: pudieron nacer mucho después.
- **Fechas dudosas:** las de índice imposibles (1501, 1521…) no entran por época; salen en su lugar como «fecha dudosa».
- **Sin ubicar:** 81 menciones de Colombia sin lugar claro. Quedan en la hoja «Sin ubicar» de la tabla.
- **Coordenadas:** DANE (Divipola) y GeoNames (CC BY 4.0). Cada lugar dice si el punto es exacto, aproximado o sin confirmar. Zonas sin confirmar: Estación Santander, Las Bonitas y San Fernando (1842).
- **Límites antiguos:** no se dibujan. No se encontró una capa histórica con licencia y detalle suficientes, y no se inventó ninguna. La jurisdicción va como dato de cada lugar, con fuente y grado de certeza.

## Jurisdicciones: lo principal y lo que falta

- 1772: Río Viejo era sitio del curato de Norosí, provincia y obispado de Cartagena (informe atribuido al obispo Peredo, ACHSC, p. 149).
- 1791: el catálogo del AGN lo pone en la jurisdicción de Tamalameque, provincia de Santa Marta. Choca con 1772 y no está resuelto.
- 1826 a 1857: Provincia de Mompós, cantón de Simití. Desde 1857, Rioviejo queda en Bolívar y El Banco en Magdalena.
- 1864: Simití ya es de la diócesis de Santa Marta. Cuándo pasó Rioviejo, entre 1772 y 1864, no se sabe.
- **Por revisar a mano:** «Vicarías y parroquias de la Diócesis de Santa Marta, 1850», p. 255 de la tesis de Santos Delgado (https://core.ac.uk/download/344712356.pdf). Puede acotar esa fecha. No se abrió.
- **Las citas de leyes y artículos se leyeron por extracto, no en la imagen de la página.** Hay que cotejarlas antes de citarlas en otro lado.

## Código

- `src/lib/map/historical.ts`: tipos, épocas, jurisdicción de un año (`spanAt`) y filtros; pruebas en `historical.test.ts`.
- `src/components/map/`: `map-content` (pestañas, vistas rápidas y panel), `historical-layer`, `historical-controls`, `place-panel`, `routes-layer` y `routes-legend` (el mapa anterior).

## Cambios al mapa anterior

- Las rutas pasan a su propia pestaña. Las que solo son tradición van en puntos finos y lo dicen.
- r01 llega a El Banco y dice que es tradición. Se quitó r06 (Juana María): ninguna fuente dice de dónde vino. r11 ya no dice «confirma», y se quitó la frase «línea documentada más antigua».
- El punto de Porto do Son estaba a unos 7 km; se corrigió. Rubianes quedó aproximado. Se quitó el año 1100, sin fuente.
