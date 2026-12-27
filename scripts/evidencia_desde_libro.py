"""Arma src/data/evidencia.json y evidencia-resumen.json desde el libro para expertos.

Uso: python3 scripts/evidencia_desde_libro.py "Familia Caamaño, libro para expertos, árbol vNN, FECHA.xlsx"
Necesita openpyxl. No toca caamano-family.json.

Quedan fuera: actos recientes de hijos o nietos que pueden vivir, el respaldo de
quien puede vivir, y datos de salud que no prueban ningún parentesco.
"""
import json, re, sys
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parent.parent
FUERA_DOCS = {"D155", "D156"}  # dos actos recientes, de gente que puede vivir
FUERA_PREGUNTAS = {"14"}  # solo la familia puede responderla
SALUD = [(", hallándose esta última con su salud delicada a consecuencias de un aborto", " […]")]

wb = openpyxl.load_workbook(sys.argv[1], read_only=True)
arbol = json.loads((ROOT / "src/data/caamano-family.json").read_text("utf8"))
IDS = {p["id"] for p in arbol["persons"]}


def hoja(nombre):
    filas = [["" if c is None else str(c).strip() for c in f] for f in wb[nombre].iter_rows(values_only=True)]
    return [dict(zip(filas[1], f)) for f in filas[2:] if any(f)]


def ids(texto):
    return [i for i in re.findall(r"(?:^|; )([a-z]+\d+)\b", texto) if i in IDS]


def limpio(d):
    return {k: v for k, v in d.items() if v not in ("", [], None)}


GRUPO = [
    ("nacer", r"bautismo|nacimiento"),
    ("boda", r"matrimoni|telegrama"),
    ("morir", r"entierro|defunción|inhumación"),
    ("bienes", r"testamento|escritura|protocolo|poder|catastro"),
    ("justicia", r"pleito|causa|executoria|judicial|sentencia|residencia|alegación|proceso"),
]


def grupo(tipo, titulo):
    for g, patron in GRUPO:
        if re.search(patron, tipo.lower()):
            return g
    return "otros"


documentos = []
for d in hoja("Documentos"):
    if d["Id"] in FUERA_DOCS:
        continue
    texto = d["Transcripción o resumen"]
    for a, b in SALUD:
        texto = texto.replace(a, b)
    ref = []
    for etiqueta, campo in (("", "Libro"), ("", "Grupo de imágenes"), ("img. ", "Imagen"), ("", "Página o folio"), ("partida ", "Partida"), ("", "Signatura")):
        v = d[campo]
        if not v:
            continue
        if campo == "Grupo de imágenes" and v[0].isdigit():
            etiqueta = "grupo "
        if campo == "Página o folio" and v[0].isdigit():
            etiqueta = "p. "
        ref.append(etiqueta + v)
    documentos.append(limpio({
        "id": d["Id"], "titulo": d["Documento"], "tipo": d["Tipo"], "grupo": grupo(d["Tipo"], d["Documento"]),
        "orden": d["Fecha para ordenar"], "escrita": d["Fecha escrita"], "anio": int(d["Año"]) if d["Año"].isdigit() else None,
        "lugar": d["Lugar"], "archivo": d["Archivo"], "ref": ", ".join(ref),
        "lectura": d["Cómo se leyó"], "leido": d["Cuándo se leyó"], "confianza": d["Confianza en la lectura"],
        "texto": texto, "prueba": d["Qué prueba"], "cuidado": d["Qué no prueba, o cuidado"],
        "enlaces": [d[f"Enlace {i}"] for i in (1, 2, 3) if d[f"Enlace {i}"].startswith("https://")],
        "personas": ids(d["A quién nombra (ids del árbol)"]),
    }))

# Lo que se sabe hoy de cada pregunta de la línea directa. Sale de la hoja «Línea directa»,
# resumido y sin datos de registros recientes.
SABE = {
    "1": ("Era natural de Rioviejo y murió en El Banco en octubre de 1869. Las partidas de su boda y de su entierro no nombran a sus padres.", ["D087", "D088"]),
    "2": ("Es el único papel conocido que junta a la familia de Trinidad Caamaño con la de Faustina Reales. La partida de 1874 dice que el expediente se mandó a la Curia.", ["D104"]),
    "3": ("Coinciden el nombre, la inicial y el pueblo. Ninguna partida de Manuel Estevan nombra El Banco, a Faustina ni a Benjamín.", ["D111"]),
    "4": ("Ya vivía el 30 de agosto de 1869, cuando su padre le donó una casa. Ningún documento dice dónde nació.", ["D086", "D127"]),
    "5": ("Era natural y vecina de El Banco. Es muy probable que antes de Manuel tuviera a Rudesinda con Pedro Pablo Rangel.", ["D087", "D104"]),
    "6": ("Luis Miguel, nieto de María Expectación, cuenta que los padres de ella fueron Mariano Garizábal y Mercedes Gutiérrez. El expediente matrimonial de los dos, de 1912, no la nombra. Ningún documento leído la une a ellos todavía.", ["D144", "D161"]),
    "7": ("El lazo se apoya en el segundo apellido y en la boda de Néstor con Expectación Garizábal. Es el eslabón más débil de la línea.", ["D144"]),
    "8": ("Luis Miguel cuenta que los padres de su mamá fueron Pablo Emilio Morales Romero y Gloria Estela Riveros. Ningún documento leído lo dice todavía.", []),
    "9": ("Sus padres fueron Antonino Castro y Emilia Erazo, ya difuntos en 1889.", ["D127"]),
}
# A qué persona le falta qué: «padres» marca un hueco en el abanico; «lazo», una unión sin documento.
HUECO = {"1": ("padres", "col003"), "5": ("padres", "p007"), "6": ("lazo", "p210"), "8": ("lazo", "p221"), "7": ("lazo", "p023")}
hip = {h["Id"]: h for h in hoja("Hipótesis y conflictos")}
PISTAS = {"1": ["H01", "H02", "H03", "H04"], "3": ["H05"]}

