/**
 * Changelog / "What's new" page — tracks research milestones version by version.
 * Server component, zero client JS. Archival tone: scholarly, concise.
 */
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Novedades — Árbol Caamaño",
  description:
    "Historial de versiones del árbol genealógico Caamaño — qué se descubrió, qué se añadió y de qué fuentes.",
};

type ChangeType = "descubrimiento" | "datos" | "fuente" | "corrección" | "ui";

interface ChangeEntry {
  version: number;
  date: string; // YYYY-MM-DD
  title: string;
  type: ChangeType;
  persons?: number; // total persons at this version
  families?: number;
  highlights: string[];
  source?: string; // archive/source cited
}

// ARIA: Reverse-chronological — most recent first.
// Each entry is a research milestone, not a software release.
const CHANGELOG: ChangeEntry[] = [
  {
    version: 61,
    date: "2026-12-26",
    title: "Dos hermanas de Une, y una hija más de Faustina Reales",
    type: "descubrimiento",
    persons: 588,
    families: 175,
    source:
      "Testimonio de Luis Miguel · El Banco, Santa Ana, Puerto Colombia, Cartagena y Bogotá, en FamilySearch",
    highlights: [
      "Ricarcinda y Carlina Romero eran hermanas, según la familia. Por eso Pablo Emilio y Gloria Estela, los abuelos maternos de Luis Miguel, eran primos, y Eliécer y Clara Romero salen dos veces en su línea. Falta el documento.",
      "Es muy probable que Faustina Reales tuviera otra hija, Cupertina, casada en El Banco en 1863 con Blas Cerpa. Sería media hermana de Benjamín y Felicia, que apadrinaron juntos a una nieta suya.",
      "Es muy probable que Felicia, la hermana de Benjamín, tuviera una hija: Ángela Sofía, nacida en 1892.",
      "Mariano Garizábal tuvo un hermano, Serapio, y dos hijos más, que murieron niños en Santa Ana en 1919 y 1920.",
      "Benjamín Caamaño Castro y María Inés Molano tuvieron una hija, Felicia. La esposa «Felicia» que recuerda la familia puede ser una confusión con ella, y su ficha lo dice.",
    ],
  },
  {
    version: 60,
    date: "2026-12-26",
    title: "La rama de la mamá: los Morales, Romero y Riveros de Une",
    type: "descubrimiento",
    persons: 572,
    families: 169,
    source:
      "Testimonio de Luis Miguel · Licencias de inhumación de Bogotá (1960 a 1992), en FamilySearch",
    highlights: [
      "Entran los abuelos maternos de Luis Miguel, Pablo Emilio Morales Romero y Gloria Estela Riveros. Los nombra él, y falta el documento.",
      "Pablo Emilio era, muy probablemente, hijo de Heliodoro Morales Ardila y Ricarcinda Romero, de Une, Cundinamarca. Ningún documento leído lo dice.",
      "Gloria Estela era hija de Pedro Armenjo Riveros y Carlina Romero, según la familia. Que ellos dos eran esposos sí está en un documento leído.",
      "Más arriba hay documentos leídos para los padres de Carlina, Eliécer y Clara Romero, y para los de Rosa María Ardila, Juan Ardila e Isabel Sanabria.",
      "Cada unión sin documento dice ahora por qué está: la cuenta la familia, es muy probable o se deduce de otros papeles.",
    ],
  },
  {
    version: 59,
    date: "2026-12-26",
    title: "Emilio Caamaño Castro y Emma Laino, con documentos leídos",
    type: "descubrimiento",
    persons: 558,
    families: 163,
    source:
      "Parroquias de El Banco y de Convención, y licencias de inhumación de Barranquilla y Bogotá, en FamilySearch",
    highlights: [
      "El bautismo de Emilio (1892) y su boda (1928) nombran a sus padres, Benjamín Caamaño y Dominga Castro. Antes solo había una transcripción automática.",
      "Corrección: Emilio no consta como nacido en El Banco. Su bautismo dice que nació «en el Chocó», un sitio que todavía no se ha ubicado.",
      "Emma Elena Laino Navarro ya tiene fechas, de 1903 a 1976, y padres: Domingo Laino y Emigdia Navarro. Los papeles dan dos lugares para su nacimiento, Convención y Carmen, y quedan los dos.",
      "Benjamín Caamaño Laino, muerto en Bogotá en 1993, también tiene un documento leído que nombra a sus padres. Sus hermanos siguen sin uno.",
    ],
  },
  {
    version: 58,
    date: "2026-12-26",
    title: "Los padres de Mariano Garizábal y de Mercedes Gutiérrez",
    type: "descubrimiento",
    persons: 556,
    families: 162,
    source: "Parroquia de Santa Ana, Magdalena, en FamilySearch",
    highlights: [
      "Un expediente matrimonial de Santa Ana, de 1912, nombra a los padres de Mariano, Serapio Garizábal y Carmen Guzmán, y a los de Mercedes, Nicomedes Gutiérrez y Expectación Mejía.",
      "Entran también tres hijos de la pareja: Luis Alberto, Otoniel y Candelaria.",
      "Que Mariano y Mercedes sean los padres de María Expectación sigue siendo lo que cuenta la familia. Ningún documento leído la nombra a ella, y la línea directa lo dice.",
    ],
  },
  {
    version: 57,
    date: "2026-12-26",
    title: "Los padres de María Expectación, dichos por la familia",
    type: "datos",
    persons: 549,
    families: 160,
    highlights: [
      "Mariano Garizábal y Mercedes Gutiérrez entran al árbol como padres de María Expectación. Lo cuenta su bisnieto Luis Miguel.",
      "Su unión con ella dice «Dicho por la familia, falta el documento», en la línea directa y en su ficha.",
      "El nombre completo de ella queda como María Expectación Garizábal Gutiérrez.",
    ],
  },
  {
    version: 56,
    date: "2026-12-26",
    title: "María Expectación Garizábal, con su nombre completo",
    type: "corrección",
    persons: 547,
    families: 159,
    highlights: [
      "La esposa de Néstor Daniel Caamaño Castro se llamaba María Expectación. Lo cuenta su nieto Luis Miguel.",
      "La nota al margen del bautismo de Néstor, el único documento leído que la nombra, dice solo Expectación. Los dos datos quedan en su ficha.",
    ],
  },
  {
    version: 55,
    date: "2026-12-26",
    title: "Faustina Lucía, no Justina Lucía",
    type: "corrección",
    persons: 547,
    families: 159,
    highlights: [
      "La hija de Benjamín y Dominga nacida en 1893 se llamaba Faustina Lucía. El índice decía Justina, pero en la partida de bautismo la primera letra es una F.",
      "Estaba dos veces en el árbol. La otra ficha, Faustina, venía de la memoria de la familia. Es muy probable que sean la misma, por el nombre y los padres, y ahora tiene una sola.",
      "Una licencia de inhumación de Barranquilla, del 27 de abril de 1972, nombra a la señorita Faustina Caamaño Castro, de El Banco, hija de los dos.",
      "Cuatro uniones entre padres e hijos dicen ahora «Solo transcripción automática»: una máquina leyó el papel y nadie lo ha confirmado.",
    ],
    source:
      "Bautismos de El Banco (1894) · Licencias de inhumación de Barranquilla (1972)",
  },
  {
    version: 54,
    date: "2026-12-26",
    title: "Una media hermana «muy probable», y tres fichas reservadas",
    type: "corrección",
    persons: 548,
    families: 159,
    highlights: [
      "Rudesinda Rangel queda como «muy probable» media hermana de Benjamín. Las partidas nombran como madre de cada uno a una Faustina Reales, pero ninguna dice que sea la misma.",
      "Las fichas de otras tres personas que pueden estar vivas quedaron solo con su nombre y el año.",
    ],
  },
  {
    version: 53,
    date: "2026-12-26",
    title: "Los abanicos de todas las familias",
    type: "ui",
    persons: 548,
    families: 159,
    highlights: [
      "Abanicos es una página nueva: 60 abanicos de 41 familias, por zona y con buscador. Cada uno llega hasta donde llegan los papeles.",
      "Veinte familias podrían conectarse con la línea de Manuel E. Caamaño. Ninguna está probada: cada una dice qué hay a favor, qué hay en contra y qué papel la probaría.",
      "En la línea directa se puede ver cómo quedaría con cada pareja posible. Va rayada y con el aviso «Posible, sin probar», y el árbol no la une.",
      "La ficha de una persona que puede estar viva quedó solo con su nombre y el año.",
      "Cómo se relacionan los abanicos es otra página nueva: se escogen dos y dice qué antepasados comparten, qué matrimonio junta a sus familias o si nada las une.",
      "Dieciocho uniones entre padres e hijos decían «Con documento leído» por la boda de los padres, sin un papel leído que nombrara al hijo. Ahora cada una muestra lo que de verdad la respalda.",
    ],
  },
  {
    version: 52,
    date: "2026-12-26",
    title: "La línea directa y los documentos, a la vista",
    type: "ui",
    persons: 548,
    families: 159,
    highlights: [
      "Línea directa es una página nueva: un abanico con los antepasados conocidos y con los huecos. Cada hueco dice qué papel lo cerraría y dónde se está buscando.",
      "Documentos reúne 156 papeles con buscador. Cada uno dice qué prueba y qué no, y enlaza al original cuando lo hay.",
      "Cada ficha muestra qué respalda a la persona, qué documentos la nombran y qué falta saber.",
      "Los nombres de dos menores de la familia ya no se muestran.",
    ],
  },
  {
    version: 51,
    date: "2026-12-26",
    title: "Cuatro lugares, precisados",
    type: "corrección",
    persons: 548,
    families: 159,
    highlights: [
      "La Estación Santander, donde se casaron Benjamín y Dominga en 1889, era de la parroquia de Aguachica y no de la de Morales. Lo dice la misma partida: el cura de Morales solo hizo la boda, con permiso del obispo.",
      "María Natividad Pérez era de Loma de Corredor, que hoy queda en Aguachica, Cesar.",
      "Gerónima Micaela Rojas era de Simaña, que probablemente es el de La Gloria, Cesar. La partida no dice cuál.",
      "A Ignacio Caamaño lo enterraron en 'la parroquia de San Fernando'. Hay dos cerca de Mompós, uno en Bolívar y otro en Magdalena, y la fuente no dice cuál. Los dos quedan anotados.",
    ],
    source:
      "Matrimonios de Morales (1889 y 1893) · Semanario de la Provincia de Cartagena (1843)",
  },
  {
    version: 50,
    date: "2026-12-26",
    title: "Personas repetidas y fechas imposibles, corregidas",
    type: "corrección",
    persons: 548,
    families: 159,
    highlights: [
      "Siete personas estaban dos veces y ahora tienen una sola ficha, con las fuentes de las dos: Tomás, el pasajero de 1905, y seis de la rama de Ferrol y Romelle. Cuando las fechas no coincidían quedan las dos, marcadas como dudosas.",
      "Brígida Caamaño y Eduvigis Caamaño Romero estaban mezcladas en una ficha. Ahora son dos mujeres: Eduvigis es la hija de Tomás y Eusebia Romero.",
      "Se quitaron o se marcaron las fechas que no podían ser, como un nacimiento hacia 1720 en alguien con papeles de 1689. Cada ficha explica el motivo.",
      "Entra María Inés [?] Molano, con quien Benjamín Caamaño Castro se casó en San Martín (Meta) en 1958.",
      "Siguen abiertos los padres de García de Caamaño 'El Alto' y cuál de los dos hermanos, Rafael o Joaquín, murió en 1849.",
    ],
  },
  {
    version: 49,
    date: "2026-12-26",
    title: "El árbol abre con los Caamaño de Colombia a la vista",
    type: "ui",
    persons: 554,
    families: 159,
    highlights: [
      "Antonino Castro y Emilia Erazo aparecen encima de su hija Dominga, con su línea y sin activar ningún filtro.",
      "Lo mismo vale para las demás parejas en que se conocen los padres de los dos. Miguel Caamaño Soto ya cuelga de su padre, Trinidad.",
      "El árbol abre ahora con dos capas activas, Familia y Censos: 370 personas en lugar de 190. Censos se puede quitar en Filtros.",
    ],
  },
  {
    version: 48,
    date: "2026-12-26",
    title: "Los padres de Dominga Castro",
    type: "descubrimiento",
    persons: 554,
    families: 159,
    highlights: [
      "Dominga Castro, la esposa de Benjamín A. Caamaño, era 'hija legítima de Antonino Castro i Emilia Erazo, difuntos ambos'. Lo dice su partida de matrimonio, del 4 de octubre de 1889.",
      "Los nombres ya estaban en las notas de Benjamín; ahora tienen su propia ficha. La partida no dice de dónde eran.",
    ],
    source:
      "Matrimonio de Benjamín y Dominga, Estación Santander, 1889 (libro de Morales, número 50)",
  },
  {
    version: 47,
    date: "2026-12-26",
    title: "Tres parejas Caamaño más en Rioviejo y una en Mompós",
    type: "descubrimiento",
    persons: 552,
    families: 158,
    highlights: [
      "Felipe Camaño y María del Rosario Soto fueron los padres de María Asunción Caamaño, de Rioviejo. Lo dice el bautismo de su nieto Justo Rufino, el 24 de marzo de 1873. Son de la generación de los padres de Manuel, o cercana, pero nada los une a él.",
      "José de los Santos Caamaño, muerto antes de septiembre de 1874, y Vicenta Tafur tuvieron a Genoveva, que lleva el apellido de la madre.",
      "Pedro José Camaño y Águeda López tuvieron a Feliciana. Puede ser el Pedro Francisco de Arenal, casado también con una Águeda López, pero ninguna partida lo dice y por eso van separados.",
      "En Mompós, Segundo Camaño y Francisca Muñoz bautizaron a Margarita Josefa en 1836. Se casó allí en 1850. Nada los une a Rioviejo.",
      "Estevan Caamaño tiene un nieto más, Eulogio José, nacido en 1871, hijo de Martina.",
      "Ninguna de estas partidas nombra a los padres de Manuel E. Caamaño.",
    ],
    source:
      "Bautismos de Rioviejo (1871-1894), bautismo y boda en Mompós (1836 y 1850)",
  },
  {
    version: 46,
    date: "2026-12-26",
    title: "Benjamín, padrino en Rioviejo en 1877",
    type: "descubrimiento",
    persons: 525,
    families: 147,
    highlights: [
      "Un 'Benjamin A. Caamaño' fue padrino en Rioviejo el 9 de febrero de 1877. Es casi seguro el Benjamín de la familia, porque Rudesinda, muy probable media hermana suya, vivía allí, aunque la partida no nombra a sus padres. Si es él, nació bastante antes de 1869.",
      "Jacob Caamaño Rangel ya tiene fecha de nacimiento: 28 de noviembre de 1874. Su bautismo nombra a los cuatro abuelos. Que sea el Jacob que se casó en 1909 se deduce del nombre y de los padres.",
      "Nueva pareja de la generación de los abuelos: Isidro Caamaño y Calista Cañas, muertos antes de octubre de 1875, con su hija Telésfora y una nieta.",
      "Martina, la hija de Estevan Caamaño, aparece con dos apellidos: Flórez en 1873 y Caamaño en 1874. Otros Caamaño pueden estar anotados con el apellido de la madre.",
      "Entran también Simón Tiburcio, hijo de Martina, y dos madrinas: Rufa Caamaño y Dolores Padilla de Caamaño.",
    ],
    source: "Bautismos de Morales y Rioviejo (1874-1877)",
  },
  {
    version: 45,
    date: "2026-12-26",
    title: "Un Manuel Estevan Caamaño en Rioviejo",
    type: "descubrimiento",
    persons: 517,
    families: 145,
    highlights: [
      "Un bautismo de Rioviejo de 1876 nombra como abuelos a 'Manuel Estevan Caamaño y Antonia Aquilina, difuntos'. Podría ser Manuel E., el padre de Benjamín: coinciden el nombre, la inicial y el pueblo. No está probado, así que va separado.",
      "Lo que falta explicar: un bautismo de 1873 de la misma familia no lo llama difunto, y Manuel E. murió en 1869. Puede ser un olvido del cura.",
      "Otro bautismo, de Morales en 1873, nombra a un Manuel E. Camaño como abuelo, con Inés Faustina Campo. Tampoco se sabe si es él.",
      "Un hijo de Gregoria Caamaño, José Pilar Badillos, y una nieta, María Dorotea, bautizada en Morales en 1873.",
      "Entran también Estevan Camaño, de Rioviejo, con una hija y una nieta; Juana Bautista Caamaño, madrina en 1876; y, en El Banco, Melchor Camaño (1848) y Ermógenes Camaño [?] (1850).",
      "Ninguna de estas partidas nombra a los padres de Manuel E.",
    ],
    source:
      "Bautismos de Morales y Rioviejo (1868-1876) · Entierros de El Banco (1848 y 1850)",
  },
  {
    version: 44,
    date: "2026-12-26",
    title: "Más Caamaños del río: Arenal, Regidor, Norosí, El Banco y Mompós",
    type: "descubrimiento",
    persons: 493,
    families: 137,
    highlights: [
      "Los matrimonios de Morales de 1868 a 1894 se leyeron completos, imagen por imagen. Ninguno nombra a los padres de Manuel E. Caamaño, el padre de Benjamín.",
      "Cuatro hombres Caamaño que ya eran adultos a mediados del siglo XIX: Facundo y Pedro Francisco, de Arenal; Policarpo, de Regidor; y Nicolás, de Rioviejo. Entran con sus hijos y sin padres, porque ninguna partida los nombra.",
      "Nicolasa Camaño, natural de Rioviejo, se casó en El Banco en 1849 y tuvo allí tres hijas. Es del mismo pueblo que Manuel y vivió donde él vivió. Puede ser pariente suya; no está probado.",
      "Las menciones más antiguas leídas en imagen hasta hoy: Ygnatio Camaño, padrino en Chiscas (Boyacá) en 1701, y Juliana Pastora Camaño, madre en Mompós en 1808. Sin vínculo conocido con la familia.",
      "Fecha exacta de la boda de Miguel Caamaño Soto y Rudesinda Rangel: 7 de febrero de 1874, en Rioviejo.",
      "Corrección: Benjamín y Dominga se casaron el 4 de octubre de 1889 en la Estación Santander, no en El Banco. El obispo autorizó la boda por telegrama, porque ella estaba grave, y la presenció el regidor, Miguel Caamaño Soto.",
      "Hay otros registros de un Manuel Camaño en El Banco en 1850. No se sabe si es el mismo Manuel E., así que van separados.",
    ],
    source:
      "Matrimonios de Morales (1868-1894) · Matrimonios y entierros de El Banco (1847-1863) · Bautismos de Mompós, Norosí y Chiscas",
  },
  {
    version: 43,
    date: "2026-12-26",
    title: "Los padres de Trinidad: José Encarnación y María Pantaleona",
    type: "descubrimiento",
    persons: 444,
    families: 117,
    highlights: [
      "El segundo matrimonio de Trinidad Caamaño (Rioviejo, 25 de octubre de 1891, con Manuela Ortiz) lo llama 'hijo lejítimo de José Encarnacion Caamaño y Mª Pantaliona Rodriguez difuntos'. Es una generación nueva con documento.",
      "Corrección: Trinidad no era hijo de José Tomás, el patriarca de la tradición. Esa idea nunca tuvo documento y esta partida la contradice.",
      "Nueva pareja de Rioviejo: Manuel Antonio Caamaño y Raimunda Mesa, padres de Gregoria. Raimunda murió en 1871, de unos 80 años, ya viuda.",
      "Los padres de Manuel E., el padre de Benjamín, siguen sin documento. Las dos parejas son posibles y ninguna está probada.",
      "Nuevo hijo de Trinidad y Damiana Soto: Facundo, que se volvió a casar en Rioviejo en 1893.",
      "Toribio y Canuta Camaño (1871) y Felipa Caamaño (1898) entran sin padres, porque sus partidas de entierro no los nombran. Canuta era natural de Rioviejo y nació hacia 1813, si la edad es exacta: ya había Caamaños allí antes de la fecha que la tradición da para la llegada de José Tomás.",
      "El archivo diocesano de Santiago respondió en abril que no hace búsquedas por encargo. Sus libros solo se consultan en persona.",
    ],
    source:
      "Matrimonios de Morales (1891 y 1893) · Entierros de Morales y Rioviejo (1871, 1877 y 1898)",
  },
  {
    version: 42,
    date: "2026-10-14",
    title: "El padre de Benjamín era Manuel, de Rioviejo",
    type: "descubrimiento",
    persons: 430,
    families: 110,
    highlights: [
      "Es muy probable que Faustina Reales estuviera casada antes con Pedro Pablo Rangel. Rudesinda Rangel, la hija de ese matrimonio y muy probable media hermana de Benjamín, se casó hacia 1874 con Miguel Caamaño Soto, hijo de Trinidad. De ser así, las dos familias estaban unidas.",
      "En agosto de 1869 Manuel le donó una casa en El Banco a sus hijos Benjamín y Felicia, un mes antes de casarse en su lecho de muerte.",
      "Cuatro hijos de Benjamín (Manuel Felipe, Emilio, Benjamín y Camilo) se matricularon en el Colegio Mayor del Rosario, en Bogotá. Benjamín hijo murió en Bogotá en 1972 y Camilo en 1980.",
      "Hacia 1895 Benjamín compró una plantación de cacao y plátano en el sitio de Las Bonitas, sobre el río Lebrija, por 540 pesos.",
      "Emilio y su esposa Emma Laino estaban repetidos en el árbol. Ahora es una sola familia con sus siete hijos.",
      "Revisión de tres expertos en genealogía: se unieron personas repetidas (Miguel, Rudesinda, Licerio, Felicia, Glicerio), se quitaron familias mal armadas y bajó la certeza de los datos vistos solo en índices.",
      "En su boda de 1889, Benjamín A. Caamaño aparece como 'hijo legítimo de Manuel E. Caamaño i Faustina J. Reales, difunto el primero'. No era hijo de José Tomás, como decía la tradición.",
      "Manuel Camaño, 'natural de Rioviejo', se casó con Faustina Reales en El Banco el 3 de octubre de 1869, in artículo mortis, y fue enterrado allí días después.",
      "Rioviejo es el pueblo de Trinidad Caamaño y Damiana Soto. El parentesco de Manuel con Trinidad es probable pero no está probado: ninguna partida nombra a sus padres.",
      "Felicia Eleutina (1864) queda confirmada como hija de Manuel y Faustina.",
      "Nuevo: Matías Caamaño, enterrado en Rioviejo en diciembre de 1897 a los 48 años, 'hijo legítimo de Trinidad Caamaño y Damiana Soto'.",
    ],
    source:
      "Matrimonios de Morales (1889) y El Banco (1869) · Entierros de El Banco (1869)",
  },
  {
    version: 41,
    date: "2026-10-14",
    title: "Partidas de El Banco leídas: la fecha real de Néstor",
    type: "corrección",
    persons: 430,
    families: 115,
    highlights: [
      "Néstor Daniel Caamaño Castro nació el 3 de enero de 1901, no el 2 (partida 1.055 de la Santa Iglesia del Banco). La nota marginal registra su boda con Expectación Garizábal en Guamal, el 16 de junio de 1952.",
      "Bautismos de Benjamín (1896) y Camilo Antonio (1898) Caamaño Castro leídos en el original. Su padre aparece siempre como 'Benjamín A. Caamaño'.",
      "Camilo y María Luisa Villalobos estaban duplicados en el árbol. Ya son una sola pareja.",
      "Puebla: la imagen citada para las bodas de 1815 y 1848 resultó ser el despacho matrimonial de Luisa Caamaño y Machado con José María Aguilar (1872). Citas corregidas.",
    ],
    source: "FamilySearch film 004001320 (El Banco) · 939V-5K9D-PB (Puebla)",
  },
  {
    version: 40,
    date: "2026-10-14",
    title: "Partidas de Muros leídas en el original + un Caamaño en Mompós",
    type: "descubrimiento",
    persons: 432,
    families: 116,
    highlights: [
      "Leídas por primera vez las imágenes del expediente AGI Contratación 5590 N.6: copia certificada de la boda de Jacobo Luaces de Caamaño (27-I-1697) y del bautismo de su hijo Ignacio (6-VII-1700) en San Pedro de Muros. La línea Simón, Jacobo, Ignacio ya tiene partidas, no solo catálogo.",
      "Corrección: Ignacio de Luaces no murió en Nueva España. Se ahogó en el Río de la Plata, frente a Buenos Aires, el 12-II-1727.",
      "+7 personas de Muros: María Fernández de Orxas, sus padres Pedro de Orxas y María Fernández de Baños, y los hermanos Josefa, Antonio, Simón y Juana.",
      "Ignacio Caamaño, anciano con estancia a cuatro leguas de Mompós, asesinado hacia 1842 junto a su nieta Buenaventura (Semanario de la Provincia de Cartagena, 1843). Es el Caamaño más antiguo hallado en el distrito de Mompós. Sin vínculo probado con Trinidad ni con José Tomás Sr.",
      "La Brecha 2 sigue abierta.",
    ],
    source:
      "AGI Contratación 5590 N.6 · 5459 N.9 · 5465 N.1 R.9 · ARChV 3703,1 · Banrep (prensa 1843)",
  },
  {
    version: 32,
    date: "2026-04-13",
    title: "PARES Catastro finalizado + integración Galiciana",
    type: "descubrimiento",
    persons: 415,
    families: 111,
    highlights: [
      "13 Caamaños identificados en el Catastro de Ensenada (1752), feligresía de Sta. María de Caamaño — 3 clústeres: de los Santos, canteros, hacendado.",
      "Francisco de los Santos Thomás de Caamaño: nombre compuesto coincide con el patriarca p001 (José Tomás). Hipótesis de conexión generacional.",
      "Incorporados 13 registros de Galiciana — nueva fuente documental añadida al árbol.",
      "Pedro Caamaño y Andrés Caamaño identificados como canteros activos en la parroquia (f.174v). Próximo paso: protocolos notariales AHPA Noia 1740–1780.",
      "Simancas confirmó que las imágenes originales ya estaban en PARES 6092354. Cerrado.",
      "Nuevo: Carlos Infantes Buil (Jefe Referencias Simancas) confirmó que las Respuestas Particulares originales están en el ARG (Arquivo do Reino de Galicia).",
    ],
    source: "PARES 6092354 · Galiciana · ARG (pendiente)",
  },
  {
    version: 21,
    date: "2026-04-10",
    title: "Integración masiva: PARES, Geneanet larapat, Depo FE10",
    type: "datos",
    persons: 341,
    families: 91,
    highlights: [
      "+78 personas en una sesión: datos del Catastro 1752, árbol larapat (Patrice Lara, Geneanet) y Depo fondo FE10 Familia Caamaño.",
      "Pedro Bazarra Caamaño (1712–1767): matching triple confirmado — PARES Catastro + Depo fondo + Geneanet. Brecha 2 (1760–1815) ~95% cerrada cronológicamente.",
      "Bernarda de Luces Bazarra identificada como madre de Pedro Bazarra Caamaño (1712), vinculando la línea con la línea hidalga 'de Luces Caamaño y Sotomayor'.",
      "Confirmados padres de h019 García 'El Alto' vía Depo sig. 1.195/15.",
      "6 fuentes primarias citables en este punto: García Carraffa · PARES 6092354 · Depo FE10 · Geneanet larapat · AHDS fol.113 · CEMLA.",
    ],
    source:
      "PARES 6092354 · Geneanet larapat · Depo FE10 (Arquivo do Reino de Galicia)",
  },
  {
    version: 13,
    date: "2026-04-05",
    title: "El Banco confirmado + Rama RD + FamilySearch masivo",
    type: "descubrimiento",
    persons: 263,
    families: 76,
    highlights: [
      "El Banco, Magdalena confirmado como residencia familiar por registros de bautismo: Emilio (1891), Faustina Lucía (1893), Camilo Antonio (1898), Néstor Daniel (1901). FamilySearch Film #004001320.",
      "Néstor Daniel Caamaño Castro (p023): partida de bautismo #1055, 2 de enero de 1901 — primer documento primario de la línea directa.",
      "Línea dominicana añadida: Diego José Caamaño y Posé → Ramón → Álvaro y Ramiro → RD. Fuente: marielacaamano.blogspot.com.",
      "Cluster de Granada (FamilySearch): Juan Becerra Camaño (~1745, nacido en Noya, Coruña). Su expediente pre-matrimonial nombraría a sus padres — alta prioridad.",
      "Mariana Camano (†1730, Granada, nacida en Galicia) — Caamaño gallego en Granada anterior al cluster Juan Becerra.",
    ],
    source: "FamilySearch Film #004001320 · FamilySearch Granada cluster",
  },
  {
    version: 9,
    date: "2026-04-04",
    title: "Cluster Ribeira/Palmeira + CEMLA 100 pasajeros",
    type: "fuente",
    persons: 217,
    families: 60,
    highlights: [
      "Pablo Caamaño Villa (fs003, 1802, Palmeira/Muros) — marinero viudo, el Caamaño más antiguo documentado en la zona portuaria.",
      "José Caamaño González (fs005, 1833, Lomba, Palmeira) — probable hijo de Pablo, familia completamente documentada.",
      "CEMLA: 100 pasajeros Caamaño a Buenos Aires 1884–1907. Tomás Caamaño (1905, Villagarcía) llega con hijos Amalia y Manuel — mismo nombre que el patriarca p001.",
      "Combinación de apellidos 'Caamaño Soto' confirmada en Uruguay: José Caamaño Soto (uy001) — refuerza la tradición oral de la madre Soto.",
      "BRECHA 2 reanalizada: Pablo (1802) y José Tomás (p001, ~1815) son contemporáneos — la brecha es documental, no temporal.",
    ],
    source: "FamilySearch · CEMLA Buenos Aires · Geneanet gn001–gn006",
  },
  {
    version: 7,
    date: "2026-04-03",
    title: "Línea medieval documentada + García Carraffa Tomo XX",
    type: "fuente",
    persons: 217,
    families: 60,
    highlights: [
      "20 generaciones documentadas desde Rodrigo García de Caamaño (h001, s. XII, conquista de Baeza) hasta Luis Miguel (p151, 1983).",
      "García de Caamaño 'El Hermoso' (h017, ~1400s): fundó Villagarcía de Arousa (1441), construyó el Pazo de Rubianes.",
      "José Antonio de Mendoza Caamaño (h021, 1667–1746): 3.er Marqués de Villagarcía, Virrey del Perú (1736–1746).",
      "Jacinto Caamaño Moraleja (gc010, 1759): explorador naval, Camano Island (WA) y Caamaño Sound (BC) llevan su nombre.",
      "José María Plácido Caamaño (gc011, 1838): Presidente de Ecuador (1884–1888).",
      "Sistema 'Yo soy': URLs compartibles con ?yo=slug para identificación personalizada en WhatsApp.",
    ],
    source:
      "García Carraffa Diccionario Heráldico y Genealógico, Tomo XX · Genealogías de Colombia",
  },
  {
    version: 1,
    date: "2026-03-28",
    title: "Árbol inicial — rama Colombia directa",
    type: "datos",
    persons: 50,
    families: 15,
    highlights: [
      "Árbol fundacional: José Tomás Caamaño (p001, ~1815, Sta. María de Caamaño, Porto do Son) → Colombia.",
      "Tradición oral documentada: tres hermanos (José María → RD, Salvador → Ecuador, Desconocido → Argentina).",
      "Línea directa confirmada por registros civiles hasta Luis Miguel Caamaño (p151, 1983).",
      "Esposa Soto: apellido confirmado indirectamente por la combinación Caamaño+Soto en otros registros.",
    ],
    source: "Tradición oral familiar · Registros civiles Colombia",
  },
];

