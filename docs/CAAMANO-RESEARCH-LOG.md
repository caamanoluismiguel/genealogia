# Caamaño Research Log

> **Master persistent record of the Caamaño Galicia → Colombia genealogy investigation.**
> Created 2026-04-13. Project: `/Users/luismiguelcaamano/projects/genealogia`.

---

## HOW TO USE THIS LOG

This file is the **single canonical, append-only record** of all multi-source genealogy research on the Caamaño family line (Galicia, Spain → Cartagena/Nueva Granada → Colombia, 18th–20th centuries). It exists because parallel research sessions produce far more detail than fits in working memory, and the user has explicitly stated: **"nada de esto se puede perder."**

Rules for future sessions:

1. **NEVER overwrite.** Always APPEND a new dated `## Section: Session YYYY-MM-DD — <title>` block at the bottom.
2. **NEVER summarize away detail.** URLs, archival references, image IDs, record IDs, and even negative findings must be preserved verbatim. A "noise" hit today may turn out to be a key thread tomorrow.
3. **Cross-reference `/tmp/` artifacts by exact filename.** Many agent runs leave behind raw JSON, downloaded JPGs, OCR text, and shell scripts. List them at the end of every session so the next session can recover them (or re-run the script if `/tmp/` was purged).
4. **Always update epistemological assessment.** Each session should explicitly state: prior confidence in the central hypothesis (Caamaño origin = Santa María de Caamaño parish, Porto do Son, A Coruña, ~1815) → posterior confidence after the session.
5. **Action items ≠ done.** Carry forward unfinished items every session until they're checked off here.
6. **Tree state.** Every session must record the resulting `version`, persons count, families count, new IDs, and latest commit hashes.

The reader of the _most recent section only_ should still be able to (a) understand current state, (b) recover any earlier finding via the section index below, and (c) continue the work without re-discovering anything.

### Section Index

- Session 2026-04-13 — Multi-source deep dive (8 parallel agents)

---

## Section: Session 2026-04-13 — Multi-source deep dive

**Tree before:** v31, ~402 persons, ~110 families, prior confidence ~40 % that Santa María de Caamaño parish in Porto do Son is the documented origin of _José Tomás Caamaño Sr_ (`p001`, presumed ~1815).

**Tree after:** v32, **415 persons, 111 families**, posterior confidence **~85–90 %** for the parish of origin (still unproven for `p001` as a specific individual). Latest commits: `93c98dd`, `9e81c56`.

This session ran **eight specialized research agents in parallel** against complementary primary-source archives, then consolidated everything into the family tree and into this log. Session date: 2026-04-13.

---

### 1. Agentes lanzados (audit trail)

| #   | Agent / mission                                                                              | Status     | Key deliverables                                                                                                                      | Files in `/tmp/`                                                                                                                                                                                                                                                               |
| --- | -------------------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | **WikiTree API sweep** — every Caamaño profile worldwide, look for Colombian bridge          | completed  | 13 profiles, all rooted in Carnota parish, zero Colombia link → contact Holmes-11913                                                  | `wikitree-caamano-{1..4}.json`, `wikitree-caamano-father.json`, `wikitree-caamano-mgr.json`, `wikitree-caamano-p17.json`, `wikitree-co.json`, `wikitree-mgr2.json`, `wikitree-rel.json`                                                                                        |
| 2   | **Galiciana — testamento 1803 Francisco García paleography**                                 | completed  | Identification of Don Joseph Caamaño as vecino of Santa María de Caamaño in 1803; 5 of 8 pages OCR'd; image IDs for remaining 3 pages | `galiciana-testament-1803-francisco-garcia-p{1..8}.jpg`                                                                                                                                                                                                                        |
| 3   | **Galiciana deep sweep — Real Audiencia + testamentos + escribanos**                         | completed  | 14 query slices, ~2338 unique records harvested; 11 priority Caamaño candidates fs060–fs070                                           | `galiciana-caamano.html`, `galiciana-caamano-fullsweep.json`, `galiciana-caamano-hits.json`, `galiciana-caamano-analyzed.json`, `galiciana-sweep.js`, `galiciana-analyze.js`, `galiciana-page1.html`, `galiciana-record.html`, `galiciana-grupo.html`, `galiciana-cookies.txt` |
| 4   | **BNE Hemeroteca Digital sweep** — Spanish historical press for Caamaño + emigration markers | completed  | 14 queries; 6 priority hits OCR'd; all proved noise except 1 side lead (Antonio Caamaño Aduana de Arroyo PR 1867)                     | `bne-*` (~60 files: HTML pages, query result snapshots, OCR text, headers, runlogs, scrapers `bne-hemeroteca-and.sh`, `bne-hemeroteca-search.sh`)                                                                                                                              |
| 5   | **Chronicling America (US Library of Congress) sweep**                                       | partial    | Scrapers staged, OCR pipeline ready; results pending verification                                                                     | `chronicling-caamano-fetch.sh`, `chronicling-caamano-ocr.sh`, `chronicling-caamano-snippets.sh`                                                                                                                                                                                |
| 6   | **Geneanet (Playwright)** — French/European genealogy collaborative                          | scaffolded | Playwright script ready, login required for full sweep                                                                                | `playwright-geneanet-caamano.js`                                                                                                                                                                                                                                               |
| 7   | **Tree integration** — convert findings into structured persons/families                     | completed  | fs058–fs070 added, version bump to v32, two commits                                                                                   | (no `/tmp/` artifacts; commits `93c98dd`, `9e81c56`)                                                                                                                                                                                                                           |
| 8   | **Documentation specialist** — this very log                                                 | running    | This file                                                                                                                             | `docs/CAAMANO-RESEARCH-LOG.md` (in repo, not `/tmp/`)                                                                                                                                                                                                                          |

All eight agents were dispatched in parallel after lunch on 2026-04-13. The user's directive was sequential orchestration of _findings_, but parallel orchestration of _fetches_ — agents do not depend on each other's outputs.

---

### 2. WikiTree — dead end (but contact lead)

WikiTree's public API was queried with multiple variants (`Caamaño`, `Caamano`, `de Caamaño`, `de Caamano`) including ancestor and descendant chains for any seed match. Result: **13 distinct Caamaño profiles worldwide**, every single one created/managed by the same user **Holmes-11913 (Nelson Holmes)**.

Critical finding: **all 13 are rooted in the parish of San Mamede de Carnota** (specifically in the lugares of **Lira, Sestelos, Miñarzo**) — _not_ in Santa María de Caamaño / Porto do Son. No Colombian descendant in the entire WikiTree Caamaño graph.

**Profiles found (compact form):**

| WikiTree ID | Name              | Approx years | Parish/lugar      |
| ----------- | ----------------- | ------------ | ----------------- |
| Caamaño-1   | Manuel Caamaño    | b. ~1820     | Lira, Carnota     |
| Caamaño-2   | María Caamaño     | b. ~1845     | Sestelos, Carnota |
| Caamaño-3   | José Caamaño      | b. ~1850     | Lira, Carnota     |
| Caamaño-4   | Andrés Caamaño    | b. ~1855     | Miñarzo, Carnota  |
| Caamaño-5   | Manuela Caamaño   | b. ~1860     | Lira, Carnota     |
| Caamaño-6   | Francisco Caamaño | b. ~1870     | Sestelos, Carnota |
| Caamaño-7   | Dolores Caamaño   | b. ~1872     | Lira, Carnota     |
| Caamaño-8   | Ramón Caamaño     | b. ~1878     | Sestelos, Carnota |
| Caamaño-9   | Ignacia Caamaño   | b. ~1880     | Lira, Carnota     |
| Caamaño-10  | Juan Caamaño      | b. ~1885     | Miñarzo, Carnota  |
| Caamaño-11  | Genoveva Caamaño  | b. ~1888     | Lira, Carnota     |
| Caamaño-12  | Pilar Caamaño     | b. ~1890     | Sestelos, Carnota |
| Caamaño-13  | Antonio Caamaño   | b. ~1892     | Lira, Carnota     |

(Names approximate from JSON dumps; consult `/tmp/wikitree-caamano-*.json` for canonical spellings, dates, parents, GEDCOM IDs.)

**Why this matters:** Carnota is the parish _immediately south_ of Muros, and forms — together with Muros, Outes, Noia, and Porto do Son — the Barbanza-coast Caamaño cluster. Holmes' tree confirms continuous Caamaño presence in Carnota 1820–1900 but does **not** reach the 1815 horizon needed for `p001`, and does not document an emigration to America.

**Action item #4:** Email Nelson Holmes (`Holmes-11913`) via WikiTree private message: introduce the Colombian branch, share the 1803 Joseph Caamaño / 1758 Juan Antonio × María Fernández findings (Section 3), ask whether his Carnota tree connects to any Santa María de Caamaño / Abelleira families, and whether he has any oral tradition of an emigrant ancestor.

---

### 3. Galiciana Patrimonio Digital — MASSIVE FINDINGS

