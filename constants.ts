/**
 * Configuración central del sitio.
 * Cambia aquí el nombre, el WhatsApp y el dominio cuando estén definidos.
 */

export const SITE = {
  name: "Pinturas Bar",
  tagline: "Pintura a la cal para fachadas",
  description:
    "Pintura a la cal artesanal para exteriores en Valencia, Venezuela. Renueva la fachada de tu casa con un acabado natural, transpirable y de estilo villa.",
  // Dominio provisional. Cámbialo también en NEXT_PUBLIC_SITE_URL al desplegar.
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://pinturascalvalencia.vercel.app").replace(
    /\/$/,
    "",
  ),
  // Placeholder: reemplaza por el número real (formato internacional, sin + ni espacios).
  whatsappNumber: "584120000000",
  whatsappDisplay: "+58 412 000 0000",
  email: "hola@pinturasbar.com",
  instagram: "https://www.instagram.com/",
  city: "Valencia",
  region: "Carabobo",
  country: "VE",
  countryName: "Venezuela",
} as const;

export const WHATSAPP_MESSAGE =
  "Hola, vi su página y quiero cotizar la pintura de la fachada de mi casa.";

export function whatsappUrl(
  message: string = WHATSAPP_MESSAGE,
  source?: string,
): string {
  const text = source ? `${message} (desde ${source})` : message;
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export type Benefit = {
  key: "breath" | "craft" | "weather" | "villa";
  title: string;
  description: string;
};

export const BENEFITS: Benefit[] = [
  {
    key: "breath",
    title: "Muros que respiran",
    description:
      "La cal es transpirable: deja que la humedad natural del muro encuentre su salida. Un acabado más amable con la casa y con quienes la habitan.",
  },
  {
    key: "craft",
    title: "Acabado artesanal",
    description:
      "Cada mezcla se prepara y se aplica a mano. El resultado es una textura sedosa, con pequeñas variaciones que hacen que ningún muro se vea igual a otro.",
  },
  {
    key: "weather",
    title: "Resistente a la intemperie",
    description:
      "Pensada para el sol y la lluvia de nuestra tierra. Un acabado que se mantiene bello con el cuidado adecuado y una buena preparación del muro.",
  },
  {
    key: "villa",
    title: "Estilo villa",
    description:
      "Ese blanco cremoso y esos tonos tierra que evocan las villas de Bali y la calidez de la casa colonial venezolana.",
  },
];

export type Service = {
  key: "fachadas" | "muros" | "patios" | "detalles" | "flipping" | "mantenimiento";
  title: string;
  description: string;
};

export const SERVICES: Service[] = [
  {
    key: "fachadas",
    title: "Fachadas de casas",
    description:
      "La cara de tu hogar: muros principales, frontis y paredes que reciben el sol y la lluvia todos los días.",
  },
  {
    key: "muros",
    title: "Muros y cercas",
    description:
      "Muros perimetrales, cercas y paredes de lindero que también merecen un acabado cuidado y parejo.",
  },
  {
    key: "patios",
    title: "Patios y jardines",
    description:
      "Paredes de patios, terrazas y jardines interiores que piden un blanco cálido y un aire natural.",
  },
  {
    key: "detalles",
    title: "Detalles arquitectónicos",
    description:
      "Arcos, columnas, cornisas y molduras donde la textura artesanal de la cal se luce de verdad.",
  },
  {
    key: "flipping",
    title: "Antes de vender o alquilar",
    description:
      "Reacondicionamos la fachada para que la propiedad se vea lista, cuidada y atractiva en fotos y visitas.",
  },
  {
    key: "mantenimiento",
    title: "Retoques y mantenimiento",
    description:
      "Repasos puntuales y recomendaciones sencillas para conservar el acabado con el paso del tiempo.",
  },
];

export const ZONES = [
  { name: "Valencia", note: "Centro y urbanizaciones" },
  { name: "Naguanagua", note: "Área metropolitana" },
  { name: "San Diego", note: "Área metropolitana" },
  { name: "Guacara", note: "Área metropolitana" },
  { name: "Los Guayos", note: "Área metropolitana" },
  { name: "San Joaquín", note: "Área metropolitana" },
] as const;

export type ComparisonRow = {
  aspect: string;
  cal: string;
  acrilico: string;
};

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    aspect: "Acabado",
    cal: "Mate sedoso, con variaciones hechas a mano",
    acrilico: "Uniforme y liso, de fábrica",
  },
  {
    aspect: "Transpirabilidad",
    cal: "Deja respirar el muro",
    acrilico: "Forma una película más cerrada",
  },
  {
    aspect: "Textura",
    cal: "Artesanal, con un relieve suave",
    acrilico: "Lisa y pareja",
  },
  {
    aspect: "Estilo",
    cal: "Villa, colonial y mediterráneo",
    acrilico: "Moderno y neutro",
  },
  {
    aspect: "Mantenimiento",
    cal: "Retoques localizados y cuidados simples",
    acrilico: "Lavado y repintado por zonas",
  },
  {
    aspect: "Cuándo elegirla",
    cal: "Si buscas un acabado con carácter y textura",
    acrilico: "Si buscas rapidez y un color uniforme",
  },
];