const TYPE_META: Record<
  ChangeType,
  { label: string; bgClass: string; textClass: string; borderClass: string }
> = {
  descubrimiento: {
    label: "Descubrimiento",
    bgClass: "bg-teal-50",
    textClass: "text-teal-700",
    borderClass: "border-teal-200",
  },
  datos: {
    label: "Nuevos datos",
    bgClass: "bg-blue-50",
    textClass: "text-blue-700",
    borderClass: "border-blue-200",
  },
  fuente: {
    label: "Nueva fuente",
    bgClass: "bg-purple-50",
    textClass: "text-purple-700",
    borderClass: "border-purple-200",
  },
  corrección: {
    label: "Corrección",
    bgClass: "bg-amber-50",
    textClass: "text-amber-700",
    borderClass: "border-amber-200",
  },
  ui: {
    label: "Mejora UI",
    bgClass: "bg-slate-50",
    textClass: "text-slate-600",
    borderClass: "border-slate-200",
  },
};

export default function NovedadesPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="border-b border-slate-300 bg-gradient-to-b from-slate-50 to-white">
        <div className="h-0.5 w-full bg-gradient-to-r from-teal-300 via-teal-400 to-teal-300" />
        <div className="mx-auto max-w-3xl px-4 py-6 md:px-6 md:py-8">
          <h1 className="font-serif text-2xl font-semibold text-slate-950 md:text-3xl">
            Novedades
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-slate-600 italic md:text-base">
            Historial de descubrimientos e incorporaciones al árbol genealógico
            — versión a versión.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-6 md:px-6 md:py-8">
        {/* Timeline list */}
        <ol className="relative space-y-8 border-l-2 border-slate-200 pl-6">
          {CHANGELOG.map((entry, i) => {
            const typeMeta = TYPE_META[entry.type];
            const isLatest = i === 0;
            return (
              <li key={entry.version} className="relative">
                {/* Timeline dot */}
                <span
                  className={`absolute -left-[31px] flex h-4 w-4 items-center justify-center rounded-full border-2 border-white ${isLatest ? "bg-teal-500" : "bg-slate-300"}`}
                  aria-hidden="true"
                />

                <article>
                  {/* Version + date + type badge */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      v{entry.version}
                    </span>
                    <time
                      dateTime={entry.date}
                      className="text-xs text-slate-500"
                    >
                      {new Date(entry.date).toLocaleDateString("es-CO", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </time>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${typeMeta.bgClass} ${typeMeta.textClass} ${typeMeta.borderClass}`}
                    >
                      {typeMeta.label}
                    </span>
                    {isLatest && (
                      <span className="rounded-full bg-teal-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        Actual
                      </span>
                    )}
                  </div>

                  {/* Title + person count */}
                  <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-serif text-base font-semibold text-slate-950 md:text-lg">
                      {entry.title}
                    </h2>
                    {entry.persons && (
                      <span className="shrink-0 text-xs tabular-nums text-slate-500">
                        {entry.persons} personas · {entry.families} familias
                      </span>
                    )}
                  </div>

                  {/* Highlights */}
                  <ul className="mt-2 space-y-1.5">
                    {entry.highlights.map((h, j) => (
                      <li
                        key={j}
                        className="flex gap-2 text-sm leading-relaxed text-slate-700"
                      >
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400"
                          aria-hidden="true"
                        />
                        {h}
                      </li>
                    ))}
                  </ul>

                  {/* Source citation */}
                  {entry.source && (
                    <p className="mt-2 text-[11px] text-slate-400 italic">
                      Fuentes: {entry.source}
                    </p>
                  )}
                </article>
              </li>
            );
          })}
        </ol>

        <p className="mt-10 text-center text-xs text-slate-400 italic">
          El árbol crece con cada carta enviada, cada microfilm revisado y cada
          respuesta de archivo.
        </p>
      </div>
    </div>
  );
}
