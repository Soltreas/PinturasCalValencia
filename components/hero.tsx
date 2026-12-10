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
    <section
      id="inicio"
      className="relative isolate overflow-hidden border-b border-line"
    >
      <div
        aria-hidden
        className="hero-wash pointer-events-none absolute inset-0 -z-10"
      />

      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-10 px-5 pb-12 pt-12 sm:px-8 sm:pb-16 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pb-20 lg:pt-20">
        <div className="max-w-2xl">
          <p className="animation-rise inline-flex items-center gap-2 rounded-full border border-olive/20 bg-olive-soft px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-olive">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-clay" />
            Pintura a la cal · Valencia
          </p>

          <h1 className="animation-rise-1 mt-6 text-balance text-[2.5rem] font-medium leading-[1.05] tracking-[-0.032em] text-ink sm:text-[3.25rem] lg:text-[3.7rem]">
            Pintura de fachadas en Valencia con{" "}
            <em>alma de villa</em>.
          </h1>

          <p className="animation-rise-2 mt-6 max-w-xl text-pretty text-[1.0625rem] font-normal leading-[1.6] text-muted">
            Renueva la fachada de tu casa con una pintura artesanal de cal,
            arena cernida y polvo de mármol. Un blanco cremoso, de textura
            sedosa, que deja respirar el muro y le devuelve su encanto natural.
          </p>

          <div className="animation-rise-3 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a href="#cotizar" className="btn-primary group px-5 py-2.5">
              Cotizar ahora
              <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1" />
            </a>
            <a href="#galeria" className="btn-ghost group px-5 py-2.5">
              Ver antes y después
              <ArrowDownIcon className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-y-0.5" />
            </a>
          </div>

          <ul className="animation-rise-3 mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-normal text-muted">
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

        <div className="animation-fade relative mx-auto w-full max-w-[520px] lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-sand shadow-[0_36px_70px_-42px_rgba(22,20,15,0.55)]">
            <Image
              src="/images/inspiracion-villa-mediterranea.jpg"
              alt="Referencia de villa mediterránea con muros blancos y vegetación"
              fill
              priority
              sizes="(min-width: 1024px) 540px, 92vw"
              className="object-cover"
            />
            <div aria-hidden className="absolute inset-0 bg-clay/5" />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-deep/60 via-transparent to-transparent"
            />
            <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-deep/35 px-3 py-1 text-xs font-normal text-on-deep/90 backdrop-blur-md">
              Imagen de referencia
            </span>
            <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5 sm:p-6">
              <div>
                <p className="text-xs font-normal uppercase tracking-[0.16em] text-on-deep/70">
                  Casa piloto
                </p>
                <p className="mt-1 text-xl font-semibold tracking-[-0.02em] text-on-deep">
                  206,1 m² pintados
                </p>
              </div>
              <span className="rounded-full border border-white/20 bg-white/[0.08] px-3 py-1 text-xs font-normal text-on-deep/80 backdrop-blur-md">
                Valencia, Venezuela
              </span>
            </div>
          </div>
        </div>
      </div>

      <dl className="mx-auto grid w-full max-w-[1200px] gap-6 border-t border-line px-5 py-8 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-line/70 sm:px-8 sm:py-10">
        {STATS.map((stat) => (
          <div
            key={stat.value}
            className="sm:px-6 sm:first:pl-0 sm:last:pr-0"
          >
            <dt className="font-display text-[2rem] font-medium leading-none tracking-[-0.025em] text-ink sm:text-[2.35rem]">
              {stat.value}
            </dt>
            <dd className="mt-2.5 max-w-xs text-sm font-normal leading-[1.6] text-muted">
              {stat.label}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center gap-x-6 gap-y-4 border-t border-line px-5 py-5 sm:px-8">
        <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
          Paleta de la cal
        </span>
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-3">
          {PALETTE.map((tone) => (
            <li key={tone.name} className="flex items-center gap-2">
              <span
                aria-hidden
                className="h-4 w-4 rounded-full border border-ink/10 shadow-inset"
                style={{ backgroundColor: tone.hex }}
              />
              <span className="text-xs font-normal text-muted">{tone.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