export type ProcessStep = {
  number: string;
  title: string;
  description: string;
};

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: "01",
    title: "Visita y medición",
    description:
      "Vamos a tu casa en Valencia, medimos la superficie y revisamos el estado del muro. De ahí sale tu cotización por m².",
  },
  {
    number: "02",
    title: "Preparación del muro",
    description:
      "Limpiamos y preparamos la superficie según lo que necesite. Te contamos lo que encontramos antes de empezar.",
  },
  {
    number: "03",
    title: "Mezcla artesanal",
    description:
      "Preparamos la pintura a la cal con nuestra fórmula: cal, arena cernida y polvo de mármol. Sin atajos.",
  },
  {
    number: "04",
    title: "Aplicación a mano",
    description:
      "Aplicamos con cuidado, paño por paño, buscando ese acabado sedoso y artesanal que buscamos en cada fachada.",
  },
  {
    number: "05",
    title: "Entrega y revisión",
    description:
      "Recorremos juntos el trabajo, resolvemos los detalles y te dejamos recomendaciones para cuidar tu fachada.",
  },
];

export type Faq = {
  question: string;
  answer: string;
};

export const FAQS: Faq[] = [
  {
    question: "¿Cuánto dura el trabajo?",
    answer:
      "Depende del tamaño de la fachada y del estado del muro. Después de la visita técnica te damos un estimado claro, considerando la preparación y la aplicación. Preferimos darte un tiempo realista antes que una promesa apurada.",
  },
  {
    question: "¿Cómo preparan el muro antes de pintar?",
    answer:
      "Revisamos la superficie, limpiamos y retiramos las partes sueltas. La preparación cambia según lo que necesite cada muro. Te explicamos lo que encontramos y lo que recomendamos antes de aplicar la pintura.",
  },
  {
    question: "¿Qué colores tienen disponibles?",
    answer:
      "Nuestro acabado insignia es el blanco cremoso, ese tono cálido y sedoso de las villas de Bali. También trabajamos combinaciones como blanco cal + ocre, arena + terracota y crema + olivo. Si tienes un color en mente, cuéntanos y lo revisamos juntos en la visita.",
  },
  {
    question: "¿En qué zonas trabajan?",
    answer:
      "Empezamos en Valencia y su área metropolitana, en el estado Carabobo. Si estás en otra zona, escríbenos por WhatsApp y confirmamos si podemos llegar hasta ti.",
  },
  {
    question: "¿Cuánto cuesta pintar una casa por m² y cómo se cotiza?",
    answer:
      "Medimos los metros cuadrados de la fachada y evaluamos su estado. Con eso preparamos una cotización por m², una de las primeras en Venezuela para pintura de fachadas. No publicamos precios fijos porque cada casa es distinta: primero medimos y luego te presentamos el presupuesto.",
  },
  {
    question: "¿Qué pasa con la lluvia y cuánto dura el acabado?",
    answer:
      "Nuestra mezcla es transpirable y está pensada para resistir la intemperie, pero no la presentamos como un recubrimiento sellador ni prometemos plazos fijos de duración. La fórmula se probó en una primera casa real y seguimos documentando su evolución con el paso del tiempo. Una buena preparación del muro y el cuidado adecuado hacen la diferencia.",
  },
];

export type GalleryItem = {
  id: string;
  title: string;
  caption: string;
  before: string;
  after: string;
  beforeAlt: string;
  afterAlt: string;
};

export const GALLERY: GalleryItem[] = [
  {
    id: "entrada",
    title: "Entrada principal",
    caption: "Grietas, humedad y un blanco cremoso parejo",
    before: "/images/antes-entrada.jpg",
    after: "/images/despues-entrada.jpg",
    beforeAlt:
      "Entrada de referencia con ladrillo desgastado y humedad antes de la pintura",
    afterAlt:
      "La misma entrada de referencia con el ladrillo y la puerta roja conservados sobre el blanco cremoso",
  },
  {
    id: "fachada",
    title: "Fachada y detalles",
    caption: "La textura artesanal se nota paño a paño",
    before: "/images/antes-fachada.jpg",
    after: "/images/despues-fachada.jpg",
    beforeAlt:
      "Fachada de referencia con grietas, humedad y desgaste antes de la pintura a la cal",
    afterAlt:
      "La misma fachada de referencia en blanco cremoso, con las buganvillas y las persianas verdes",
  },
  {
    id: "lateral",
    title: "Muro lateral",
    caption: "Grietas y manchas de humedad, resueltas con cal",
    before: "/images/antes-lateral.jpg",
    after: "/images/despues-lateral.jpg",
    beforeAlt:
      "Muro lateral de referencia con grietas y manchas de humedad antes de la pintura",
    afterAlt:
      "El mismo muro lateral de referencia con un acabado liso en blanco cremoso",
  },
];

export const SEARCH_KEYWORDS = [
  "pintura de fachadas en Valencia",
  "pintura exterior de casas",
  "pintura a la cal Venezuela",
  "renovar fachada de casa",
  "remodelación de exteriores",
  "reacondicionamiento de fachadas",
  "pintura para flipping de casas",
  "cuánto cuesta pintar una casa por m²",
];
