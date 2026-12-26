/**
 * Places of interest for the migration map.
 * Real historical locations with photos from Wikimedia Commons.
 * Author and license of each photo go in photoCredit.
 */

export interface PlaceOfInterest {
  id: string;
  lat: number;
  lng: number;
  name: string;
  description: string;
  year?: number;
  photo: string; // Wikimedia Commons thumbnail URL
  photoCredit: string;
  type: "church" | "castle" | "city" | "port" | "landmark";
}

/** Miniatura de 500 px en Wikimedia Commons; folder es la carpeta que Commons le da al archivo (md5 del nombre) */
function wikiThumb(folder: string, filename: string, width = 500): string {
  const encoded = encodeURIComponent(filename.replace(/ /g, "_"));
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${folder}/${encoded}/${width}px-${encoded}`;
}

export const PLACES_OF_INTEREST: PlaceOfInterest[] = [
  {
    id: "poi-church",
    lat: 42.6556,
    lng: -9.025,
    name: "Iglesia de Santa María de Caamaño",
    description:
      "Iglesia románica del siglo XII en la parroquia ancestral. La tradición de la familia dice que aquí nació José Tomás (~1815); no se ha encontrado su partida. Los registros parroquiales están en el Archivo Diocesano de Santiago.",
    photo: wikiThumb("f/f1", "Iglesia de Santa María de Caamaño (8187571099).jpg"),
    photoCredit: "José Antonio Gil Martínez, CC BY 2.0",
    type: "church",
  },
  {
    id: "poi-church2",
    lat: 42.6561,
    lng: -9.0242,
    name: "Vista lateral — Sta María de Caamaño",
    description:
      "Vista del campanario y la fachada lateral de la iglesia. Estructura románica con reformas barrocas del siglo XVIII. La inscripción del Castro Caamaño (1177) se encontraba en una fortaleza cercana.",
    photo: wikiThumb("d/d8", "2014 Igrexa de Caamaño. Porto do Son. Galiza-8.jpg"),
    photoCredit: "Lmbuga, CC BY-SA 4.0",
    type: "church",
  },
  {
    id: "poi-castro",
    lat: 42.658,
    lng: -9.028,
    name: "Castro Caamaño (fortaleza, 1177)",
    description:
      '"Fizo Juan de Caamaño, Año de Mill Ciento Setenta et Siete." La fortaleza ancestral donde se estableció la familia. Hoy en ruinas, pero la piedra con la inscripción se conservó hasta tiempos modernos.',
    year: 1177,
    photo: wikiThumb("d/d7", "Caamaño, Porto do Son.jpg"),
    photoCredit: "Iglesia parroquial. Adrián Estévez, CC BY-SA 4.0",
    type: "castle",
  },
  {
    id: "poi-pazo",
    // Aproximada: parroquia de Rubiáns (GeoNames). Antes caía junto a la ría.
    lat: 42.5781,
    lng: -8.733,
    name: "Pazo de Rubianes (Villagarcía de Arousa)",
    description:
      'Construido por García de Caamaño "El Hermoso" en 1411. Torre del siglo XII → palacio del XV → reformado en el XVIII. Hoy es un pazo visitable con jardín de camelias y bodega de albariño. La inscripción original dice "Fizo Fernández de Caamaño anno de 1411".',
    year: 1411,
    photo: wikiThumb("e/e1", "Vilagarcía de Arousa-Pazo de Rubians-Fachada principal (7008680485).jpg"),
    photoCredit: "juantiagues, CC BY-SA 2.0",
    type: "landmark",
  },
  {
    id: "poi-villagarcia",
    lat: 42.5955,
    lng: -8.7644,
    name: "Villagarcía de Arousa — fundada por un Caamaño",
    description:
      'García de Caamaño "El Hermoso" fundó "o meu lugar e porto de VILA-GARCÍA" el 12 de mayo de 1441. Hoy es una ciudad de 38.000 habitantes. El 38% de los emigrantes Caamaño a Buenos Aires embarcaron desde aquí.',
    year: 1441,
    photo: wikiThumb("2/2d", "Vilagarcía de Arousa (city).jpg"),
    photoCredit: "Vanbasten 23, CC BY-SA 3.0",
    type: "city",
  },
  {
    id: "poi-portodoson",
    lat: 42.7248,
    lng: -9.0053,
    name: "Porto do Son",
    description:
      "Puerto pesquero en la Ría de Muros y Noia. La parroquia de Santa María de Caamaño pertenece a este municipio. La tradición de la familia pone aquí el origen de José Tomás Caamaño (~1815), sin documento.",
    photo: wikiThumb("7/72", "Porto do Son 01.jpg"),
    photoCredit: "Lmbuga, CC BY-SA 3.0",
    type: "port",
  },
  {
    id: "poi-noia",
    lat: 42.7883,
    lng: -8.8863,
    name: "Noia — jurisdicción histórica",
    description:
      "Villa medieval y puerto de Compostela. La parroquia de Caamaño estaba bajo la jurisdicción de Noia. Los Caamaño fundaron el Monasterio de Toxosoutos aquí en 1129.",
    year: 1129,
    photo: wikiThumb("4/44", "Noia 060828 .jpg"),
    photoCredit: "Lmbuga, CC BY-SA 3.0",
    type: "city",
  },
  {
    id: "poi-ellisisland",
    lat: 40.6992,
    lng: -74.0396,
    name: "Ellis Island — puerta de entrada a EEUU",
    description:
      "47 Caamaños llegaron a Nueva York vía Ellis Island entre 1892 y 1925. La mayoría procedían de Muros, Carnota y Noia. Fuente: FamilySearch, New York Passenger Arrival Lists.",
    photo: wikiThumb("e/ed", "Ellis Island arrivals.jpg"),
    photoCredit: "Public domain, Library of Congress",
    type: "landmark",
  },
];

/** Type-specific marker icons */
export const POI_ICONS: Record<
  PlaceOfInterest["type"],
  { emoji: string; color: string }
> = {
  church: { emoji: "⛪", color: "#92400e" },
  castle: { emoji: "🏰", color: "#78350f" },
  city: { emoji: "🏘️", color: "#0f766e" },
  port: { emoji: "⚓", color: "#1e40af" },
  landmark: { emoji: "📍", color: "#7c3aed" },
};
