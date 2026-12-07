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
      <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Por qué elegirla"
            title={
              <>
                Cuatro razones para
                <span className="italic text-clay"> enamorarte</span> de tu
                fachada otra vez.
              </>
            }
            description="No es solo pintura. Es la primera impresión de tu casa y una forma distinta de encarar la remodelación de exteriores."
          />
          <p className="hidden max-w-[15rem] border-l border-line pl-5 text-sm leading-relaxed text-ink-soft md:block">
            Un acabado pensado para el clima venezolano y para quienes valoran
            lo hecho a mano.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((benefit, index) => {
            const Icon = ICONS[benefit.key];
            return (
              <article
                key={benefit.key}
                className="group relative flex flex-col rounded-3xl border border-line/80 bg-cream p-6 transition duration-300 hover:-translate-y-1 hover:border-clay/40 hover:shadow-soft sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-full border border-clay/20 bg-clay/[0.07] text-clay transition group-hover:bg-clay group-hover:text-cream">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="font-display text-sm text-ink-soft/50">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-7 text-2xl leading-tight text-ink">
                  {benefit.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">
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
