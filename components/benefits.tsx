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
    <section
      id="beneficios"
      className="relative overflow-hidden border-y border-line bg-sand/50"
    >
      <div className="mx-auto w-full max-w-[1200px] px-5 py-16 sm:px-8 sm:py-24 lg:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Por qué elegirla"
            title={
              <>
                Cuatro razones para enamorarte de tu fachada{" "}
                <em>otra vez</em>.
              </>
            }
            description="No es solo pintura. Es la primera impresión de tu casa y una forma distinta de encarar la remodelación de exteriores."
          />
          <p className="hidden max-w-[16rem] border-l border-ink/15 pl-5 text-sm font-normal leading-[1.5] text-muted md:block">
            Un acabado pensado para el clima venezolano y para quienes valoran
            lo hecho a mano.
          </p>
        </div>

        <div className="reveal mt-12 grid border-t border-ink/15 sm:grid-cols-2">
          {BENEFITS.map((benefit, index) => {
            const Icon = ICONS[benefit.key];
            return (
              <article
                key={benefit.key}
                className="group flex gap-5 border-b border-ink/15 py-7 sm:px-6 sm:py-8 sm:odd:border-r sm:odd:pl-0 sm:even:pr-0"
              >
                <div className="flex flex-col items-center gap-3">
                  <span className="font-display text-[2rem] font-medium leading-none tracking-[-0.03em] text-clay/35 transition group-hover:text-clay sm:text-[2.6rem]">
                    0{index + 1}
                  </span>
                  <span className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 bg-surface text-ink transition group-hover:border-clay/40 group-hover:text-clay">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <div className="pt-1">
                  <h3 className="text-lg font-semibold leading-snug text-ink">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 max-w-md text-sm font-normal leading-[1.6] text-muted">
                    {benefit.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
