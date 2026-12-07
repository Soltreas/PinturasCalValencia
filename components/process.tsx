import { SectionHeading } from "@/components/section-heading";
import { ArrowRightIcon, RulerIcon } from "@/components/icons";
import { PROCESS_STEPS } from "@/constants";

export function Process() {
  return (
    <section id="proceso" className="border-y border-line/70 bg-cream-deep/60">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-28">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            eyebrow="Cómo trabajamos"
            title={
              <>
                De la visita técnica
                <span className="italic text-clay"> a la entrega</span>, sin
                sorpresas.
              </>
            }
            description="Un proceso simple y conversado. Tú sabes qué vamos a hacer, cuánto mide tu fachada y qué esperar en cada paso."
          />

          <div className="mt-8 rounded-2xl border border-line bg-cream p-6">
            <p className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-clay">
              <RulerIcon className="h-4 w-4" />
              Cotización por m²
            </p>
            <p className="mt-3 text-pretty text-sm leading-relaxed text-ink-soft">
              Uno de los primeros servicios en Venezuela en cotizar pintura de
              fachadas por metro cuadrado. Medimos, calculamos y te presentamos
              el presupuesto antes de comenzar.
            </p>
            <a
              href="#cotizar"
              className="group mt-5 inline-flex items-center gap-2 text-sm font-semibold text-clay transition hover:text-clay-dark"
            >
              Agendar mi visita
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>

        <ol className="relative">
          {PROCESS_STEPS.map((step, index) => (
            <li key={step.number} className="relative flex gap-5 pb-9 last:pb-0 sm:gap-6">
              {index < PROCESS_STEPS.length - 1 ? (
                <span
                  aria-hidden
                  className="absolute left-[1.35rem] top-12 h-[calc(100%-2.5rem)] w-px bg-line sm:left-[1.6rem]"
                />
              ) : null}
              <span className="relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full border border-clay/30 bg-cream font-display text-base text-clay sm:h-[3.25rem] sm:w-[3.25rem] sm:text-lg">
                {step.number}
              </span>
              <div className="pt-1">
                <h3 className="text-2xl leading-tight text-ink">{step.title}</h3>
                <p className="mt-2 max-w-md text-pretty text-sm leading-relaxed text-ink-soft">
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
