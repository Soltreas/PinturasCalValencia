import Image from "next/image";
import { ArrowDownIcon, ArrowRightIcon, CheckIcon } from "@/components/icons";

const PALETTE = [
  { name: "Cal", hex: "#f1eadf" },
  { name: "Arena", hex: "#e6d7bf" },
  { name: "Ocre", hex: "#b8894d" },
  { name: "Arcilla", hex: "#a84a22" },
  { name: "Olivo", hex: "#49563f" },
];

const STATS = [
  {
    tag: "Casa piloto",
    value: "206,1 m²",
    label: "pintados en una mano en nuestra primera casa piloto",
  },
  {
    tag: "Rendimiento",
    value: "≈ 1,7 m²/L",
    label: "rendimiento aproximado medido en esa misma casa",
  },
  {
    tag: "Fórmula",
    value: "3",
    label: "ingredientes naturales: cal, arena cernida y mármol",
  },
];

const MATERIALS = [
  "Cal",
  "Arena cernida",
  "Polvo de mármol",
  "Blanco cremoso",
  "Textura sedosa",
  "Estilo villa",
  "Muros que respiran",
  "Hecho a mano",
];

export function Hero() {
  return (
    <section
      id="inicio"
      className="relative isolate overflow-hidden border-b border-line bg-cream"
    >
      <div
        aria-hidden
        className="hero-wash pointer-events-none absolute inset-0 -z-10"
      />

      <div className="mx-auto w-full max-w-[1200px] px-5 pt-12 sm:px-8 sm:pt-16 lg:pt-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <p className="kicker-sm animation-rise inline-flex items-center gap-2 rounded-full border border-ink/10 bg-surface/70 px-3.5 py-1.5 text-ink/70 backdrop-blur-sm">
            <span aria-hidden className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-clay/60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-clay" />
            </span>
            Pintura a la cal · Valencia, Venezuela
          </p>

          <h1 className="mt-7 text-balance font-display text-[2.65rem] font-medium leading-[1.02] tracking-[-0.035em] text-ink sm:text-[3.7rem] lg:text-[4.4rem]">
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="hero-line">Pintura de fachadas</span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="hero-line" style={{ animationDelay: "120ms" }}>
                en Valencia con <em>alma de villa</em>.
              </span>
            </span>
          </h1>

          <p className="animation-rise-2 mt-6 max-w-xl text-pretty text-base font-normal leading-[1.7] text-muted sm:text-[1.075rem]">
            Cal, arena cernida y polvo de mármol aplicados a mano. Un blanco
            cremoso de textura sedosa que deja respirar el muro y devuelve a tu
            casa su encanto natural.
          </p>

          <div className="animation-rise-3 mt-8 flex flex-col items-center gap-3 sm:flex-row">
            <a href="#cotizar" className="btn-primary group px-6 py-3">
              Cotizar ahora
              <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1" />
            </a>
            <a href="#galeria" className="btn-ghost group px-6 py-3">
              Ver antes y después
              <ArrowDownIcon className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-y-0.5" />
            </a>
          </div>

          <ul className="animation-rise-3 mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-normal text-muted">
            <li className="flex items-center gap-2">
              <CheckIcon className="h-4 w-4 text-olive" />
              Cotización por m²
            </li>
            <li className="flex items-center gap-2">
              <CheckIcon className="h-4 w-4 text-olive" />
              Visita técnica en Valencia
            </li>
            <li className="flex items-center gap-2">
              <CheckIcon className="h-4 w-4 text-olive" />
              Acabado artesanal
            </li>
          </ul>
        </div>

        <div className="hero-window window-frame relative mt-12 aspect-[4/5] w-full sm:mt-16 sm:aspect-[16/9] lg:aspect-[16/8]">
          <Image
            src="/images/inspiracion-villa-mediterranea.jpg"
            alt="Villa mediterránea de referencia con muros blancos y vegetación"
            fill
            priority
            sizes="(min-width: 1240px) 1136px, 92vw"
            className="object-cover"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-deep/75 via-deep/10 to-transparent"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-r from-deep/30 via-transparent to-transparent"
          />

          <span className="glass-card absolute left-4 top-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 kicker-sm sm:left-6 sm:top-6">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-ocre" />
            Casa piloto · 206,1 m²
          </span>

          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-4 sm:p-6">
            <div className="glass-card hidden items-center gap-3 rounded-2xl p-2.5 pr-4 sm:flex">
              <div className="flex gap-1.5">
                <span className="relative h-14 w-16 overflow-hidden rounded-xl">
                  <Image
                    src="/images/antes-fachada.jpg"
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </span>
                <span className="relative h-14 w-16 overflow-hidden rounded-xl">
                  <Image
                    src="/images/despues-fachada.jpg"
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </span>
              </div>
              <div className="text-left">
                <p className="kicker-sm text-on-deep/60">
                  Antes / Después
                </p>
                <p className="mt-0.5 text-sm font-medium text-on-deep">
                  Misma foto, dos escenarios
                </p>
              </div>
            </div>

            <div className="glass-card rounded-2xl px-4 py-3 text-left sm:px-5">
              <p className="kicker-sm text-on-deep/60">
                Acabado
              </p>
              <p className="mt-0.5 text-sm font-medium text-on-deep">
                Blanco cremoso sedoso
              </p>
            </div>
          </div>
        </div>

        <dl className="grid gap-6 border-b border-line py-8 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-line/70 sm:py-10">
          {STATS.map((stat) => (
            <div key={stat.value} className="sm:px-6 sm:first:pl-0 sm:last:pr-0">
              <dt className="kicker-sm text-clay/80">{stat.tag}</dt>
              <dt className="mt-2 font-display text-[2rem] font-medium leading-none tracking-[-0.025em] text-ink sm:text-[2.35rem]">
                {stat.value}
              </dt>
              <dd className="mt-2.5 max-w-xs text-sm font-normal leading-[1.6] text-muted">
                {stat.label}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 py-5">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <span className="kicker-sm text-muted">Paleta de la cal</span>
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-3">
              {PALETTE.map((tone) => (
                <li key={tone.name} className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className="h-4 w-4 rounded-full border border-ink/10 shadow-inset"
                    style={{ backgroundColor: tone.hex }}
                  />
                  <span className="kicker-sm text-muted">
                    {tone.name}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <a
            href="#paletas"
            className="kicker-sm group inline-flex items-center gap-1.5 text-clay transition hover:text-clay-dark"
          >
            Ver combinaciones
            <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-1" />
          </a>
        </div>
      </div>

      <div className="group marquee-x-mask border-t border-line py-4">
        <div className="marquee-x">
          {[...MATERIALS, ...MATERIALS].map((item, index) => (
            <span
              key={`${item}-${index}`}
              aria-hidden={index >= MATERIALS.length}
              className="flex shrink-0 items-center gap-6 px-6 kicker text-muted"
            >
              <span aria-hidden className="h-1 w-1 rounded-full bg-clay" />
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
