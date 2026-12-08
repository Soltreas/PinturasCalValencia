import { SectionHeading } from "@/components/section-heading";
import {
  ArchIcon,
  HandIcon,
  HomeIcon,
  LeafIcon,
  SparkleIcon,
  TrendUpIcon,
} from "@/components/icons";
import { SERVICES } from "@/constants";

const ICONS = {
  fachadas: HomeIcon,
  muros: ArchIcon,
  patios: LeafIcon,
  detalles: SparkleIcon,
  flipping: TrendUpIcon,
  mantenimiento: HandIcon,
} as const;

export function Services() {
  return (
    <section id="servicios" className="relative">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-8 sm:py-28 lg:py-32">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Servicios"
            title="Qué renovamos contigo."
            description="Nos enfocamos en exteriores: la pintura a la cal es nuestro oficio. Estas son las superficies que trabajamos con más frecuencia."
          />
          <p className="hidden max-w-[16rem] border-l border-line pl-5 text-sm font-normal leading-[1.5] text-muted md:block">
            Cada proyecto empieza con una visita y una cotización por m². Sin
            compromiso.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => {
            const Icon = ICONS[service.key];
            return (
              <article
                key={service.key}
                className="card-lovable flex flex-col p-6 transition hover:border-[rgba(28,28,28,0.4)]"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full border border-line bg-[rgba(28,28,28,0.03)] text-ink">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-[1.25rem] font-normal leading-[1.25] text-ink">
                  {service.title}
                </h3>
                <p className="mt-2.5 text-sm font-normal leading-[1.5] text-muted">
                  {service.description}
                </p>
              </article>
            );
          })}
        </div>

        <p className="mt-8 max-w-2xl text-sm font-normal leading-[1.5] text-muted">
          ¿Tu proyecto incluye otra superficie? Cuéntanos en la visita y
          revisamos si podemos ayudarte o si conviene otro tipo de acabado.
        </p>
      </div>
    </section>
  );
}
