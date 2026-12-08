import Image from "next/image";
import { SectionHeading } from "@/components/section-heading";
import { LeafIcon, QuoteIcon } from "@/components/icons";

const INGREDIENTS = [
  {
    number: "01",
    name: "Cal",
    description: "El alma de la mezcla. Aporta el acabado mineral y transpirable.",
  },
  {
    number: "02",
    name: "Arena cernida",
    description: "Da cuerpo y textura. Cernida para lograr un acabado parejo.",
  },
  {
    number: "03",
    name: "Polvo de mármol",
    description: "Suma luminosidad y esa suavidad particular al tacto.",
  },
];

export function WhatIs() {
  return (
    <section id="que-es" className="relative">
      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-2 lg:gap-16 lg:py-32">
        <div className="relative order-2 mx-auto w-full max-w-md lg:order-1 lg:max-w-none">
          <div className="overflow-hidden rounded-xl border border-line bg-cream">
            <div className="relative aspect-[4/5] w-full overflow-hidden">
              <Image
                src="/images/about-texture.jpg"
                alt="Textura de pintura a la cal con tonos cremosos y arenas — imagen de muestra"
                fill
                sizes="(min-width: 1024px) 44vw, 92vw"
                className="object-cover"
              />
              <span className="absolute left-4 top-4 rounded-full border border-line bg-cream/90 px-3 py-1 text-xs font-normal text-muted backdrop-blur-sm">
                Imagen de muestra
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-line bg-cream px-5 py-3.5">
              <span className="flex items-center gap-2 text-sm font-normal text-muted">
                <LeafIcon className="h-4 w-4 text-ink" />
                Fórmula propia
              </span>
              <span className="text-sm font-normal text-ink">
                Cal + arena + mármol
              </span>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <SectionHeading
            eyebrow="Origen natural"
            title="Una pintura mineral, hecha a mano, que se siente parte de la casa."
            description="Es una pintura que se prepara con cal, arena cernida y polvo de mármol. Nada de acabados fríos: al secar deja un mate sedoso, con pequeñas variaciones que le dan vida al muro."
          />

          <p className="mt-4 max-w-2xl text-pretty text-base font-normal leading-[1.5] text-[rgba(28,28,28,0.82)]">
            La mezcla se aplica con paciencia, como se hacía antes. Una
            propuesta de pintura a la cal en Venezuela pensada para la pintura
            exterior de casas y para quienes buscan ese aire de villa de Bali y
            de casa colonial que no se consigue con una pintura convencional. Un
            blanco cremoso, texturas suaves y un exterior que invita a quedarse.
          </p>

          <ul className="mt-8 space-y-3">
            {INGREDIENTS.map((item) => (
              <li
                key={item.number}
                className="card-lovable flex gap-4 p-4 transition hover:border-[rgba(28,28,28,0.4)]"
              >
                <span className="pt-0.5 text-sm font-normal text-muted">
                  {item.number}
                </span>
                <div>
                  <h3 className="text-[1.25rem] font-normal leading-[1.25] text-ink">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-sm font-normal leading-[1.5] text-muted">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex gap-4 rounded-xl border border-line bg-[rgba(28,28,28,0.03)] p-5">
            <QuoteIcon className="mt-0.5 h-5 w-5 shrink-0 text-muted" />
            <p className="text-pretty text-sm font-normal leading-[1.5] text-[rgba(28,28,28,0.82)]">
              <span className="font-semibold text-ink">
                Lo probamos en una casa real:
              </span>{" "}
              206,1 m² pintados en una mano, con un rendimiento aproximado de
              1,7 m²/L. Estamos comenzando, así que preferimos contarte lo que
              sabemos y no lo que nos gustaría prometer.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
