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
    <section id="que-es" className="relative border-y border-line/70 bg-cream-deep/50">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-2 lg:gap-20 lg:py-28">
        <div className="relative order-2 mx-auto w-full max-w-md lg:order-1 lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-sand shadow-soft">
            <Image
              src="/images/about-texture.jpg"
              alt="Textura de pintura a la cal con tonos cremosos y arenas — imagen de muestra"
              fill
              sizes="(min-width: 1024px) 44vw, 92vw"
              className="object-cover"
            />
            <span className="absolute left-5 top-5 rounded-full bg-cream/85 px-3 py-1.5 text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-ink-soft backdrop-blur">
              Imagen de muestra
            </span>
          </div>
          <div className="absolute -bottom-6 -right-2 hidden rounded-2xl border border-line bg-cream px-5 py-4 shadow-lift sm:block lg:-right-6">
            <p className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-clay">
              <LeafIcon className="h-4 w-4" />
              Fórmula propia
            </p>
            <p className="mt-1.5 font-display text-lg text-ink">
              Cal + arena + mármol
            </p>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <SectionHeading
            eyebrow="Origen natural"
            title={
              <>
                Una pintura mineral,
                <span className="italic text-clay"> hecha a mano</span>, que se
                siente parte de la casa.
              </>
            }
            description={
              <>
                Es una pintura que se prepara con cal, arena cernida y polvo de
                mármol. Nada de acabados fríos: al secar deja un mate sedoso, con
                pequeñas variaciones que le dan vida al muro.
              </>
            }
          />

          <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-ink-soft">
            La mezcla se aplica con paciencia, como se hacía antes. Una
            propuesta de pintura a la cal en Venezuela pensada para la pintura
            exterior de casas y para quienes buscan ese aire de villa de Bali y
            de casa colonial que no se consigue con una pintura convencional. Un
            blanco cremoso, texturas suaves y un exterior que invita a quedarse.
          </p>

          <ul className="mt-9 space-y-3">
            {INGREDIENTS.map((item) => (
              <li
                key={item.number}
                className="flex gap-4 rounded-2xl border border-line/80 bg-cream/70 p-4 transition hover:border-clay/40"
              >
                <span className="pt-0.5 font-display text-lg text-clay">
                  {item.number}
                </span>
                <div>
                  <p className="text-sm font-semibold tracking-wide text-ink">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex gap-4 rounded-2xl border border-clay/25 bg-clay/[0.06] p-5">
            <QuoteIcon className="mt-0.5 h-6 w-6 shrink-0 text-clay/70" />
            <p className="text-pretty text-sm leading-relaxed text-ink-soft">
              <strong className="font-semibold text-ink">
                Lo probamos en una casa real:
              </strong>{" "}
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