preguntas = []
for q in hoja("Preguntas abiertas"):
    n = q["N.º"]
    if n in FUERA_PREGUNTAS:
        continue
    sabe, docs = SABE.get(n, ("", []))
    preguntas.append(limpio({
        "id": "P" + n.zfill(2), "pregunta": q["Pregunta"], "personas": ids(q["Personas"]),
        "sabe": sabe, "docs": docs, "papel": q["Qué documento lo resolvería"],
        "donde": re.sub(r"\s*Ver Jurisdicciones\.", "", q["Dónde buscarlo"]), "estado": q["Cómo va"],
        "falta": HUECO.get(n, ("", ""))[0], "de": HUECO.get(n, ("", ""))[1],
        "pistas": [limpio({"titulo": hip[h]["Asunto"], "favor": hip[h]["A favor"], "contra": hip[h]["En contra"],
                           "personas": [i for i in ids(hip[h]["Personas"]) if i != "col003"][:3]}) for h in PISTAS.get(n, [])],
    }))

personas = {p["Id"]: p for p in hoja("Personas")}
respaldo = {i: p["Qué respalda a esta persona"] for i, p in personas.items()
            if i in IDS and "Puede vivir" not in p["Avisos para quien investiga"] and not p["Qué respalda a esta persona"].startswith("Marcador")}
lazos = {}
for f in hoja("Familias"):
    m = f["Mejor documento que une a la familia"]
    lazos[f["Id"]] = "Sin documento" if m.startswith("Ninguno") else m
# La pareja sí tiene documento (D144), pero ninguno la une a sus hijos: para el abanico cuenta el lazo con el hijo.
lazos["f011"] = "Sin documento"

# Una boda leída prueba a la pareja, no a cada hijo. Donde la familia tiene documento leído,
# se baja la marca de los hijos a quienes ningún documento leído nombra junto a un progenitor.
# A pa004 y pa005 el documento los nombra cerca de Santos, pero el parentesco es una suposición (D043).
SUPUESTOS = {"pa004", "pa005"}
# Su unión sale de una partida reciente que nombra a quien puede vivir (ver D156): queda como está.
RESERVADOS = {"fs019"}
leidos = [set(ids(d["A quién nombra (ids del árbol)"])) for d in hoja("Documentos") if d["Cómo se leyó"] == "Leído en la imagen"]
lazos_hijo = {}
for f in arbol["families"]:
    if lazos.get(f["id"]) != "Documento leído en la imagen":
        continue
    for h in f["children"]:
        if h in RESERVADOS:
            continue
        if h not in SUPUESTOS and any(h in n and n & set(f["parents"]) for n in leidos):
            continue
        indirecto = [d["Cómo se leyó"] for d in hoja("Documentos") if h in ids(d["A quién nombra (ids del árbol)"]) and set(f["parents"]) & set(ids(d["A quién nombra (ids del árbol)"]))]
        propio = personas[h]["Qué respalda a esta persona"]
        lazos_hijo[h] = "Sin documento" if h in SUPUESTOS else indirecto[0] if indirecto else "Solo índice" if propio == "Solo índice" else "Sin documento"
# Los padres de María Expectación: testimonio de Luis Miguel, sin documento que la nombre.
lazos_hijo["p024"] = "Dicho por la familia"
# La rama de María Cristina, de Une: testimonio de Luis Miguel, y dos uniones que ningún documento dice.
lazos_hijo.update({"p206": "Dicho por la familia", "p222": "Dicho por la familia", "p221": "Muy probable", "p223": "Deducido"})
# Ricarcinda, hermana de Carlina según la familia; Cupertina y Ángela Sofía, por deducción.
lazos_hijo.update({"p224": "Dicho por la familia", "p243": "Muy probable", "p241": "Muy probable"})

salida = {"fuente": Path(sys.argv[1]).stem, "arbol": arbol["meta"]["version"], "documentos": documentos,
          "preguntas": preguntas, "respaldo": respaldo, "lazos": lazos, "lazosHijo": lazos_hijo}
(ROOT / "src/data/evidencia.json").write_text(json.dumps(salida, ensure_ascii=False, indent=1) + "\n", "utf8")
cuenta = {}
for d in documentos:
    for i in set(d.get("personas", [])):
        cuenta.setdefault(i, [0, 0])[0] += 1
for q in preguntas:
    for i in set(q.get("personas", [])):
        cuenta.setdefault(i, [0, 0])[1] += 1
(ROOT / "src/data/evidencia-resumen.json").write_text(json.dumps(cuenta, separators=(",", ":")) + "\n", "utf8")
print(len(documentos), "documentos,", len(preguntas), "preguntas,", len(cuenta), "personas con papeles")
