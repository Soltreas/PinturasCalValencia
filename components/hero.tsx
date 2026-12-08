import Image from "next/image";
import { ArrowDownIcon, ArrowRightIcon, CheckIcon, SparkleIcon } from "@/components/icons";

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
    <section id="inicio" className="relative overflow-hidden">
      <div aria-hidden className="hero-wash pointer-events-none absolute inset-0" />

      <div className="relative mx-auto w-full max-w-[1200px] px-5 pb-20 pt-16 sm:px-8 sm:pt-24 lg:pb-28 lg:pt-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="animation-rise inline-flex items-center rounded-full border border-line bg-cream px-3.5 py-1 text-[0.7rem] font-medium uppercase tracking-[0.18em] text-muted">
            Pintura a la cal · Valencia, Venezuela
          </p>

          <h1 className="animation-rise-1 mt-6 text-balance text-4xl font-semibold leading-[1.04] tracking-[-0.02em] text-ink sm:text-5xl lg:text-[4rem]">
            Pintura de fachadas en Valencia con{" "}
            <em className="text-clay">alma de villa</em>.
          </h1>

          <p className="animation-rise-2 mx-auto mt-6 max-w-2xl text-pretty text-lg font-normal leading-[1.38] text-muted">
            Renueva la fachada de tu casa con una pintura artesanal de cal,
            arena cernida y polvo de mármol. Un blanco cremoso, de textura
            sedosa, que deja respirar el muro y le devuelve su encanto natural.
          </p>

          <div className="animation-rise-3 mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:items-center">
            <a href="#cotizar" className="btn-primary group px-5 py-2.5">
              Cotizar ahora
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a href="#galeria" className="btn-ghost px-5 py-2.5">
              Ver antes y después
              <ArrowDownIcon className="h-4 w-4" />
            </a>
          </div>

          <ul className="animation-rise-3 mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-normal text-muted">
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

        <div className="animation-fade mx-auto mt-14 max-w-5xl">
          <div className="overflow-hidden rounded-xl border border-line bg-cream">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-cream">
              <Image
                src="/images/hero-villa.jpg"
                alt="Fachada de casa con pintura a la cal en blanco cremoso — imagen de muestra"
                fill
                priority
                sizes="(min-width: 1024px) 1024px, 94vw"
                className="object-cover"
              />
              <span className="absolute right-4 top-4 rounded-full border border-line bg-cream/90 px-3 py-1 text-xs font-normal text-muted backdrop-blur-sm">
                Imagen de muestra
              </span>
            </div>

            <div className="flex flex-col gap-2 border-t border-line bg-cream px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex items-center gap-2 text-sm font-normal text-muted">
                <SparkleIcon className="h-4 w-4 text-ink" />
                <span>Resultado en casa piloto</span>
              </div>
              <p className="text-sm font-normal text-ink">
                Blanco cremoso, textura sedosa — el acabado que buscamos para cada fachada.
              </p>
            </div>
          </div>
        </div>

        <dl className="mt-16 grid gap-8 border-t border-line pt-12 sm:grid-cols-3 lg:mt-20">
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
      </div>
    </section>
  );
}