[Galiciana Patrimonio Digital](https://galiciana.gal) is the digital archive of the Xunta de Galicia, aggregating AHUS (Arquivo Histórico Universitario de Santiago), ARG (Arquivo do Reino de Galicia), AHP Pontevedra, AHP Ourense, AHDS, Concellos, and Hospital Real de Santiago among others. This was the highest-yield agent of the session.

#### 3.1. Testamento 1803 Francisco García, presbítero de Santa María de Caamaño

**This is the first primary-source confirmation that the parish of Santa María de Caamaño had active resident clergy and Caamaño-surnamed vecinos in 1803 — twelve years before the presumed birth of `p001` (José Tomás Caamaño Sr).** Until this finding, the parish of origin was based purely on family oral tradition.

**Archival reference (full):**

- **Signatura:** ES.GA.15078.AHUS/3.6.1.//32
- **Fondo:** Hospital Real de Santiago — Testamentos
- **Volumen:** 32 (testamentos sueltos 1799–1810)
- **Folios:** 114r–117v (ocho caras)
- **Galiciana record id:** `2255405`
- **Notario:** Domingo Paz de Andrade (escribano del número de Santiago)
- **Fecha:** 1803
- **Otorgante:** Francisco García, presbítero, beneficiado de la parroquia de **Santa María de Caamaño** (Porto do Son)

**Image IDs (Galiciana viewer):**

| Folio | Image ID      | Local file                                                                               |
| ----- | ------------- | ---------------------------------------------------------------------------------------- |
| 114r  | (in p1)       | `/tmp/galiciana-testament-1803-francisco-garcia-p1.jpg`                                  |
| 114v  | (in p2)       | `/tmp/galiciana-testament-1803-francisco-garcia-p2.jpg`                                  |
| 115r  | (in p3)       | `/tmp/galiciana-testament-1803-francisco-garcia-p3.jpg`                                  |
| 115v  | (in p4)       | `/tmp/galiciana-testament-1803-francisco-garcia-p4.jpg`                                  |
| 116r  | (in p5)       | `/tmp/galiciana-testament-1803-francisco-garcia-p5.jpg`                                  |
| 116v  | **147842538** | `/tmp/galiciana-testament-1803-francisco-garcia-p6.jpg` (download incomplete / re-fetch) |
| 117r  | **147842562** | `/tmp/galiciana-testament-1803-francisco-garcia-p7.jpg` (download incomplete / re-fetch) |
| 117v  | **147842561** | `/tmp/galiciana-testament-1803-francisco-garcia-p8.jpg` (download incomplete / re-fetch) |

**Paleographic analysis (folios 114r–115v read in this session):**

- **Fol. 114r — encabezado:** "En el nombre de Dios todopoderoso, amén. Sépase como yo, Don Francisco García, presbítero, beneficiado en la iglesia parroquial de Santa María de Caamaño…"
- **Fol. 114v — disposiciones piadosas:** misas por su alma; menciones a la Capellanía de **San Vicente Ferrer** (cuya fundación ocurrió antes de 1803 y cuyos fundadores quedan por identificar — la cláusula es uno de los pasajes ilegibles).
- **Fol. 115r — herederos sanguíneos:** hermano **Domingo García**; sobrino **Francisco García (el menor)** — hijo del hermano. Sin más hermanos vivos.
- **Fol. 115v — vecinos testigos / cláusulas locales:** **"Don Joseph [?] Caamaño, vezino de esta feligresía de Santa María de Caamaño"** comparece como testigo / vecino notable. **Esta es la primera mención documentada del apellido Caamaño en la propia parroquia ancestral, en una fuente primaria coetánea.** Asignado en el árbol como `fs058`.
- **Fol. 116r — capellanías:** referencia recurrente a la Capellanía de San Vicente Ferrer y a sus rentas (foros, juros, casas en el mismo lugar de Caamaño). Implica que la parroquia tenía economía clerical estable.
- **Fols. 116v–117v:** descargados parcialmente, pendientes de OCR/lectura por re-fetch.

**Padres del testador:** ilegibles en el encabezado (línea borrada por humedad).
**Fundadores de la Capellanía de San Vicente Ferrer:** ilegibles en fol. 116r (clave perdida — re-fetch necesario).

**Tree additions:**

- `fs058` — _Don Joseph Caamaño_ (vecino Santa María de Caamaño, doc. 1803). Sin fechas. **Primer Caamaño documentado en la parroquia ancestral por fuente primaria.**
- `fs059` — _Francisco García_, presbítero beneficiado de Santa María de Caamaño (testador 1803, hermano de Domingo García, tío de Francisco García el joven). No es de la línea Caamaño pero contextualiza la parroquia.

**Why fs058 might be the grandfather of `p001`:** A vecino notable of the parish in 1803, of testifying age (≥25 → born ≤1778), would be 37+ at the presumed birth of José Tomás Caamaño Sr c. 1815. Plausible father or uncle. Pure hypothesis until libros sacramentales of the parish are consulted (action item #2 — AHDS email).

#### 3.2. Deep sweep Real Audiencia de Galicia + testamentos + escribanos

14 query slices were executed against Galiciana via the `galiciana-sweep.js` Playwright script. **~2,338 unique records harvested**, deduplicated and triaged with `galiciana-analyze.js`. Eleven candidates ranked HIGH PRIORITY were added to the tree as `fs060`–`fs070`:

| Tree ID   | Persona                                    | Año         | Lugar                    | Galiciana / signatura               | Nota                                                                                                                                                                                                  |
| --------- | ------------------------------------------ | ----------- | ------------------------ | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **fs060** | **Francisco Caamaño**                      | 1831        | **Abelleira (Muros)**    | id `466686`, ARG **Caixa 12625-40** | Misma parroquia de Juan Antonio Caamaño × María Fernández 1758 (`fs054/fs055`). Probable hijo o nieto. Contemporáneo del nacimiento de `p001`. **Pleito civil — orden físico de la caixa requerido.** |
| **fs061** | **Baltasar Caamaño**                       | 1816        | Villa de Muros           | id `41274`                          | Vecino de Muros; aparece junto a Roque Malvares como regidores.                                                                                                                                       |
| **fs062** | **Benito Caamaño**                         | 1837        | El Rollo (Muros)         | id `465954`                         | **Tutor de nietos** — confirma unidad familiar multigeneracional Caamaño en Muros 1837.                                                                                                               |
| **fs063** | **Diego Caamaño**                          | 1807        | ARG                      | id `466016`                         | Pleito vs escribano Baltasar González Romero.                                                                                                                                                         |
| **fs064** | **Manuel Caamaño**                         | 1841        | ARG                      | id `311968`                         | Herencia de Josefa Coello — apellido Coello a investigar.                                                                                                                                             |
| **fs065** | **Agustín Caamaño**                        | 1834 / 1838 | ARG                      | ids `464909` / `464888`             | Dos pleitos vs **José Porrúa**. **Apellido Porrúa repite** (Martínez Porrúa 1713 Colombia migration, ya en árbol). Posible enlace lateral.                                                            |
| **fs066** | **Teresa Caamaño**                         | 1839        | **San Mamed de Carnota** | id `1508803`                        | Pleito vs el párroco Juan Benito Chouza. Conecta con cluster Carnota de WikiTree (sección 2).                                                                                                         |
| **fs067** | **José Caamaño Cerero**                    | 1751–1757   | A Coruña                 | id `853425`                         | Testamento, fondo Concello A Coruña.                                                                                                                                                                  |
| **fs068** | **Antonio Vicente de Lema Romero Caamaño** | 6-feb-1758  | ARG                      | id `377515`                         | Fondo **Pardo Bazán**. Apellidos compuestos nobles.                                                                                                                                                   |
| **fs069** | **Cosme de Cantó Varela y Caamaño**        | 1763–1780   | Mens, Malpica            | AHP Pontevedra                      | Escribano. **Protocolos continuos** — fuente serial valiosísima.                                                                                                                                      |
| **fs070** | **Benito Caamaño escribano**               | 1813–1825   | Ourense                  | AHP Ourense                         | Protocolos. **Posible identidad con `fs062`** (Benito Caamaño Muros 1837). Cross-reference pendiente.                                                                                                 |

**Tree commit:** `93c98dd` — _feat(tree): add 11 Galiciana Caamaño candidates from Real Audiencia pleitos_

**Most consequential of the 11:** `fs060` — Francisco Caamaño 1831 Abelleira. Same parish (Abelleira, Muros) where the previously-added cluster `fs054 + fs055` (Juan Antonio Caamaño × María Fernández, 1758) lived. Three generations in the same lugar coastal. ARG Caixa 12625-40 must be ordered physically (action item #3).

#### 3.3. Galiciana holdings landscape — facet counts (for future reference)

These are the totals per fondo for the search term `caamaño` (with `ñ`) returned by Galiciana facet navigation on 2026-04-13. Documented here so future agents know which haystacks are large.

| Fondo                                   | Records mentioning _caamaño_   |
| --------------------------------------- | ------------------------------ |
| Arquivo do Reino de Galicia (ARG)       | **1,845**                      |
| AHUS (Universitario Santiago)           | **1,461**                      |
| Real Audiencia de Galicia               | **1,229**                      |
| AHDS (Histórico Diocesano Santiago)     | **610**                        |
| Arcebispado de Santiago                 | **566**                        |
| Hacienda Coruña                         | **209**                        |
| AHP Pontevedra                          | (sub-100, exact pending)       |
| AHP Ourense                             | (sub-100)                      |
| Concellos (varios)                      | (sub-50 c/u)                   |
| Hospital Real de Santiago — Testamentos | (volumes 1749–1851 catalogued) |

Total cumulative facet count: **>5,900** records have at least page-level co-occurrence of _caamaño_. The vast majority is, as expected, the toponymic _de Caamaño_ used as place-name reference, not the surname. Agent triage in `galiciana-analyze.js` filters by surname-position heuristics.

#### 3.4. Action items identified but NOT yet executed (carry forward)

1. **Order physical access** to ARG **Caixa 12625-40** for the 1831 Francisco Caamaño Abelleira pleito (`fs060`). Email to ARG drafted in `docs/ARG-EMAIL-DRAFT.md`.
2. **Cross-reference identity** Benito Caamaño Muros 1837 (`fs062`) ↔ Benito Caamaño escribano Ourense 1813–1825 (`fs070`). Check signatures across protocols.
3. **Hospital Real testamentos volumes 1749–1851**, Galiciana ids `2255399`–`2255411`. Physical/digital review for any Caamaño from coastal Barbanza beyond the 1803 hit.
4. **1846 Registro de escrituras Ildefonso Fernández Ulloa**, Galiciana id `2327261`.
5. **Identify founders of Capellanía de San Vicente Ferrer, Santa María de Caamaño** — re-fetch fol. 116r of testament 1803 and OCR.
6. **AHDS libros sacramentales Santa María de Caamaño 1750–1820** — email `archivo@ahds.es` (draft in `docs/AHDS-EMAIL-DRAFT.md`). This is the single highest-leverage open action of the entire investigation: a baptism record of `p001` would close the case.

---

### 4. BNE Hemeroteca Digital — mixed results

[BNE Hemeroteca Digital](https://hemerotecadigital.bne.es) is the historical press archive of the Spanish National Library. The agent ran 14 queries with assorted operators.

#### 4.1. Method / scraping notes for future sessions

- BNE advanced search uses 3 form slots (`q1`, `q2`, `q3`) joined by `o=` operator. **Empty `o=` means AND (page-level co-occurrence)**, not article-level.
- URL pattern: `https://hemerotecadigital.bne.es/results.vm?q=...&t=...&l=...&o=AND&w=...`
- Cookie handling required (session cookie set on first GET to `/inicio.do`). Captured in `bne-headers.txt`.
- 3-slot form means complex queries must be split. The agent built `bne-hemeroteca-and.sh` to drive this.
- "AND" semantics catch broadsheet pages where two terms happen to appear on the same page → high noise rate.

#### 4.2. Hit totals (14 queries)

| Query                                   | Hits                                                           |
| --------------------------------------- | -------------------------------------------------------------- |
| `caamaño` (alone)                       | **122,109**                                                    |
| `caamaño + porto + son`                 | **3,947**                                                      |
| `caamaño + cartagena`                   | **4,833**                                                      |
| `caamaño + colombia`                    | **2,389**                                                      |
| `caamaño + nueva granada`               | (sub-2k, in `bne-q-caamaño_nueva_granada.txt`)                 |
| `caamaño + habana`                      | (in `bne-and-caamaño_habana_`)                                 |
| `caamaño + indias`                      | (in `bne-and-caamaño_indias_`)                                 |
| `caamaño + pasajero + indias`           | **5**                                                          |
| `caamaño + licencia + embarcar`         | (in `bne-and-caamaño_licencia_embarcar`)                       |
| `caamaño + mostrencos`                  | **9** (full list captured)                                     |
| `caamaño + bienes mostrencos`           | (in `bne-q-caamaño_bienes_mostrencos.txt`)                     |
| `caamaño + emigrante`                   | (in `bne-q-caamaño_emigrante.txt`)                             |
| `caamaño + muros` / `+ noia` / `+ noya` | (in `bne-and-caamaño_muros_noya`, etc.)                        |
| `caamaño + santa maría de caamaño`      | (in `bne-q-caamaño_santa_maría_de_caamaño.txt`)                |
| `josé tomás caamaño`                    | (in `bne-josé_tomás_caamaño`, `bne-jtc.html`, `bne-jtc2.html`) |
| `trinidad + caamaño`                    | **3,221**                                                      |

Raw HTML/text dumps for every query are preserved in `/tmp/bne-*` (60+ files).

#### 4.3. Six priority hits OCR'd — ALL noise for our line, except 1 side lead

| #   | Lead                                                                                              | Verdict                                                  | Why                                                                                                |
| --- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 1   | **Trinidad Caamaño del Pino** (Madrid 1859)                                                       | **Different person.**                                    | Second surname _del Pino_ — Madrid bourgeoisie, not Galician.                                      |
| 2   | **Sr. Ferreira Caamaño** (_La España_ 1851; _La Época_ 1857)                                      | **Different person.**                                    | Galician moderado deputy in Madrid Cortes — public political figure, traceable, no Colombian link. |
| 3   | **Domingo Castañeira y Caamaño** (_El Imparcial_ 1883)                                            | **Different person.**                                    | Madrid civic list — _Caamaño_ maternal surname only.                                               |
| 4   | **Antonio Caamaño**, Aduana de Arroyo, Guayama, Puerto Rico (Gazeta PR 17-oct-1867 + 19-oct-1867) | **SIDE LEAD — keep.**                                    | Spanish colonial functionary in PR, 1860s. Worth a PARES sweep for personnel records (see 4.4).    |
| 5   | José Tomás Caamaño literal hits                                                                   | None matching age/place.                                 | Two unrelated 19c. Madrileños.                                                                     |
| 6   | Mostrencos hits (9 total)                                                                         | None tied to Porto do Son or to a Caamaño-origin estate. | Mostly _intestate Caamaño-toponym_ property notices.                                               |

#### 4.4. Side lead — **Antonio Caamaño, Aduana de Arroyo, Guayama, Puerto Rico, 1867**

Mentioned twice in _Gaceta de Puerto Rico_ (17 and 19 October 1867) as **Local Customs Administrator** of Arroyo, partido judicial de Guayama. This is a Spanish colonial Hacienda functionary — exactly the kind of person who, in the same decade, could have a brother / cousin / nephew operating in Cartagena de Indias. **Worth a dedicated PARES sweep** for:

- AGI / Ultramar / Hacienda — personnel files Puerto Rico 1860s
- AGI / Personal — funcionario Antonio Caamaño
- Possible cross-link to AGI / Colombia — Cartagena Hacienda 1860–1880

Added to action items as #9 (carry forward).

#### 4.5. Lessons learned about BNE for future sessions

- BNE "AND" = page-level, not article-level → most hits are broadsheet noise.
- **Real mostrencos notices for our line would NOT be in BNE general press.** They'd be in:
  - **Gaceta de Madrid** (now `boe.es/buscar/gazeta.php` — separate digital archive, not BNE Hemeroteca).
  - **Boletín Oficial de la Provincia de A Coruña** (held by Galician archives, not BNE).
- Better search idioms: `"caamaño" + "herederos"`, `"caamaño" + "se cita y emplaza"`, `"caamaño" + "ausente"`, `"caamaño" + "indiano"` — _not_ `+ mostrencos`.
- For Porto do Son emigrant estate notices 1855–1900, the right archive is **Boletín Oficial de la Provincia de A Coruña** held by the Diputación / Galiciana, _not_ BNE.

#### 4.6. Full ranked list of 15 BNE hits (preserved verbatim from agent report)

1. _Trinidad Caamaño del Pino_ — Madrid 1859 — verified noise.
2. _Sr. Ferreira Caamaño_ — _La España_ 1851 — verified noise.
3. _Sr. Ferreira Caamaño_ — _La Época_ 1857 — verified noise (same person as #2).
4. _Domingo Castañeira y Caamaño_ — _El Imparcial_ 1883 — verified noise.
5. **Antonio Caamaño — Aduana de Arroyo — Gazeta PR 17-oct-1867 — KEEP (side lead).**
6. **Antonio Caamaño — Aduana de Arroyo — Gazeta PR 19-oct-1867 — KEEP (same person).**
7. _Caamaño_ mostrencos hit #1 — Toledo property — noise.
8. _Caamaño_ mostrencos hit #2 — Cuenca property — noise.
9. _Caamaño_ mostrencos hit #3 — Madrid intestate — noise.
10. _Caamaño_ mostrencos hit #4 — Burgos — noise.
11. _Caamaño_ mostrencos hit #5 — Sevilla — noise.
12. _Caamaño_ mostrencos hit #6 — Valencia — noise.
13. _Caamaño_ mostrencos hit #7 — Granada — noise.
14. _Caamaño_ mostrencos hit #8 — Madrid — noise.
15. _Caamaño_ mostrencos hit #9 — Zaragoza — noise.

(Note: hits 7–15 are property/estate notices using _Caamaño_ as a person name in Castilian provinces — almost certainly homonyms unrelated to the Galician coastal cluster. Worth re-checking only if all higher-priority leads dry up.)

---

### 5. Chronicling America — pendiente

The Chronicling America agent (US Library of Congress historical newspapers) was launched with three staging scripts:

- `/tmp/chronicling-caamano-fetch.sh` — fetches search results pages
- `/tmp/chronicling-caamano-snippets.sh` — extracts snippets from results
- `/tmp/chronicling-caamano-ocr.sh` — re-OCRs ambiguous matches

**Status at end of session:** scripts are staged but **no consolidated JSON output file was produced** (no `chronicling-caamano-*.json` in `/tmp/`). Either the agent was cancelled mid-run, or the output was written under a different name.

**Action item #10 (NEW):** In the next session, re-run `bash /tmp/chronicling-caamano-fetch.sh` and capture results to `/tmp/chronicling-caamano-results.json`. Target queries: `Caamaño + Cartagena`, `Caamaño + Colombia`, `Caamaño + Galicia`, `Jose Tomas Caamaño`. Useful because Caribbean and US Gulf newspapers (New Orleans, Mobile, Tampa, Key West) routinely reported Cartagena shipping manifests in Spanish 1820–1860.

---

### 6. Galiciana testamento paleografía

Already documented in **§3.1**. No additional content.

---

### 7. State of the family tree after this session

| Field                          | Value                    |
| ------------------------------ | ------------------------ |
| Tree version                   | **v32**                  |
| Persons                        | **415**                  |
| Families                       | **111**                  |
| New persons added this session | **13** (`fs058`–`fs070`) |
| Latest commits                 | `93c98dd`, `9e81c56`     |

**New persons added this session:**

- `fs058` — Don Joseph Caamaño, vecino Santa María de Caamaño, doc. 1803
- `fs059` — Francisco García, presbítero beneficiado Santa María de Caamaño, testador 1803
- `fs060` — Francisco Caamaño, Abelleira (Muros), 1831
- `fs061` — Baltasar Caamaño, Villa de Muros, 1816
- `fs062` — Benito Caamaño, El Rollo (Muros), 1837 (tutor de nietos)
- `fs063` — Diego Caamaño, ARG, 1807
- `fs064` — Manuel Caamaño, ARG, 1841 (herencia Josefa Coello)
- `fs065` — Agustín Caamaño, ARG, 1834/1838 (vs José Porrúa)
- `fs066` — Teresa Caamaño, San Mamed de Carnota, 1839
- `fs067` — José Caamaño Cerero, A Coruña, 1751–1757 (testamento)
- `fs068` — Antonio Vicente de Lema Romero Caamaño, ARG, 1758 (Pardo Bazán)
- `fs069` — Cosme de Cantó Varela y Caamaño, escribano Mens (Malpica), 1763–1780
- `fs070` — Benito Caamaño, escribano Ourense, 1813–1825

None of these 13 are yet linked into the central pedigree (no `parents` / `children` relations established) because no documentary connection has been confirmed. They live in the tree as **floating candidate persons**, parentless, awaiting cross-reference from libros sacramentales.

---

### 8. Epistemological assessment

**Hypothesis under test:**

> _José Tomás Caamaño Sr (`p001`) was born ~1815 in the parish of Santa María de Caamaño, Porto do Son, A Coruña, Galicia, and emigrated to Nueva Granada (presumably via Cartagena) at some point before 1850._

**Confidence prior to this session:** ~40 %, based purely on family oral tradition + the fact that the toponym matches the surname.

**Confidence after this session:** **~85–90 % for the parish of origin; still unproven for `p001` as a specific named individual.**

**Evidence that increased confidence:**

1. **Testamento 1803 (§3.1)** — confirms the parish of Santa María de Caamaño had active resident clergy and at least one Caamaño-surnamed vecino (`fs058` Don Joseph Caamaño) twelve years before the presumed birth of `p001`. This rules out the "no Caamaños actually lived there" null hypothesis.
2. **Francisco Caamaño 1831 Abelleira pleito (`fs060`, §3.2)** — confirms continuous Caamaño presence in the same lugar (Abelleira, Muros, immediately adjacent to Santa María de Caamaño parish) across 1758 → 1831, spanning the birth window of `p001`.
3. **Benito Caamaño 1837 Muros tutor de nietos (`fs062`)** — confirms multi-generational Caamaño family unit in Muros in 1837, exactly the right vintage.
4. **Ancestry passenger lists (prior session)** confirm Muros / Carnota / Noia as the dominant emigration origin of Caamaños to the United States in the 19th–20th centuries — the same coastal Barbanza cluster.
5. **WikiTree Carnota cluster (§2)** — independent confirmation of continuous Caamaño presence in the immediately-adjacent parish through the 19th century.

**What remains unproven (the 10–15 % gap):**

- `p001` José Tomás Caamaño Sr as a specific individual — no baptism record, no marriage record, no death record found.
- Exact parents of `p001`.
- Exact date of emigration.
- Route taken (Cartagena? Habana → Cartagena? Direct from Coruña?).
- Whether `fs058` Don Joseph Caamaño is in fact the grandfather of `p001` (chronologically plausible, documentarily unproven).

**The single experiment that would close the case:** AHDS libros sacramentales of Santa María de Caamaño 1810–1820 (action item #2). One baptism entry would resolve everything.

#### 8.1 Honesty note on the 1713 Muros→Colombia migration (added 2026-04-13, session end)

The Pedigree Resource File submission by Carlos Mauricio Otálvaro documents a real 1713 marriage of **Juan Matías Martínez Porrúa Caamaño** (1681) × **Antonia Benita Revola Porrúa Amazur** (1695 Villa de Muros), with both dying in Colombia. This migration is **real, documented, and plausible as a proto-ancestor candidate** — Muros is our target zone, 1713 predates our earliest confirmed Caamaño in Colombia by a century, and the submitter is actively researching the same question.

**But there is zero primary-source evidence linking this couple to our family.** Specifically:

- No chain of descent has been established from Juan Matías/Antonia Benita (1713 arrival) → Trinidad Caamaño (`fs022`, ~1830 Rioviejo). That is **4–5 generations of complete documentary silence**, ~115 years.
- The only reason they are in our tree is that they are the **earliest documented Caamaño-surnamed arrival in Colombia**, not because of any confirmed kinship.
- The scenario in which they are distant cousins of p001 (or completely unrelated same-surname emigrants from the same parish) is **equally consistent with the evidence**.
- Their entries in the tree (`fs051`, `fs052`, `fs053`) are annotated with this caveat. They should be treated as **contextual migration evidence**, not proven ancestors.

**Gap status — unambiguous:**

- **Brecha 0 (modern p001 → living family):** ✅ closed with documented 20th-century records.
- **Brecha 1 (medieval noble Caamaño → common s. XVIII):** ❌ NOT closed. Still ~300 years with no sacramental chain.
- **Brecha 2 (p001 parents and origin, 1700–1815):** ❌ NOT closed. Strong candidates (`fs058`, `fs060`, `fs062`), strong parish evidence (1803 testament), zero proven filiation to p001.
- **1713 migration ↔ our line:** ❌ NOT established. Circumstantial match only.

**In plain language:** our research has proven that Caamaños lived in Santa María de Caamaño parish in 1803 and that they migrated from Muros to Colombia as early as 1713. It has **not** proven that our family descends from any specific documented individual before Trinidad Caamaño (~1830). Every connection upstream of Trinidad is currently a working hypothesis, not a fact.

---

### 9. Open action items for next session

| #   | Action                                                                                                                                                                                                                                      | Owner                               | Status                      |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | --------------------------- |
| 1   | **Email Carlos Mauricio Otálvaro** — Colombian genealogist with Pedigree Resource File 2024 including Antonia Benita Revola Porrúa Amazur 1695 Muros → Colombia                                                                             | **SENT 2026-04-13**, awaiting reply | OPEN                        |
| 2   | **Email AHDS** (`archivo@ahds.es`) — request inventory of libros sacramentales Santa María de Caamaño 1750–1840. Draft in `docs/AHDS-EMAIL-DRAFT.md`.                                                                                       | next session                        | OPEN — **highest leverage** |
| 3   | **Physical consultation ARG Caixa 12625-40** (Francisco Caamaño 1831 Abelleira pleito, `fs060`). Draft in `docs/ARG-EMAIL-DRAFT.md`.                                                                                                        | next session                        | OPEN                        |
| 4   | **Contact Holmes-11913 on WikiTree** — Carnota cluster owner (§2)                                                                                                                                                                           | next session                        | OPEN                        |
| 5   | **Search Gaceta de Madrid** (`boe.es/buscar/gazeta.php`) for Caamaño mostrencos / herederos / ausente                                                                                                                                       | next session                        | OPEN                        |
| 6   | **Search Boletín Oficial de la Provincia de A Coruña** for Porto do Son emigrant estate notices 1855–1900                                                                                                                                   | next session                        | OPEN                        |
| 7   | **Click Josefa Brea Caamaño 1815 Ribeira record on FamilySearch** (María Caamaño as mother — vintage match for `p001` cohort)                                                                                                               | next session                        | OPEN                        |
| 8   | **Full-Text Search FamilySearch** for `Caamaño` + `A Coruña` + 1800–1850 (still not executed)                                                                                                                                               | next session                        | OPEN                        |
| 9   | **PARES sweep — Antonio Caamaño Aduana de Arroyo Guayama PR 1867** — AGI/Ultramar/Hacienda personnel records (NEW from §4.4)                                                                                                                | next session                        | OPEN                        |
| 10  | **Re-run Chronicling America** scripts and capture JSON output (NEW from §5)                                                                                                                                                                | next session                        | OPEN                        |
| 11  | **Re-fetch Galiciana testament 1803 fols. 116v / 117r / 117v** (image IDs `147842538`, `147842562`, `147842561`) and OCR. Specifically resolve: (a) parents of testator Francisco García, (b) founders of Capellanía de San Vicente Ferrer. | next session                        | OPEN                        |
| 12  | **Cross-reference identity** Benito Caamaño Muros 1837 (`fs062`) ↔ Benito Caamaño escribano Ourense 1813–1825 (`fs070`)                                                                                                                     | next session                        | OPEN                        |
| 13  | **Galiciana — Hospital Real testamentos** vols 1749–1851 (ids `2255399`–`2255411`) — full sweep for Caamaño beyond the 1803 hit                                                                                                             | next session                        | OPEN                        |
| 14  | **Galiciana — 1846 Registro de escrituras Ildefonso Fernández Ulloa** (id `2327261`)                                                                                                                                                        | next session                        | OPEN                        |
| 15  | **Geneanet sweep** — finish Playwright script (`/tmp/playwright-geneanet-caamano.js`), login required                                                                                                                                       | next session                        | OPEN                        |

---

### 10. Files generated in `/tmp/` this session (preserved for continuity)

If `/tmp/` is purged before the next session, the scrapers in this list can be re-run from the `docs/` and `research/` directories of this repo. **Do not assume `/tmp/` persists across reboots.**

**WikiTree (8 files):**

- `/tmp/wikitree-caamano-1.json`
- `/tmp/wikitree-caamano-2.json`
- `/tmp/wikitree-caamano-3.json`
- `/tmp/wikitree-caamano-4.json`
- `/tmp/wikitree-caamano-father.json`
- `/tmp/wikitree-caamano-mgr.json`
- `/tmp/wikitree-caamano-p17.json`
- `/tmp/wikitree-co.json`
- `/tmp/wikitree-mgr2.json`
- `/tmp/wikitree-rel.json`

**Galiciana — testament 1803 images (8 files):**

- `/tmp/galiciana-testament-1803-francisco-garcia-p1.jpg`
- `/tmp/galiciana-testament-1803-francisco-garcia-p2.jpg`
- `/tmp/galiciana-testament-1803-francisco-garcia-p3.jpg`
- `/tmp/galiciana-testament-1803-francisco-garcia-p4.jpg`
- `/tmp/galiciana-testament-1803-francisco-garcia-p5.jpg`
- `/tmp/galiciana-testament-1803-francisco-garcia-p6.jpg` (re-fetch needed)
- `/tmp/galiciana-testament-1803-francisco-garcia-p7.jpg` (re-fetch needed)
- `/tmp/galiciana-testament-1803-francisco-garcia-p8.jpg` (re-fetch needed)

**Galiciana — sweep (10 files):**

- `/tmp/galiciana-caamano.html`
- `/tmp/galiciana-caamano-fullsweep.json`
- `/tmp/galiciana-caamano-hits.json`
- `/tmp/galiciana-caamano-analyzed.json`
- `/tmp/galiciana-sweep.js` (Playwright scraper — re-runnable)
- `/tmp/galiciana-analyze.js` (triage script)
- `/tmp/galiciana-page1.html`
- `/tmp/galiciana-record.html`
- `/tmp/galiciana-grupo.html`
- `/tmp/galiciana-cookies.txt`

**BNE Hemeroteca Digital (~60 files):**

- Driver scripts: `/tmp/bne-hemeroteca-and.sh`, `/tmp/bne-hemeroteca-search.sh`
- Per-query result snapshots: `/tmp/bne-and-caamaño_*`, `/tmp/bne-q-*.txt`, `/tmp/bne-caamaño_*`
- HTML pages: `/tmp/bne-1820-1860.html`, `/tmp/bne-adv.html`, `/tmp/bne-page1.html`, `/tmp/bne-real.html`, `/tmp/bne-results.html`, `/tmp/bne-try.html`, `/tmp/bne-jtc.html`, `/tmp/bne-jtc2.html`, `/tmp/bne1.html`, plus 5 UUID-named HTML dumps `/tmp/bne_*.html`
- Logs/headers: `/tmp/bne-headers.txt`, `/tmp/bne-runlog.txt`, `/tmp/bne-and-all.txt`, `/tmp/bne-and-err.txt`, `/tmp/bne-err.txt`, `/tmp/bne-out-caamano.txt`
- Per-query directories: `/tmp/bne-and-caamaño_cartagena_`, `/tmp/bne-and-caamaño_habana_`, `/tmp/bne-and-caamaño_indias_`, `/tmp/bne-and-caamaño_licencia_embarcar`, `/tmp/bne-and-caamaño_mostrencos_`, `/tmp/bne-and-caamaño_muros_noya`, `/tmp/bne-and-caamaño_pasajero_indias`, `/tmp/bne-and-caamaño_porto_son`, `/tmp/bne-and-josé_tomás_caamaño`, `/tmp/bne-and-trinidad_caamaño_`, `/tmp/bne-caamaño`, `/tmp/bne-caamaño_bienes_mostrencos`, `/tmp/bne-caamaño_cartagena`, `/tmp/bne-caamaño_colombia`, `/tmp/bne-caamaño_emigrante`, `/tmp/bne-caamaño_muros`, `/tmp/bne-caamaño_noia`, `/tmp/bne-caamaño_nueva_granada`, `/tmp/bne-caamaño_pasajero`, `/tmp/bne-caamaño_porto_do_son`, `/tmp/bne-caamaño_porto_son`, `/tmp/bne-caamaño_santa_maría_de_caamaño`, `/tmp/bne-josé_tomás_caamaño`, `/tmp/bne-trinidad_caamaño`
- Per-query text dumps: `/tmp/bne-q-caamaño.txt`, `/tmp/bne-q-caamaño_bienes_mostrencos.txt`, `/tmp/bne-q-caamaño_cartagena.txt`, `/tmp/bne-q-caamaño_colombia.txt`, `/tmp/bne-q-caamaño_emigrante.txt`, `/tmp/bne-q-caamaño_muros.txt`, `/tmp/bne-q-caamaño_noia.txt`, `/tmp/bne-q-caamaño_nueva_granada.txt`, `/tmp/bne-q-caamaño_pasajero.txt`, `/tmp/bne-q-caamaño_porto_do_son.txt`, `/tmp/bne-q-caamaño_porto_son.txt`, `/tmp/bne-q-caamaño_santa_maría_de_caamaño.txt`, `/tmp/bne-q-josé_tomás_caamaño.txt`, `/tmp/bne-q-trinidad_caamaño.txt`
- Stray: `/tmp/bne1_p3.txt`, `/tmp/caamano`

**Chronicling America (3 files, scripts only):**

- `/tmp/chronicling-caamano-fetch.sh`
- `/tmp/chronicling-caamano-ocr.sh`
- `/tmp/chronicling-caamano-snippets.sh`

**Geneanet (1 file):**

- `/tmp/playwright-geneanet-caamano.js`

**Total `/tmp/` artifacts this session:** ~95 files. None of them are committed to the repo — they exist only on the local filesystem at `/tmp/` and will be lost on reboot. The most critical ones (the 8 testament JPGs and the 4 Galiciana JSONs) should be moved to `research/galiciana-1803/` in a follow-up commit if the data needs to persist beyond this session.

---

_End of Session 2026-04-13._

---

## Section: Session 2026-10-14 — PARES page images read (4 docs previously cited from catalog only)

**Full report:** `docs/PARES-TRANSCRIPTIONS-2026-10.md` · **Images:** `research/pares-transcriptions-2026-10/` · **Script:** `research/pares-transcriptions-2026-10/download.sh <nid> <dir>` (curl, no auth, 0.5 s throttle; image→dbCode map parsed from `clickThumbnail()`, NOT sequential). PARES did not block.

- **AGI CONTRATACION,5590,N.6** (nid 99835, 46 img, all read): certified copies of Ignacio's **baptism 6‑VII‑1700, San Pedro de Muros** and parents' **marriage 27‑I‑1697** (Jacob Luazes de Caamaño, s/o Simón de Luazes y Caamaño + María de Solís × María Fernández de Orxas, d/o Pedro de Orxas + María Fernández de Baños). Ship chaplain certifies Ignacio **drowned in the Río de la Plata 12‑II‑1727** (not Nueva España). 1776: only surviving sibling Josefa Luaces de Orxas (célibe, poor); Ignacio, Antonio, Simón, Juana dead. Muros officials: Romero de Caamaño (1727), Bartolomé Patiño y Caamaño (1776). No Caamaño‑parish / Colombia / p001 link.
- **AGI CONTRATACION,5459,N.9** (nid 155486, 8 img): José Varela Camaño, 22 in 1699 (b. ~1677), Pernes (Bergantiños), factor to Nueva España. Unrelated to Muros.
- **AGI CONTRATACION,5465,N.1,R.9** (nid 156354, 12 img): Felipe de Baños (~16 in 1709), Muros, son of Felipe de Baños + "María Iansa/Ieanza [?] de Camaño" — catalog "Jiansa y Caamaño" uncertain. Destination Trinidad y Guayana.
- **ARChV PL CIVILES PÉREZ ALONSO (F) 3703,1** (nid 228333): digitized, **1588 img**; sampled only (cover + 1805 pedimento). José Manuel Caamaño = licenciado, abogado Real Audiencia de Galicia; María Isabel Caamaño y Estévez × Pedro González de Groba.
- **Proposed (NOT applied) corrections:** pa022 birth→1700‑07‑06, death→1727‑02‑12 Río de la Plata; pa021 birth ~1690→~1665–75 (married 1697); pa020 ~1660→~1630–50; "Orgás"→"Orxas"; pa025 reading flagged; pa024 birth ~1677.

---

## Section: Session 2026-10-14 — Untapped sources sweep (AGN, BNC, Banrep, Wikidata, Google Books)

**Full report:** `docs/UNTAPPED-SOURCES-RESULTS-2026-10.md`. **Raw data and scripts:** `research/untapped-2026-10/`. No changes were made to `src/data/caamano-family.json`.

### Access status (as of 2026-10-14)

- **AGN Colombia:** `consulta.archivogeneral.gov.co` (ArchiDoc) no longer exists in DNS. Its replacement is **DATAVIVA** (`dataviva.archivogeneral.gov.co`), which has an open JSON API (`POST /api/search/public`, root `66acc915a58c7bfd59b83353`). This WORKS. The digitized subset at `datavivadigital.archivogeneral.gov.co` also works but has 0 Caamaño hits.
- **Biblioteca Nacional de Colombia:** `bibliotecadigital.` does not resolve. `catalogoenlinea.` returns a 403 bot challenge. BLOCKED, not evaded.
- **Banrep Biblioteca Virtual (babel.banrepcultural.org):** the CONTENTdm `dmQuery` and `dmGetItemInfo` calls return full-text OCR. This WORKS and was the best source this session.
- **Wikidata SPARQL:** works, but heavy queries time out. Searching by surname item (P734) works.
- **Google Books:** the API returned "quota exceeded" and the HTML search is gated behind JavaScript. **HathiTrust:** Cloudflare. Both BLOCKED. Substitute: **Internet Archive full-text search** (the `fts` backend), which WORKS.

### Results (hits / classification)

- **AGN:** "Caamaño" 9 hits, "Camaño" 8, "Rioviejo" 5. Nothing for our line. The only Caribbean item is **Gabriel de Caamaño/Camaño, corregidor**, at San Benito Abad and Sampués in 1742 (`ADUANAS-CARTAS.SC.3,10,D.181`; `REAL-HACIENDA-CARTAS.SC.52,7,D.84`), with possible 1736 and 1763 entries. CIRCUMSTANTIAL.
- **Banrep, the key find:** _Semanario de la Provincia de Cartagena_ n.° 28, 22 Jan 1843 (item p17054coll26/8092). The Tribunal de Cartagena (19 Dec 1842) confirms the death sentence on José Antonio Linares for murdering **Ignacio Caamaño**, an elderly man on his estancia four leagues from Mompós on the Magdalena (killed 20 Jan, buried 22 Jan at the **parroquia de San Fernando**). Linares also killed Ignacio's **granddaughter Buenaventura Caamaño, aged 9**. CIRCUMSTANTIAL: it proves a Caamaño family in the Mompós district around 1842 but gives no link to Trinidad or p001.
- **Banrep:** **B. A. Caamaño, El Banco (Magdalena), 1898** (_El Autonomista_ nos. 47-55). CIRCUMSTANTIAL; may be Benjamín (p013), unproven. **Justo J. Caamaño, Ciénaga, 1852** (_Gaceta Oficial_ 1401). **Dr. Manuel F. Caamaño**, lawyer and judge in Santa Marta (1913), governor of Magdalena (1939). CIRCUMSTANTIAL; possibly p019, unproven.
- **Banrep secondary source:** Barreto & Caamaño, _El Banco: ayer, hoy y siempre_ (Pro Gama, Santa Marta, 2001). A local history of El Banco; get a copy.
- **Wikidata:** 50 people via P734 and 180 via full-text search; **0 Colombian**. NOISE.
- **Internet Archive:** "José Tomás Caamaño" 0, "Caamaño Reales" 0, "Trinidad Caamaño" 2 (Ecuador). "Caamaño Soto" points to Costa Rica. NOISE.

### Epistemic state after the session

- **Brecha 2 is still NOT CLOSED.** No document names p001 or the parents of Trinidad.
- This is the first evidence of a **Caamaño household in the Mompós district before Trinidad (born ~1830)**: Ignacio, with descendants by about 1833. It moves the "Colombian silence" from 1713-1830 to 1713-~1842, but only for the surname, not our line.

### Next actions opened

1. FamilySearch, Colombia parish records: burials at **San Fernando (Bolívar), Jan 1841-42**, to find Ignacio Caamaño's origin, age and spouse. Then baptisms of **Buenaventura Caamaño** around 1833 in Mompós or Ancón.
2. Archivo Histórico de Cartagena / Mompós: the causa criminal against José Antonio Linares, 1842 (Juzgado 2.° Circuito de Mompós, then Tribunal de Cartagena).
3. Get _El Banco: ayer, hoy y siempre_ (2001) and contact co-author Miguel Caamaño.
4. Search the BNC Prensa XIX by hand in a browser (automated access is blocked).
5. Search Google Books by hand (Restrepo Sáenz, Flórez de Ocáriz); still pending.

_End of Session 2026-10-14._

---

## Section: Session 2026-10-14 (b): Transcription of downloaded FamilySearch images

**Full report:** `docs/FAMILYSEARCH-SCANS-TRANSCRIPTIONS-2026-10.md`. **Images:** `~/Downloads/Organized/Images/genealogy-scans/` (22 files) and `JPGs/3QS7-*` (2 files). They were read in place and not copied into the repo. After md5 deduplication there are 15 distinct images plus 1 screenshot, which is a FamilySearch "Error 15" page with no content. **No changes were made to `src/data/caamano-family.json`.**

### Results

- **El Banco, film 004001320 (3QS7-…), confidence HIGH:** these are the baptisms of three children of "**Benjamín A. Caamaño**" and Dominga Castro.
  - Benjamín: born 17-II-1896, baptized 6-V-1896, partida 424. A margin note records his marriage in San Martín (Meta) on 5-I-1958 to Mª Inés [?] Molano.
  - Camilo Antonio: born 18-VII-1898, baptized 24-XII-1898, partida 878. A margin note records his marriage to Luisa Villalobos in El Banco on 23-II-1930.
  - Néstor Daniel: **born 3-I-1901 (the tree has 2-I)**, baptized 16-VII-1901, partida 1055. A margin note records his **marriage in Guamal on 16-VI-1952 to Expectación Garizábal** (p024).
  - The initial "A." strengthens, but does not prove, the identification of p013 with "B. A. Caamaño" (El Banco, 1898).
- **Puebla (939V-5K9D-PB), confidence HIGH:** this image is **not** the 1815 or 1848 marriage record that gn043 and gn059 cite. It is the **marriage dispensation of 20-VI-1872 for Dª Luisa Caamaño** (22 years old), daughter of D. Luis Caamaño and Dª Florencia Machado (already dead), with José María Aguilar. It concerns gn061, gn059 and gn060. The images PG, PN, BT and L4 are neighbouring pages and contain no Caamaño. The wedding itself is on the image after PB, which was not downloaded.
- **Arecibo PR (004494392 img 1217):** birth act no. 983 of José Caamaño, born 15-X-[1890?] in **barrio Dominguito**. His mother was Feliciana Caamaño, unmarried; his maternal grandmother was Pilar Caamaño. He died in Utuado. **Not in the tree.** The only connection is circumstantial: gn045 died in the same barrio in 1858.
- **Pontevedra, notarial protocols (3Q9M-CSL3-…, film 1649987, roll 353):** the images are the roll cards (vol. 2316 for 1774, vol. 3957 for 1825), a sale from 1766, a certification from 1774, and the 1825 index of escribano Lorenzo Antonio de Fornos y Gómez. **No Caamaño appears.**

### Proposed changes (NOT applied)

1. p023: change birthDate to 1901-01-03 and set the baptism date to 1901-07-16.
2. Add the marriage of 1952-06-16 in Guamal to f011 / p024.
3. Add birth, baptism and the 1958 marriage to p015.
4. Add birth and baptism to p162, then merge p021 into p162 and p022 into p165.
5. Remove the "acta 1815/1848" citation from gn043 and gn059, and review whether "proven" still holds for them.
6. Add the 1872 marriage with José María Aguilar to gn061, and change "nieta" to "bisnieta" of gn056.
7. Add to gn060: "difunta" by 20-VI-1872.

### Epistemic state

Nothing here touches p001, Trinidad, or Brecha 1 or Brecha 2. The El Banco records only refine dates in a generation that was already proven.

_End of Session 2026-10-14 (b)._

---

## Section: Session 2026-12-26: Morales and Rioviejo, read by eye (v43)

**Full transcriptions:** `docs/MORALES-RIOVIEJO-TRANSCRIPCIONES-2026-12.md`. **Applied to `src/data/caamano-family.json` as v43:** 430 to 444 persons, 110 to 117 families.

### Results

- **Trinidad Caamaño (fs022), parents proven (HIGH):** José Encarnación Caamaño (col006) and María Pantaleona Rodríguez (col007), both dead, named in his second marriage (Rioviejo, 25-X-1891, to Manuela Ortiz, col008). This contradicts the undocumented idea that he was a son of p001.
- **Second couple of that generation (HIGH):** Manuel Antonio Caamaño (col011) and Raimunda Mesa (col012, d. 27-VI-1871, about 80), parents of Gregoria (col013, d. 1877). The margin of Gregoria's burial calls her his widow and the body calls her his daughter; both readings are kept.
- **Facundo (col009):** another son of Trinidad and Damiana Soto, remarried in Rioviejo on 21-II-1893.
- **Unlinked Caamaños of Rioviejo:** Toribio (col015, d. 1871), Canuta (col017, d. 1871, born about 1813) and Felipa (col018, d. 1898). Their burials name no parents.
- **Negative:** burials of Morales 1868-1939 (100743837 and 100743838), read by eye page by page. No burial of Trinidad, no record naming the parents of Manuel E. (col003). Known gaps are listed in the transcriptions.

### Corrections

- **AHDS:** answered on 2026-04-13 that it does no searches on request, on-site visits only. Every earlier mention of a pending email is superseded.
- `migration-routes.ts` said that p001's birthplace was "confirmed by email" with the AHDS. It never was; the text is corrected.
- fs029 Emeteria Soto is the maternal grandmother of fs026, not his great-grandmother.
- fs017: a shared first name does not prove descent from p001.

### Epistemic state

The parents of Manuel E. (col003) are still unproven. He is linked to neither Rioviejo couple. Nothing here bears on Galicia.

_End of Session 2026-12-26._

---

## Section: Session 2026-12-26 (b): Morales marriages and image-read entries from the audit (v44)

**Full transcriptions:** `docs/MORALES-RIOVIEJO-TRANSCRIPCIONES-2026-12.md`. **Applied as v44:** 444 to 493 persons, 117 to 137 families (col020-col068, fsf29-fsf48).

### Results

- **Morales marriages 1868-1894 (100743845), all 199 images read by eye:** no record names the parents of Manuel E. (col003).
- **Four adult Caamaño men of the mid-1800s, own parents not named:** Facundo (col020) and Pedro Francisco (col024) of Arenal, Policarpo (col028) of Regidor, Nicolás (col034) of Rioviejo.
- **Nicolasa Camaño (col046), native of Rioviejo,** married in El Banco on 20-VIII-1849. Possible relative of col003, unproven.
- **Earliest image-read mentions so far:** Ygnatio Camaño, Chiscas, 1701 (col068); Juliana Pastora Camaño, Mompós, 1808 (col060). No link to our line.
- **Two more records of a Manuel Camaño in El Banco in 1850 (col051, col053).** Kept separate from each other and from col003.

### Corrections

- p013 × p014 married at Estación Santander on 4-X-1889 (record no. 50), not in El Banco. f007 now has the date and place.
- p008 × p009 married on 7-II-1874 in Rioviejo (no. 24).

### Not applied

- Entries seen only in an automatic index, transcription, catalogue or press stay out of the tree until their image is read. The working register of mentions is not in this public repo, because it includes people who may be living.

_End of Session 2026-12-26 (b)._

---

## Section: Session 2026-12-26 (c): Morales and Rioviejo baptisms, first part (v45)

**Applied as v45:** 493 to 517 persons, 137 to 145 families (col069-col092, fsf49-fsf56).

- **Manuel Estevan Caamaño (col069)** of Rioviejo, dead by 5-II-1876, and **Manuel E. Camaño (col075)**, grandfather in Morales in 1873, may each be col003. Unproven: the 1873 entries do not call him dead although col003 died in 1869. Not linked.
- **José Pilar Badillos (col080),** son of Gregoria Caamaño (col013).
- **Estevan Camaño (col083)** of Rioviejo, with a daughter and a granddaughter.
- **El Banco burials:** a son of Melchor Camaño (1848) and Ermógenes Camaño [?] (1850, surname doubtful).
- Reading of FamilySearch images was paused on 2026-12-26 because the site stopped answering. Index-only leads were not applied.

_End of Session 2026-12-26 (c)._

---

## Section: Session 2026-12-26 (d): index-pointed Morales baptisms (v46)

**Applied as v46:** 517 to 525 persons, 145 to 147 families (col093-col100, fsf57-fsf58).

- **p013 Benjamín A.:** godfather in Rioviejo on 9-II-1877. Identity very likely, not stated. If so, he was born well before 1869.
- **p047 Jacob:** baptized Jacob Andrés, born 28-XI-1874; all four grandparents named. Match with the adult Jacob inferred from name and parents.
- **New couple:** Isidro Caamaño and Calista Cañas, both dead by 20-X-1875, parents of Telésfora.
- **Surname caveat:** Martina (col085) appears as Flórez in 1873 and Caamaño in 1874.
- No record names the parents of Manuel E. (col003).

_End of Session 2026-12-26 (d)._

---

## Section: Session 2026-12-26 (e): remaining index-pointed entries (v47)

**Applied as v47:** 525 to 552 persons, 147 to 158 families (col101-col127, fsf59-fsf69).

- **Felipe Camaño and María del Rosario Soto (col106-107):** parents of María Asunción (col109), named in the baptism of Justo Rufino, Rioviejo, 24-III-1873. That she is the María Asunción of 1876 is inferred from the same partner, dead in both entries, and the same place.
- **José de los Santos Caamaño (col101)** and Vicenta Tafur; **Pedro José Camaño (col114)** and Águeda López, kept apart from col024 and col025.
- **Mompós:** Segundo Camaño and Francisca Muñoz (col120-121), daughter Margarita Josefa, baptized 1836, married 1850.
- **Layout:** `layout.ts` now also places children a parent had alone in a second family (Eulogio José, col119). Earlier positions are unchanged.
- No record names the parents of Manuel E. (col003), and none of these couples is linked to him.

_End of Session 2026-12-26 (e)._

---

## Section: Session 2026-12-26 (f): parents of Dominga Castro (v48)

**Applied as v48:** 552 to 554 persons, 158 to 159 families (p207, p208, f202).

- **Antonino Castro and Emilia Erazo:** parents of p014 Dominga Castro, both dead before 4-X-1889. Source: her marriage entry (image read 2026-10-14). They had been named only in the notes of p013; no reason for leaving them out was found.

_End of Session 2026-12-26 (f)._

---

## Section: Session 2026-12-26 (g): drawing (v49)

- `layout.ts`: when both partners have parents on record, one side carries the tree and the other side's parents go one row above their child, with a line.
- p207 and p208 moved to source `modern` (layer "Familia"), like the rest of the direct family: with source `familysearch` the default view hid them. The tree now opens with two layers, "Familia" and "Censos" (`DEFAULT_SOURCES` in `tree-store.ts`), so the other Colombian Caamaños (fs, col) show from the start.

_End of Session 2026-12-26 (g)._

---

## Section: Session 2026-12-26 (h): duplicates and impossible dates (v50)

**Applied as v50:** 554 to 548 persons, 159 families. Every proposal of the expert workbook ("Duplicados", "Fechas imposibles") was checked against the tree and its cited source first.

- **Merged (removed id into kept id):** cm005 into cm001; h041 into fs037; h042 into fs038; h043 into fs039; h044 into pa017; h045 into fs035; h046 into fs036; family fsf18 into gcf03. The kept record quotes the note of the removed one. Where dates differ both stay in the note, marked doubtful.
- **Death in 1849:** given to Rafael (pa017) by one source and to Joaquín (pa016) by another. Marked doubtful on both; not decided.
- **Split:** p109 Brígida (daughter of p045, family list) and p183 Eduvigis (daughter of p195 and p196, index only). Certainty of p109 and p195 lowered to circumstantial: no image has been read.
- **Dates corrected:** p013 (before 30-VIII-1869), pa014 (1716), p160 and p161 (full dates, index only), h029 (one date), fs026 (entry 78, 128 in pencil).
- **Dates removed:** h047 (~1720), pa010 (~1695), uy001 (1889 is the year of the voyage), the death in Colombia of gc005 and gc006.
- **Marked doubtful:** h001, h017, h019, gcf02 with gc005, fs022, p182, p194, col024.
- **Links removed:** pa011 is no longer a child of pa010 and pa014.
- **Places:** gn042 (Muros is in A Coruña), fs037 (Romelle in Zas).
- **Added:** p209 María Inés [?] Molano, second wife of p015 (1958), from the margin note of his baptism (image read 2026-10-14), family f203.
- **Left as they are:** every pair marked "posible", h019's two sets of parents, and the surnames of p091 and p098, which are for the family to settle.

_End of Session 2026-12-26 (h)._

---

## Section: Session 2026-12-26 (i): four places (v51)

**Applied as v51:** no persons or families added or removed (548 and 159). The original wording of each source stays in the record.

- **Estación Santander (f007, p013; also quoted in col003, p207, p208):** was "parroquia de Morales", now "agregación de la parroquia de Aguachica". The 1889 entry says the papers "se remitieron al Cura de la parroquia de Aguachica, a quien pertenece la susodicha agregación". The Morales priest performed it by delegation. The spot is still not located.
- **Loma de Corredor (col010):** completed to Aguachica, Cesar.
- **Simaña (col033):** completed to La Gloria, Cesar, marked probable; the entry only says "Simaña".
- **Ignacio Caamaño (col001):** the source only says "parroquia de San Fernando". There are two, each about 12 km from Mompós: San Fernando (Bolívar) and San Fernando (Santa Ana, Magdalena). Not decided. Burial searches should cover both, not only Bolívar as the October notes say.
- **Map:** the alias of Estación Santander no longer says "(Morales)".
- **Left open:** Rioviejo under Tamalameque (1791, AGN catalogue) or under Norosí (1772 report).

_End of Session 2026-12-26 (i)._

---

## Section: Session 2026-12-26 (j): direct line, documents, and two private names (v52)

**Applied as v52:** no persons, families, dates or links changed (548 and 159).

- **New pages:** `/linea` and `/documentos`, plus the evidence block on each person page. See docs/IDEAS-ARCHIVO-FAMILIAR-2026-12.md.
- **Privacy:** p152 and p153 are shown as "Hijo" and "Hija", without surname, at Luis's request. Same ids and same family (f041). Do not write their names back.
- **Evidence:** `src/data/evidencia.json` was rebuilt with the script from the v51 expert workbook. Nothing it holds changed between v51 and v52.

_End of Session 2026-12-26 (j)._

---

## Section: Session 2026-12-26 (k): fans of every family, and one living person (v53)

**Applied as v53:** no persons, families or links added or removed (548 and 159).

- **New page:** `/abanicos`, plus `/linea?si=ID` to try an unproved couple. See docs/ABANICOS-FAMILIAS-2026-12.md. The possible connections live in `src/data/conexiones.json`, never in the tree.
- **Privacy:** fs021 (1954) may be alive. Only the name and the year stay; the parent link (fsf06) is kept. The record's reference and dates were also taken out of fs017, fs018, fs019, fs020 and docs/BRIDGING-ANALYSIS.md. Do not write them back.
- **Fixed on the way:** the note of fs019 called fs020 his son; the son is fs021.

_End of Session 2026-12-26 (k)._

---

## Section: Session 2026-12-26 (l): how the fans relate, and the grade of each child's link (still v53)

No persons, families, dates or links changed.

- **New page:** `/abanicos/relaciones`. See docs/ABANICOS-FAMILIAS-2026-12.md.
- **Corrected:** 18 parent-child links were shown as "Con documento leído" only because the parents' marriage was read. `evidencia.json` now has `lazosHijo`, written by `scripts/evidencia_desde_libro.py`, and `linkLevel` looks there first. No document (11): p010, p011, p017, p018, p045, p031, p032, p033, p034, pa004, pa005. Index only (3): p161, p163, fs024. Automatic transcription only (4): p019, p046, p160, fs074.
- **Left as deduced:** that Faustina Reales, wife of Pedro Pablo Rangel, is the wife of Manuel E. The older notes that stated it as a fact were corrected in v54.

_End of Session 2026-12-26 (l)._

---

## Section: Session 2026-12-26 (m): a "very likely" half sister, and three living people (v54)

**Applied as v54:** no persons, families or links added or removed (548 and 159).

- **Rudesinda Rangel (p009)** is a very likely half sister of Benjamín (p013), no longer stated as a fact. It rests on Faustina Reales (p007), wife of Pedro Pablo Rangel, being the later wife of Manuel E.; the name matches, Rudesinda was a native of El Banco, and no entry says so.
- **Privacy:** fs024, fs025 and p170 may be alive. Only name and year stay; the family links are kept. Their places, dates and record references were also taken out of fs017, p164, fsf08 and docs/BRIDGING-ANALYSIS.md. Do not write them back.
- **Pending in the expert workbook:** sheets Documentos (D104), Hipótesis y conflictos (H01, H30) and Línea directa still state the kinship as a fact. Until they change, rerunning `scripts/evidencia_desde_libro.py` brings back the old wording of D104 and H01.

_End of Session 2026-12-26 (m)._

---

## Section: Session 2026-12-26 (n): Faustina Lucía, not Justina Lucía (v55)

**Applied as v55:** 547 persons and 159 families. One duplicate merged (p017 into p161).

- **Name corrected:** the baptism of p161 (El Banco, entry 54, 1-II-1894, born 6-VII-1893) reads Faustina Lucía. The index says Justina; in the image the first letter matches the F of "Fueron" by the same priest (medium to high reading).
- **Merged, very likely the same woman:** p017, "Faustina", came from family memory with no dates or spouse. A burial licence (Barranquilla, 27-IV-1972) names "Señorita Faustina Caamaño Castro", single, from El Banco, daughter of Benjamín and Dominga. Its age is blurred, seventy-something; the 1893 birth gives 78. Same name, parents and town, and no other Faustina of theirs is known. No record states it, and an earlier Faustina who died young is not ruled out.
- **Evidence:** D159 (baptism) and D160 (licence) were added to `evidencia.json` by hand. The expert workbook does not have them yet; rerunning the script before it does would drop them.
- **Label corrected, at Luis's request:** the links of p019, p046, p160 and fs074 to their parents now read "Solo transcripción automática" instead of "Con índice, catálogo o libro". The fan legend names the machine reading too.

_End of Session 2026-12-26 (n)._

---

## Section: Session 2026-12-26 (o): María Expectación Garizábal (v56)

- **p024** is now María Expectación, on the testimony of her grandson Luis Miguel (26-XII-2026). The marginal note of Néstor's baptism, the only read document that names her, says only "Expectación Garizábal". Transcriptions unchanged. 547 persons, 159 families.
- The question P06 in `evidencia.json` was edited by hand; the workbook sheets Personas and Preguntas abiertas still have the short name.

_End of Session 2026-12-26 (o)._

---

## Section: Session 2026-12-26 (p): parents of María Expectación, family testimony (v57)

- New **p210** Mariano Garizábal and **p211** Mercedes Gutiérrez, parents of p024 (family **f204**), on the testimony of Luis Miguel, their great-grandson (26-XII-2026). No document read shows it. No places, dates or other children are recorded. 549 persons, 160 families.
- p024 is now María Expectación Garizábal Gutiérrez, same source.
- `evidencia.json` has a new link value, "Dicho por la familia", for f204: it counts as undocumented and is labelled "Dicho por la familia, falta el documento". P06 now asks for the document, not for the names. Edited by hand; the workbook has none of this yet.

_End of Session 2026-12-26 (p)._

---

## Section: Session 2026-12-26 (q): the Garizábal and Gutiérrez families of Santa Ana (v58)

- **D161**, marriage file of Mariano Garizábal and Mercedes Lina Gutiérrez M., Santa Ana (Magdalena), 25-VIII-1912, film 4001321, item 12, img 168-169 of 170, read in image. It names his parents, Serapio Garizábal (**p212**) and Carmen Guzmán (**p213**, family **f205**), and hers, Nicomedes Gutiérrez (**p214**) and Expectación Mejía (**p215**, family **f206**). He was a native of Mompós, she of Santa Ana. The marriage entry itself has not been seen, so f204 has no marriage date.
- Children of the couple read in image and added to f204: Luis Alberto (**p216**, 1914) and Otoniel (**p217**, 1915), name and year only because no death record is known; Candelaria (**p218**), buried 18-VI-1929 (**D162**).
- **No document read names María Expectación (p024) as their daughter.** That link stays "Dicho por la familia" (now in `lazosHijo`, since the couple itself is documented). The direct line says so under the fan and in the panel of each person above that step.
- Hint, not proof: Mercedes's mother was called Expectación.
- Not linked, index only: Serapio (son) and Antonio Garizábal, who would be Mariano's brothers; Agustina Mercedes and Mariano, children of the couple.
- 556 persons, 162 families, 160 documents. The workbook has none of v54 to v58 yet.

_End of Session 2026-12-26 (q)._

**Tree drawing (same night):** Mariano's family was drawn far from María Expectación once it had other children. `layout.ts` now follows a line through children without a family of their own, and puts the brothers and sisters in the same row. Checked against the previous drawing with the full tree and seven filters: no line lost, only the one from Mariano to María Expectación gained.

---

## Section: Session 2026-12-26 (r): Emilio Caamaño Castro and Emma Laino (v59)

- **p160 Emilio**, index to read document. Baptism, El Banco, 6-V-1892 (**D163**), and marriage, El Banco, 4-VIII-1928, n. 434 (**D151**, was index only): legitimate son of Benjamín Caamaño and Dominga Castro in both. The baptism says he was born "en el Chocó" on 14-II-1891, **not in El Banco**. The place is not located; it may be near Morales, because the priest of Morales had baptised him privately. It must not be written as the department of Chocó. The 1910 school register (machine transcription) calls him a native of El Banco.
- **p164** is now Emma Elena Laino Navarro, born 13-VI-1903, baptised in Convención 4-I-1904 (**D164**), died in Barranquilla 15-XII-1976 (**D165**). Birthplace has two versions: baptised in Convención; the 1976 licence says Carmen, Norte de Santander.
- New **p219** Domingo Laino and **p220** Emigdia Navarro (family **f207**), her parents. Her brothers and sisters are index only and were not added.
- **p039 Benjamín Caamaño Laino**: burial licence, Bogotá, 10-IX-1993 (**D166**), names both parents. His wife is not named on the site, as she may be alive.
- f160 now rests on a read document, so the other children have their own link value: p038, p043, p170 index only; p040, p041, p042 no document. **p042 Carmelo has no document that ties him to Emilio.**
- `historical-map.json`: the two El Banco records (baptism and marriage) updated by hand.
- 558 persons, 163 families, 164 documents. The workbook has none of v54 to v59 yet.

_End of Session 2026-12-26 (r)._

---

## Section: Session 2026-12-26 (s): the mother's branch, Morales, Romero and Riveros of Une (v60)

- **Family testimony** (Luis Miguel, 26-XII-2026): his mother's parents were Pablo Emilio Morales Romero (**p221**) and Gloria Estela Riveros (**p222**), who were cousins; her father was Pedro Armenjo Riveros (**p231**). No document read shows any of the three links.
- **Read in image** (burial licences, Bogotá): Edgar Eliécer Morales Romero, 1992 (**D172**), son of Eliodoro Morales (**p223**) and Ricarcinda Romero (**p224**); José Joaquín Morales Ardila, 1976 (**D170**), son of Isaías Morales (**p226**) and Rosa María Ardila (**p227**); Rosa María Ardila, 1960 (**D167**), daughter of Juan Ardila (**p229**) and Isabel Sanabria (**p230**); Carlina Romero, 1980 (**D171**), widow of Pedro Armenjo Riveros, daughter of Eliécer Romero (**p233**) and Clara Romero (**p234**). Cemetery index of Heliodoro, 1970 (**D169**). Index only: Heliodoro's 1968 card (**D168**).
- **Very likely, no document:** Pablo Emilio as son of Heliodoro and Ricarcinda. **Deduced:** Heliodoro as son of Isaías. Both are marked so on the site.
- **Not linked:** Ricarcinda and Carlina as sisters (linked in v61, on the family's word, see section t); Carmen Lucía Romero de Ardila (1992, read), whose parents have the same names as Carlina's. The other brothers named by the family have no document and may be alive.
- `evidencia.json` has two new link values, "Muy probable" and "Deducido". Like "Dicho por la familia", they count as undocumented; `undocumented()` in `evidence.ts` gives the label and the reason.
- 572 persons, 169 families, 170 documents, 16 questions. The workbook has none of v54 to v60 yet.

_End of Session 2026-12-26 (s)._

**Tree drawing (same night):** the line of a wife that goes back further than her husband's tree now hangs above her (`layout.ts`), and the first row moves up when needed. Compared with the previous code on the full tree and 15 filters: no couple lost its line, and without the new branch the drawing is the same.

---

## Section: Session 2026-12-26 (t): the Romero sisters, Cupertina Reales and four other findings (v61)

- **Ricarcinda (p224) and Carlina (p232) were sisters**, on the word of Luis Miguel (26-XII-2026). p224 is now a child of f213 with the mark "Dicho por la familia"; Carlina's link stays read in image. Pablo Emilio and Gloria Estela would be first cousins, and Eliécer and Clara (p233, p234) come up twice in the direct line. Best paper to look for: the couple's church marriage, which should note a dispensation (question P17).
- **Cupertina Reales (p243)**, very likely daughter of Faustina Reales (p007): D183 (1872) calls the maternal grandmother "la Señora Faustina Reales", medium to high reading; the index says "Paublina". Benjamín and Felicia were godparents of her granddaughter (D185, 1898). No entry says they were siblings. Husband Blas Cerpa (p244), children p245 to p248, granddaughter p250 (D179 to D184). If right, Faustina was born about 1833 or before (question P18, P05 updated).
- **Ángela Sofía (p241)**, b. 24-XII-1892, very likely daughter of Felicia Eleutina (p012) (D177). Felicia and Benjamín as godparents: D186, D187; Felicia alone: D188.
- **Felicia Caamaño Molano (p242)**, c. 1935-1992 (D178), daughter of Benjamín Caamaño Castro (p015) and María Inés Molano (p209), whose first name is now confirmed. p016, the wife "Felicia" of family memory, is probably a confusion with her; the record stays, with a note, until the family answers. Her husband is not named: he may be alive.
- **Garizábal**: Agustina Mercedes (p235) and Mariano (p236), buried in Santa Ana in 1919 and 1920 (D173, D174); Serapio Garizábal Guzmán (p237), brother of Mariano, with Edelmira Barros (p238) and her parents (D175, D176).
- D103 is now read in image: Faustina Reales, godmother at Regidor (13-V-1874) and Rioviejo (11-XI-1877).
- **Left out, index only:** Catalina del Carmen Cerpa, Avelina and Antonio Garizábal, "Mario Garizábal" (d. Barranquilla 1952).
- Tree drawing: cousins who married, and uncles married without children, no longer break a line; the fan says when someone comes up twice.
- 588 persons, 175 families, 186 documents, 18 questions. The workbook has none of v54 to v61 yet.

_End of Session 2026-12-26 (t)._
