import Image from "next/image";
import { SectionHeading } from "@/components/section-heading";

const REFERENCES = [
  {
    src: "/images/inspiracion-villa-mediterranea.jpg",
    width: 1400,
    height: 1750,
    alt: "Referencia de villa mediterránea con muros blancos y vegetación",
    caption: "Villa mediterránea",
    detail: "Blanco cremoso y vegetación",
  },
  {
    src: "/images/inspiracion-fachada-cremosa.jpg",
    width: 1400,
    height: 2100,
    alt: "Referencia de fachada cremosa con techo de teja y palmeras",
    caption: "Fachada cremosa",
    detail: "Un tono cálido que recibe la tarde",
  },
  {
    src: "/images/inspiracion-muro-buganvilla.jpg",
    width: 1400,
    height: 932,
    alt: "Referencia de muro encalado blanco con buganvilla roja",
    caption: "Muro con buganvilla",
    detail: "Textura encalada y contraste natural",
  },
  {
    src: "/images/inspiracion-arcos-patio.jpg",
    width: 1400,
    height: 931,
    alt: "Referencia de casa cremosa con arcos y patio arbolado",
    caption: "Arcos y patio",
    detail: "Detalles que enmarcan el exterior",
  },
];

export function Inspiration() {
  return (
    <section id="inspiracion" className="relative">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-8 sm:py-28 lg:py-32">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Paleta y ambiente"
            title="El blanco cremoso también vive en estas fachadas."
            description="Referencias de estilo para que imagines cómo se ve la cal en una casa real: tonos cálidos, textura y vegetación."
          />
          <span className="inline-flex w-fit items-center rounded-full border border-line bg-cream px-3.5 py-1.5 text-xs font-normal text-muted">
            Fotos de referencia · no son proyectos propios
          </span>
        </div>

        <div className="mt-12 columns-1 gap-5 sm:columns-2 [&>*]:mb-5">
          {REFERENCES.map((reference) => (
            <figure
              key={reference.src}
              className="break-inside-avoid overflow-hidden rounded-xl border border-line bg-cream transition hover:border-[rgba(28,28,28,0.4)]"
            >
              <Image
                src={reference.src}
                alt={reference.alt}
                width={reference.width}
                height={reference.height}
                sizes="(min-width: 640px) 46vw, 92vw"
                className="h-auto w-full object-cover"
              />
              <figcaption className="flex flex-wrap items-baseline justify-between gap-2 border-t border-line px-5 py-4">
                <span className="text-[1.05rem] font-normal text-ink">
                  {reference.caption}
                </span>
                <span className="text-xs font-normal text-muted">
                  {reference.detail}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        <p className="mt-6 max-w-2xl text-sm font-normal leading-[1.5] text-muted">
          Fotografías de referencia (Pexels). Las usamos para mostrar el tono y
          el ambiente que buscamos, no como trabajos realizados por Pinturas Bar.
          Pronto sumaremos fotos de nuestras propias fachadas.
        </p>
      </div>
    </section>
  );
}
