import Image from "next/image";
import { ArrowDownIcon, ArrowRightIcon, CheckIcon, SparkleIcon } from "@/components/icons";

const STATS = [
  {
    value: "206,1 m²",
    label: "pintados en una mano",
    detail: "en nuestra primera casa piloto",
  },
  {
    value: "≈ 1,7 m²/L",
    label: "rendimiento aproximado",
    detail: "medido en esa misma casa",
  },
  {
    value: "3",
    label: "ingredientes naturales",
    detail: "cal, arena cernida y mármol",
  },
];

export function Hero() {
  return (
    <section id="inicio" className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(201,154,91,0.22),transparent_65%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-48 top-60 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(182,117,63,0.12),transparent_68%)]"
      />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16 lg:pb-24 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
          <div className="max-w-xl">
            <p className="animation-rise flex items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.3em] text-clay">
              <span className="h-px w-10 bg-clay/50" aria-hidden />
              Pintura a la cal · Valencia, Venezuela
            </p>

            <h1 className="animation-rise-1 mt-6 text-balance text-[2.75rem] leading-[0.99] text-ink sm:text-[3.6rem] lg:text-[4.15rem]">
              Pintura de fachadas en Valencia
              <span className="mt-1 block italic text-clay">con alma de villa.</span>
            </h1>

            <p className="animation-rise-2 mt-6 max-w-lg text-pretty text-base leading-relaxed text-ink-soft sm:text-lg">
              Renueva la fachada de tu casa con una pintura artesanal de cal,
              arena cernida y polvo de mármol. Un blanco cremoso, de textura
              sedosa, que deja respirar el muro y le devuelve su encanto natural.
            </p>

            <div className="animation-rise-3 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#cotizar"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-clay px-7 py-4 text-sm font-semibold tracking-wide text-cream shadow-soft transition hover:bg-clay-dark"
              >
                Cotizar ahora
                <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              <a
                href="#galeria"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-cream/60 px-7 py-4 text-sm font-semibold tracking-wide text-ink transition hover:border-clay hover:text-clay"
              >
                Ver antes y después
                <ArrowDownIcon className="h-4 w-4" />
              </a>
            </div>

            <ul className="animation-rise-3 mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.8rem] font-medium text-ink-soft">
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

          <div className="animation-fade relative mx-auto w-full max-w-[26rem] lg:max-w-none">
            <div
              aria-hidden
              className="absolute -inset-3 rounded-t-[999px] rounded-b-[2.2rem] border border-clay/25"
            />
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2rem] bg-sand shadow-soft">
              <Image
                src="/images/hero-villa.jpg"
                alt="Fachada de casa con pintura a la cal en blanco cremoso — imagen de muestra"
                fill
                priority
                sizes="(min-width: 1024px) 46vw, 92vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent" />

              <span className="absolute bottom-32 right-4 rounded-full bg-cream/85 px-3 py-1.5 text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-ink-soft backdrop-blur sm:bottom-36 sm:right-5">
                Imagen de muestra
              </span>

              <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-cream/40 bg-cream/90 p-4 backdrop-blur sm:inset-x-5 sm:bottom-5 sm:p-5">
                <p className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-clay">
                  <SparkleIcon className="h-4 w-4" />
                  Resultado en casa piloto
                </p>
                <p className="mt-2 font-display text-xl leading-tight text-ink sm:text-2xl">
                  Blanco cremoso, textura sedosa.
                </p>
                <p className="mt-1 text-[0.78rem] leading-relaxed text-ink-soft">
                  El acabado que buscamos para cada fachada.
                </p>
              </div>
            </div>
          </div>
        </div>

        <dl className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3 lg:mt-20">
          {STATS.map((stat) => (
            <div key={stat.value} className="bg-cream px-6 py-6 sm:px-7">
              <dt className="font-display text-3xl leading-none text-ink sm:text-[2.1rem]">
                {stat.value}
              </dt>
              <dd className="mt-2 text-sm font-semibold text-ink">{stat.label}</dd>
              <dd className="mt-0.5 text-xs text-ink-soft">{stat.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
