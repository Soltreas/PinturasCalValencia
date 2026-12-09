import Image from "next/image";
import { ArrowDownIcon, ArrowRightIcon, CheckIcon } from "@/components/icons";

const STATS = [
  {
    value: "206,1 m²",
    label: "pintados en una mano en nuestra primera casa piloto",
  },
  {
    value: "≈ 1,7 m²/L",
    label: "rendimiento aproximado medido en esa misma casa",
  },
  {
    value: "3",
    label: "ingredientes naturales: cal, arena cernida y mármol",
  },
];

export function Hero() {
  return (
    <section id="inicio" className="relative isolate overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-10">
        <Image
          src="/images/inspiracion-arcos-patio.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-cream/70 lg:bg-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-cream via-cream/80 to-cream/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-cream via-transparent to-transparent" />
      </div>

      <div className="relative mx-auto w-full max-w-[1200px] px-5 pb-16 pt-16 sm:px-8 sm:pb-20 sm:pt-24 lg:pb-24 lg:pt-28">
        <div className="max-w-2xl">
          <p className="animation-rise inline-flex items-center rounded-full border border-line bg-surface/90 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-muted backdrop-blur-sm">
            Pintura a la cal · Valencia, Venezuela
          </p>

          <h1 className="animation-rise-1 mt-6 text-balance text-4xl font-semibold leading-[1.04] tracking-[-0.02em] text-ink sm:text-5xl lg:text-[4rem]">
            Pintura de fachadas en Valencia con{" "}
            <em className="text-clay">alma de villa</em>.
          </h1>

          <p className="animation-rise-2 mt-6 max-w-xl text-pretty text-lg font-normal leading-[1.38] text-muted">
            Renueva la fachada de tu casa con una pintura artesanal de cal,
            arena cernida y polvo de mármol. Un blanco cremoso, de textura
            sedosa, que deja respirar el muro y le devuelve su encanto natural.
          </p>

          <div className="animation-rise-3 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a href="#cotizar" className="btn-primary group px-5 py-2.5">
              Cotizar ahora
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a href="#galeria" className="btn-ghost px-5 py-2.5">
              Ver antes y después
              <ArrowDownIcon className="h-4 w-4" />
            </a>
          </div>

          <ul className="animation-rise-3 mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-normal text-muted">
            <li className="flex items-center gap-2">
              <CheckIcon className="h-4 w-4 text-ink" />
              Cotización por m²
            </li>
            <li className="flex items-center gap-2">
              <CheckIcon className="h-4 w-4 text-ink" />
              Visita técnica en Valencia
            </li>
            <li className="flex items-center gap-2">
              <CheckIcon className="h-4 w-4 text-ink" />
              Acabado artesanal
            </li>
          </ul>
        </div>

        <dl className="animation-fade mt-14 grid gap-6 rounded-xl border border-line bg-surface/85 p-6 shadow-[0_1px_2px_rgba(28,28,28,0.04)] backdrop-blur-sm sm:grid-cols-3 sm:p-8">
          {STATS.map((stat) => (
            <div key={stat.value}>
              <dt className="font-display text-4xl font-semibold leading-none tracking-[-0.02em] text-ink sm:text-[3rem]">
                {stat.value}
              </dt>
              <dd className="mt-3 text-base font-normal leading-[1.5] text-muted">
                {stat.label}
              </dd>
            </div>
          ))}
        </dl>

        <span className="absolute right-4 top-4 hidden rounded-full border border-line bg-surface/90 px-3 py-1 text-xs font-normal text-muted backdrop-blur-sm sm:inline-flex lg:right-8 lg:top-8">
          Imagen de referencia · villa mediterránea
        </span>
      </div>
    </section>
  );
}
