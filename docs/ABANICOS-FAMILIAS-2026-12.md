# Abanicos de todas las familias (diciembre de 2026)

Pedido de Luis, 26-XII-2026: "Todos los abanicos completos aún no de mi linea y los que puedan estar conectados hazlos".

## Qué hay

- **`/abanicos`**: 60 abanicos de 41 familias, agrupados por zona, con buscador. Cada uno abre `/linea?de=ID`.
- **`/linea`** dibuja ahora todas las generaciones conocidas (hasta 8), no solo 5.
- **Familias que podrían conectarse**: 20 posibles con la línea de Manuel E. y 6 entre otras familias. Cada una dice lo que hay a favor, lo que hay en contra y el papel que la probaría.
- **`/linea?si=ID`** dibuja la línea directa con una de las 13 parejas que podrían ser los padres de Manuel E. Va rayada, entre signos de interrogación y con el aviso "Posible, sin probar". No suma en las cuentas de antepasados conocidos.

## Cómo se cuenta

- Una **familia** es un grupo de personas unidas por lazos que el árbol ya tiene.
- Un **abanico** se lista una vez: los hermanos comparten el suyo, y el de un padre no se repite porque ya está dentro del de su hijo. Los 262 con padre o madre conocidos se alcanzan todos.
- 110 personas no tienen padres ni descendientes con lazos: van en "Sin abanico todavía".
- `h019` tiene dos parejas de padres en el árbol. El abanico sigue una, y la otra (`h017`) tiene su propio abanico.
- "Hijo" e "Hija" no encabezan ningún abanico ni salen en la lista.

## Al cambiar el árbol

- Los abanicos salen solos de `caamano-family.json`. Una familia nueva cae en "Otras familias" hasta que alguien le ponga título y zona en `src/lib/genealogy/families.ts`; una prueba avisa.
- Las posibles están escritas a mano en `src/data/conexiones.json`, con el número de la hoja "Hipótesis y conflictos" (campo `hip`). Si una se prueba o se descarta, se quita de ahí. Una prueba falla si el árbol ya le puso padres a la persona.
- Quedaron fuera los pares de la hoja "Duplicados" que tocan a personas del siglo XX.

## Cómo se relacionan (`/abanicos/relaciones`)

Pedido de Luis, 26-XII-2026: "debería haber una forma para ver la relación entre abanicos".

- **Comparar dos** (`?a=ID&b=ID`): antepasados que comparten, matrimonio que junta a las familias, unión posible, o nada. Da el camino persona por persona y cuántas uniones tienen documento.
- **Mapa**: la familia ya unida, las 20 posibles y las que no tienen nada que las una. Línea continua: con documento o índice. Rayas grises: le falta algún documento. Rayas verdes: muy probable. Puntos morados: posible.
- **Faustina Reales** (`p007`) es una sola ficha con dos matrimonios. Que la esposa de Pedro Pablo Rangel y la de Manuel E. sea la misma se deduce del nombre y el pueblo, y ninguna partida lo dice. La línea de Benjamín y la de Jacob, Licerio y Brígida solo se tocan por ella, así que todo camino que la cruza lleva el aviso "Muy probable" (`DEDUCED` en `src/lib/genealogy/relations.ts`). Si aparece una partida que lo pruebe, se quita de ahí.
- El dibujo de arriba del mapa está hecho a mano; una prueba falla si el árbol deja de decir lo mismo.
