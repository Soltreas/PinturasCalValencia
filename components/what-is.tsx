import Image from "next/image";
import { SectionHeading } from "@/components/section-heading";
import { LeafIcon, QuoteIcon } from "@/components/icons";

const COMBOS = [
  {
    name: "Blanco cal + ocre",
    mood: "Colonial · cálido",
    colors: ["#f3ecdf", "#e8dcc6", "#c99a5b", "#7b5a3a"],
    use: "Muros blanco cal, zócalo ocre y carpintería en madera. La lectura colonial más luminosa.",
  },
  {
    name: "Arena + terracota",
    mood: "Mediterráneo · tierra",
    colors: ["#e7d6bb", "#d8bd97", "#b06a44", "#6f3b25"],
    use: "Fachada arena con detalles terracota y vegetación tropical. Aire mediterráneo sin recargar.",
  },
  {
    name: "Crema + olivo",
    mood: "Villa · sereno",
    colors: ["#f4eddd", "#e3d8bf", "#8a9570", "#49563f"],
    use: "Base crema con puertas y rejas olivo. La combinación estrella del estilo villa de Bali.",
  },
  {
    name: "Cal + arcilla + verde",
    mood: "Contraste · natural",
    colors: ["#f1eadf", "#c98a63", "#a84a22", "#5c6f5d"],
    use: "Blanco cal con acentos arcilla y jardín verde. Contraste suave para fachadas con sombra.",
  },
];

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
    <section id="que-es" className="relative overflow-hidden">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-16 sm:px-8 sm:py-24 lg:py-28">
        <SectionHeading
          align="center"
          eyebrow="Qué es la pintura a la cal"
          title={
            <>
              Una pintura mineral, hecha a mano, que se siente{" "}
              <em>parte de la casa</em>.
            </>
          }
          description="Se prepara con cal, arena cernida y polvo de mármol. Al secar deja un mate sedoso, con pequeñas variaciones que le dan vida al muro. Nada de acabados fríos."
        />

        <div className="reveal mt-12 grid items-stretch gap-5 lg:grid-cols-[1.08fr_0.92fr] lg:gap-6">
          <div className="window-frame relative min-h-[420px] lg:min-h-[560px]">
            <Image
              src="/images/inspiracion-muro-textura.jpg"
              alt="Muro encalado con textura artesanal y buganvilla — imagen de referencia"
              fill
              sizes="(min-width: 1024px) 58vw, 92vw"
              className="object-cover"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-deep/80 via-deep/10 to-transparent"
            />
            <span className="glass-card absolute left-4 top-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 kicker-sm sm:left-6 sm:top-6">
              <LeafIcon className="h-3.5 w-3.5 text-ocre" />
              Fórmula propia
            </span>

            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
              <div className="glass-card max-w-md rounded-2xl p-5">
                <QuoteIcon className="h-5 w-5 text-on-deep/60" />
                <p className="mt-3 text-pretty text-sm font-normal leading-[1.6] text-on-deep/90">
                  <span className="font-medium text-on-deep">
                    Lo probamos en una casa real:
                  </span>{" "}
                  206,1 m² pintados en una mano, con un rendimiento aproximado
                  de 1,7 m²/L.
                </p>
                <p className="mt-3 text-xs font-normal leading-[1.5] text-on-deep/55">
                  Estamos comenzando: preferimos contarte lo que sabemos y no lo
                  que nos gustaría prometer.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center gap-3">
            <ul className="space-y-3">
              {INGREDIENTS.map((item) => (
                <li
                  key={item.number}
                  className="group flex items-start gap-4 rounded-2xl border border-line bg-surface p-5 transition hover:border-clay/35 hover:shadow-[var(--shadow-card)] sm:gap-5 sm:p-6"
                >
                  <span className="font-display text-2xl font-medium leading-none tracking-[-0.03em] text-clay/70 transition group-hover:text-clay">
                    {item.number}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold leading-snug text-ink">
                      {item.name}
                    </h3>
                    <p className="mt-1.5 text-sm font-normal leading-[1.6] text-muted">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <p className="mt-3 max-w-2xl text-pretty text-base font-normal leading-[1.7] text-ink/80">
              Una propuesta de pintura a la cal en Venezuela pensada para la
              pintura exterior de casas y para quienes buscan ese aire de villa
              de Bali y de casa colonial que no se consigue con una pintura
              convencional.
            </p>
          </div>
        </div>

        <div
          id="paletas"
          className="reveal mt-16 border-t border-line pt-10 sm:mt-20 sm:pt-12"
        >
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="kicker text-clay">Combinaciones de color</p>
              <h3 className="mt-3 max-w-lg text-balance font-display text-[1.6rem] font-medium leading-[1.08] tracking-[-0.03em] text-ink sm:text-[1.95rem]">
                Cuatro paletas que la cal hace mejores.
              </h3>
            </div>
            <p className="max-w-sm text-pretty text-sm font-normal leading-[1.6] text-muted">
              Tonos que ya probamos en muro y que combinan bien con madera,
              piedra y vegetación. Si dudas, te ayudamos a elegir en la visita
              técnica.
            </p>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {COMBOS.map((combo) => (
              <article
                key={combo.name}
                className="group overflow-hidden rounded-[22px] border border-line bg-surface transition duration-300 hover:-translate-y-1 hover:border-clay/30 hover:shadow-[var(--shadow-card)]"
              >
                <div className="flex h-28 overflow-hidden">
                  {combo.colors.map((color) => (
                    <span
                      key={color}
                      aria-hidden
                      className="flex-1 transition-transform duration-500 ease-out group-hover:scale-y-[1.06]"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="p-5">
                  <p className="kicker-sm text-clay/80">{combo.mood}</p>
                  <h4 className="mt-2 font-display text-[1.15rem] font-medium leading-tight tracking-[-0.02em] text-ink">
                    {combo.name}
                  </h4>
                  <p className="mt-2 text-[13px] font-normal leading-[1.55] text-muted">
                    {combo.use}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
