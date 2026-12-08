import Image from "next/image";
import { SectionHeading } from "@/components/section-heading";

type Reference = {
  src: string;
  alt: string;
  caption: string;
  detail: string;
  ratio: string;
};

const REFERENCES: Reference[] = [
  {
    src: "/images/inspiracion-villa-mediterranea.jpg",
    alt: "Referencia de villa mediterránea con muros blancos y vegetación",
    caption: "Villa mediterránea",
    detail: "Blanco cremoso y vegetación",
    ratio: "aspect-[4/5]",
  },
  {
    src: "/images/inspiracion-fachada-cremosa.jpg",
    alt: "Referencia de fachada cremosa con techo de teja y palmeras",
    caption: "Fachada cremosa",
    detail: "Un tono cálido que recibe la tarde",
    ratio: "aspect-[2/3]",
  },
  {
    src: "/images/inspiracion-muro-buganvilla.jpg",
    alt: "Referencia de muro encalado blanco con buganvilla roja",
    caption: "Muro con buganvilla",
    detail: "Textura encalada y contraste natural",
    ratio: "aspect-[4/3]",
  },
  {
    src: "/images/inspiracion-arcos-patio.jpg",
    alt: "Referencia de casa cremosa con arcos y patio arbolado",
    caption: "Arcos y patio",
    detail: "Detalles que enmarcan el exterior",
    ratio: "aspect-[3/2]",
  },
  {
    src: "/images/inspiracion-arcos-encalados.jpg",
    alt: "Referencia de arcos encalados con vegetación",
    caption: "Arcos encalados",
    detail: "Sombra y cal en el mismo gesto",
    ratio: "aspect-[4/5]",
  },
  {
    src: "/images/inspiracion-tejado-crema.jpg",
    alt: "Referencia de casa cremosa con teja y palmeras",
    caption: "Tejado y cal",
    detail: "Teja, palmera y muro claro",
    ratio: "aspect-[2/3]",
  },
  {
    src: "/images/inspiracion-villa-crema.jpg",
    alt: "Referencia de villa cremosa de volúmenes simples",
    caption: "Villa crema",
    detail: "Volúmenes simples, luz cálida",
    ratio: "aspect-square",
  },
  {
    src: "/images/inspiracion-porton-buganvilla.jpg",
    alt: "Referencia de portón blanco rodeado de buganvilla",
    caption: "Portón con buganvilla",
    detail: "Entrada entre flores y cal",
    ratio: "aspect-[3/4]",
  },
  {
    src: "/images/inspiracion-patios-arcos.jpg",
    alt: "Referencia de patio con arcos y vegetación",
    caption: "Patio de arcos",
    detail: "Un pasillo que respira",
    ratio: "aspect-[4/3]",
  },
  {
    src: "/images/inspiracion-escalera-patio.jpg",
    alt: "Referencia de escalera exterior hacia un patio",
    caption: "Escalera al patio",
    detail: "Rincones que invitan a quedarse",
    ratio: "aspect-[2/3]",
  },
  {
    src: "/images/inspiracion-casa-encalada.jpg",
    alt: "Referencia de casa encalada con detalles de madera",
    caption: "Casa encalada",
    detail: "Blanco roto y madera",
    ratio: "aspect-[3/4]",
  },
  {
    src: "/images/inspiracion-ventanas-verdes.jpg",
    alt: "Referencia de casa blanca con ventanas verdes",
    caption: "Ventanas verdes",
    detail: "Contraste sobrio con la cal",
    ratio: "aspect-square",
  },
  {
    src: "/images/inspiracion-muro-textura.jpg",
    alt: "Referencia de muro encalado con textura y buganvilla",
    caption: "Muro de textura",
    detail: "El grano de la cal a la vista",
    ratio: "aspect-[4/3]",
  },
  {
    src: "/images/inspiracion-fachada-malaga.jpg",
    alt: "Referencia de fachada blanca con buganvilla",
    caption: "Fachada malagueña",
    detail: "Buganvilla sobre blanco cálido",
    ratio: "aspect-[4/5]",
  },
  {
    src: "/images/inspiracion-villas-palmeras.jpg",
    alt: "Referencia de villas blancas con palmeras y mar",
    caption: "Villas y palmeras",
    detail: "Un litoral de tonos suaves",
    ratio: "aspect-[3/2]",
  },
  {
    src: "/images/inspiracion-casa-palmera.jpg",
    alt: "Referencia de casa cremosa con palmera y jardín",
    caption: "Casa con palmera",
    detail: "Jardín y fachada en calma",
    ratio: "aspect-[2/3]",
  },
];

const COLUMNS = [
  { indices: [1, 6, 9, 12, 14, 2], duration: "68s" },
  { indices: [0, 5, 8, 11, 15], duration: "76s" },
  { indices: [3, 4, 7, 10, 13], duration: "71s" },
];

export function Inspiration() {
  return (
    <section id="inspiracion" className="relative overflow-hidden">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-16 sm:px-8 sm:py-24 lg:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Paleta y ambiente"
            title="El blanco cremoso también vive en estas fachadas."
            description="Un muro de referencias para que imagines cómo se ve la cal en una casa real: tonos cálidos, textura y vegetación."
          />
          <span className="inline-flex w-fit items-center rounded-full border border-line bg-cream px-3 py-1 text-xs font-normal text-muted">
            Fotos de referencia · no son proyectos propios
          </span>
        </div>

        <div className="marquee-mask relative mt-12 h-[560px] overflow-hidden motion-reduce:h-auto sm:h-[640px] lg:h-[720px]">
          <div className="grid h-full grid-cols-2 gap-4 motion-reduce:h-auto sm:gap-5 lg:grid-cols-3">
            {COLUMNS.map((column, columnIndex) => {
              const items = column.indices.map((index) => REFERENCES[index]);
              const loop = [...items, ...items];

              return (
                <div
                  key={columnIndex}
                  className={`group relative h-full overflow-hidden motion-reduce:h-auto motion-reduce:overflow-visible ${
                    columnIndex === 2 ? "hidden lg:block" : ""
                  }`}
                >
                  <div
                    className="marquee-col flex flex-col"
                    style={{ animationDuration: column.duration }}
                  >
                    {loop.map((reference, index) => {
                      const duplicate = index >= items.length;
                      return (
                        <figure
                          key={`${reference.src}-${index}`}
                          aria-hidden={duplicate}
                          className={`relative mb-4 overflow-hidden rounded-xl border border-line bg-cream motion-reduce:hidden sm:mb-5 ${reference.ratio} ${
                            duplicate ? "" : "motion-reduce:block"
                          }`}
                        >
                          <Image
                            src={reference.src}
                            alt={reference.alt}
                            fill
                            sizes="(min-width: 1024px) 30vw, 46vw"
                            className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
                          <figcaption className="absolute inset-x-0 bottom-0 p-4 text-offwhite">
                            <span className="block text-xs font-medium sm:text-sm">
                              {reference.caption}
                            </span>
                            <span className="mt-0.5 hidden text-[11px] text-offwhite/80 sm:block">
                              {reference.detail}
                            </span>
                          </figcaption>
                        </figure>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="mt-8 max-w-2xl text-sm font-normal leading-[1.5] text-muted">
          Fotografías de referencia (Pexels). Las usamos para mostrar el tono y
          el ambiente que buscamos, no como trabajos realizados por Pinturas Bar.
          Pasa el cursor para detener el movimiento. Pronto sumaremos fotos de
          nuestras propias fachadas.
        </p>
      </div>
    </section>
  );
}
