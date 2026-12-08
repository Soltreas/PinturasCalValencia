import { SectionHeading } from "@/components/section-heading";
import { ArchIcon, HandIcon, LeafIcon, SunIcon } from "@/components/icons";
import { BENEFITS } from "@/constants";

const ICONS = {
  breath: LeafIcon,
  craft: HandIcon,
  weather: SunIcon,
  villa: ArchIcon,
} as const;

export function Benefits() {
  return (
    <section id="beneficios" className="relative">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-8 sm:py-28 lg:py-32">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Por qué elegirla"
            title="Cuatro razones para enamorarte de tu fachada otra vez."
            description="No es solo pintura. Es la primera impresión de tu casa y una forma distinta de encarar la remodelación de exteriores."
          />
          <p className="hidden max-w-[16rem] border-l border-line pl-5 text-sm font-normal leading-[1.5] text-muted md:block">
            Un acabado pensado para el clima venezolano y para quienes valoran
            lo hecho a mano.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((benefit, index) => {
            const Icon = ICONS[benefit.key];
            return (
              <article
                key={benefit.key}
                className="card-lovable flex flex-col p-6 transition hover:border-[rgba(28,28,28,0.4)]"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-full border border-line bg-[rgba(28,28,28,0.03)] text-ink">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-normal text-muted">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-6 text-[1.25rem] font-normal leading-[1.25] text-ink">
                  {benefit.title}
                </h3>
                <p className="mt-2.5 text-sm font-normal leading-[1.5] text-muted">
                  {benefit.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
