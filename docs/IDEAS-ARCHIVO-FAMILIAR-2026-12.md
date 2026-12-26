# Línea directa, documentos y prueba en cada ficha

26 de diciembre de 2026. La idea sale de mirar otro archivo familiar publicado, la demo «Archivo Familiar». El diseño y el código de aquí son propios.

## Qué hay

- `/linea`: abanico de ascendencia que dibuja también los huecos, cuenta de antepasados conocidos por generación, y las preguntas abiertas con el papel que las cerraría. `/linea?de=ID` abre la línea de otra persona.
- `/documentos`: 156 documentos con lo que dice cada uno, lo que prueba, lo que no, la referencia, el enlace y la cita para copiar. `/documentos#D127` abre uno.
- `/person/ID`: qué respalda a la persona, si hay papel de la unión con sus padres, los documentos que la nombran y lo que falta saber. Las notas largas van plegadas y sus enlaces se pueden tocar.
- Panel lateral del árbol: un botón con cuántos documentos y preguntas tiene la persona.

## De dónde salen los datos

`src/data/evidencia.json` se arma con `scripts/evidencia_desde_libro.py` a partir del libro para expertos. **Cuando el árbol cambie de versión hay que rehacer el libro y volver a correr el script**; una prueba falla si las versiones no coinciden.

Quedaron fuera a propósito: dos actos de 1954 y 1955 de gente que puede vivir (D155 y D156), la pregunta 14, el respaldo de quien puede vivir, y una frase de la partida de 1889 sobre la salud de Dominga Castro, marcada con […].

La unión de Luis Alberto (1949) con Néstor sale como «sin documento», aunque la pareja de sus padres sí tenga uno: ningún papel leído lo une a ellos.
