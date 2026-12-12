"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowRightIcon, PauseIcon, PlayIcon } from "@/components/icons";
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

const COLUMNS: Array<{
  indices: number[];
  duration: string;
  direction: "up" | "down";
}> = [
  { indices: [1, 6, 9, 12, 14, 2], duration: "68s", direction: "down" },
  { indices: [0, 5, 8, 11, 15], duration: "76s", direction: "up" },
  { indices: [3, 4, 7, 10, 13], duration: "71s", direction: "down" },
];

const PALETTE = [
  { name: "Cal", hex: "#f1eadf" },
  { name: "Arena", hex: "#e6d7bf" },
  { name: "Ocre", hex: "#b8894d" },
  { name: "Arcilla", hex: "#a84a22" },
  { name: "Olivo", hex: "#49563f" },
];

export function Inspiration() {
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [scrolling, setScrolling] = useState(false);
  const [hovered, setHovered] = useState(false);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const scrollTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const motionPaused = paused || !inView || scrolling || hovered;

  useEffect(() => {
    const node = marqueeRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "160px 0px", threshold: 0.01 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolling(true);
      if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
      scrollTimeout.current = setTimeout(() => setScrolling(false), 180);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
    };
  }, []);

  return (
    <section
      id="inspiracion"
      className="relative overflow-hidden border-y border-white/10 bg-deep text-on-deep"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_8%_0%,rgba(184,137,77,0.12),transparent_70%),radial-gradient(50%_60%_at_100%_80%,rgba(73,86,63,0.28),transparent_70%)]"
      />

      <div className="relative mx-auto grid w-full max-w-[1200px] gap-10 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 lg:py-28">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <SectionHeading
            tone="dark"
            eyebrow="Muro de inspiración"
            title={
              <>
                El blanco <em>cremoso</em> también vive en estas fachadas.
              </>
            }
            description="Un muro de referencias para imaginar cómo se ve la cal en una casa real: tonos cálidos, textura y vegetación. El movimiento se pausa al desplazar la página o al pasar el cursor; también puedes detenerlo con el botón de pausa."
          />

          <div className="mt-8">
            <a href="#galeria" className="btn-cream group">
              Ver antes y después
              <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1" />
            </a>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/10 pt-6">
            <div>
              <p className="kicker-sm text-on-deep/45">
                Paleta de la cal
              </p>
              <ul className="mt-3 flex flex-wrap items-center gap-2">
                {PALETTE.map((tone) => (
                  <li key={tone.name} className="flex items-center gap-1.5">
                    <span
                      aria-hidden
                      className="h-3.5 w-3.5 rounded-full border border-white/20"
                      style={{ backgroundColor: tone.hex }}
                    />
                    <span className="kicker-sm text-on-deep/60">
                      {tone.name}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="kicker-sm text-on-deep/45">
                Textura
              </p>
              <p className="mt-2 text-sm font-normal leading-[1.5] text-on-deep/70">
                Cal, arena cernida y polvo de mármol.
              </p>
            </div>
          </div>

          <p className="mt-6 max-w-md text-xs font-normal leading-[1.6] text-on-deep/45">
            Fotografías de referencia (Pexels). Las usamos para mostrar el tono
            y el ambiente que buscamos, no como trabajos realizados por Pinturas
            Bar. Pronto sumaremos fotos de nuestras propias fachadas.
          </p>
        </div>

        <div className="relative -mr-5 sm:-mr-8 lg:mr-0">
          <div className="mb-4 flex items-center justify-between gap-4 pr-5 sm:pr-8 lg:pr-0">
            <span className="kicker-sm inline-flex items-center gap-2 text-on-deep/45">
              <span aria-hidden className="h-px w-8 bg-ocre/70" />
              Ambiente mediterráneo
            </span>
            <div className="flex items-center gap-2.5">
              <span className="kicker-sm hidden text-on-deep/45 sm:inline">
                {REFERENCES.length} referencias
              </span>
              <button
                type="button"
                onClick={() => setPaused((value) => !value)}
                aria-pressed={paused}
                aria-label={paused ? "Reanudar movimiento" : "Pausar movimiento"}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-medium text-on-deep/80 transition hover:border-white/25 hover:bg-white/[0.12] hover:text-on-deep active:scale-[0.98] sm:px-3 sm:text-xs"
              >
                {paused ? (
                  <PlayIcon className="h-3.5 w-3.5" />
                ) : (
                  <PauseIcon className="h-3.5 w-3.5" />
                )}
                <span>{paused ? "Reanudar" : "Pausar"}</span>
              </button>
            </div>
          </div>

          <div
            ref={marqueeRef}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="marquee-mask group relative h-[520px] overflow-hidden motion-reduce:h-auto sm:h-[620px] lg:h-[740px]"
          >
            <div className="grid h-full grid-cols-2 gap-3 motion-reduce:h-auto sm:gap-4 lg:grid-cols-3">
              {COLUMNS.map((column, columnIndex) => {
                const items = column.indices.map((index) => REFERENCES[index]);
                const loop = [...items, ...items];

                return (
                  <div
                    key={columnIndex}
                    className={`relative h-full overflow-hidden motion-reduce:h-auto motion-reduce:overflow-visible ${
                      columnIndex === 2 ? "hidden lg:block" : ""
                    }`}
                  >
                    <div
                      className={`marquee-col flex flex-col ${
                        column.direction === "up" ? "marquee-up" : ""
                      }`}
                      style={{
                        animationDuration: column.duration,
                        animationPlayState: motionPaused ? "paused" : "running",
                      }}
                    >
                      {loop.map((reference, index) => {
                        const duplicate = index >= items.length;

                        return (
                          <figure
                            key={`${reference.src}-${index}`}
                            aria-hidden={duplicate}
                            className={`relative mb-3 overflow-hidden rounded-lg border border-white/10 bg-white/[0.03] motion-reduce:hidden sm:mb-4 ${
                              reference.ratio
                            } ${duplicate ? "" : "motion-reduce:block"}`}
                          >
                            <Image
                              src={reference.src}
                              alt={reference.alt}
                              fill
                              sizes="(min-width: 1024px) 30vw, 46vw"
                              className="object-cover transition duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />
                            <figcaption className="absolute inset-x-0 bottom-0 p-3.5 text-on-deep sm:p-4">
                              <span className="block text-xs font-medium sm:text-sm">
                                {reference.caption}
                              </span>
                              <span className="mt-0.5 hidden text-[11px] text-on-deep/75 sm:block">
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

          <div className="mt-4 flex items-center justify-between gap-4 text-[11px] font-normal text-on-deep/40">
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden
                className={`h-1.5 w-1.5 rounded-full ${motionPaused ? "bg-ocre" : "bg-clay"}`}
              />
              {paused
                ? "Movimiento en pausa"
                : scrolling
                  ? "En pausa mientras desplazas"
                  : hovered
                    ? "En pausa al pasar el cursor"
                    : !inView
                      ? "Fuera de pantalla"
                      : "Movimiento lento y continuo"}
            </span>
            <span className="hidden sm:inline">
              Se pausa al desplazar o al pasar el cursor
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
