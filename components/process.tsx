import { SectionHeading } from "@/components/section-heading";
import { ArrowRightIcon, RulerIcon } from "@/components/icons";
import { PROCESS_STEPS } from "@/constants";

export function Process() {
  return (
    <section id="proceso" className="relative">
      <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-32">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <SectionHeading
            eyebrow="Cómo trabajamos"
            title="De la visita técnica a la entrega, sin sorpresas."
            description="Un proceso simple y conversado. Tú sabes qué vamos a hacer, cuánto mide tu fachada y qué esperar en cada paso."
          />

          <div className="mt-8 rounded-xl border border-line bg-[rgba(28,28,28,0.03)] p-6">
            <p className="flex items-center gap-2 text-sm font-normal text-ink">
              <RulerIcon className="h-4 w-4 text-ink" />
              Cotización por m²
            </p>
            <p className="mt-3 text-pretty text-sm font-normal leading-[1.5] text-muted">
              Uno de los primeros servicios en Venezuela en cotizar pintura de
              fachadas por metro cuadrado. Medimos, calculamos y te presentamos
              el presupuesto antes de comenzar.
            </p>
            <a href="#cotizar" className="btn-primary group mt-5">
              Agendar mi visita
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>

        <ol className="relative">
          {PROCESS_STEPS.map((step, index) => (
            <li key={step.number} className="relative flex gap-5 pb-8 last:pb-0 sm:gap-6">
              {index < PROCESS_STEPS.length - 1 ? (
                <span
                  aria-hidden
                  className="absolute left-[1.2rem] top-11 h-[calc(100%-2.5rem)] w-px bg-line sm:left-[1.35rem]"
                />
              ) : null}
              <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-cream text-sm font-normal text-ink sm:h-11 sm:w-11">
                {step.number}
              </span>
              <div className="pt-1.5">
                <h3 className="text-[1.25rem] font-normal leading-[1.25] text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-md text-pretty text-sm font-normal leading-[1.5] text-muted">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
