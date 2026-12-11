import { BeforeAfter } from "@/components/before-after";
import { ArrowRightIcon } from "@/components/icons";
import { SectionHeading } from "@/components/section-heading";
import { GALLERY } from "@/constants";

const INTERACTION_STEPS = [
  "Arrastra la línea con el ratón",
  "Desliza el dedo en el móvil",
  "Usa ← → o los botones de vista",
];

export function Gallery() {
  const [main, ...rest] = GALLERY;

  return (
    <section id="galeria" className="relative">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-16 sm:px-8 sm:py-24 lg:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Antes y después"
            title="El cambio empieza en la fachada."
            description="La misma fotografía, dos escenarios: el muro con grietas y humedad, y ese mismo muro después de la cal. Mueve la línea para comparar el detalle."
          />
          <div className="flex flex-col items-start gap-2 md:items-end">
            <span className="inline-flex w-fit items-center rounded-full border border-line bg-surface px-3 py-1 text-xs font-normal text-muted">
              Reconstrucción visual · misma foto
            </span>
            <span className="text-xs font-normal text-muted">
              3 comparativas interactivas
            </span>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-y border-line py-3 text-xs font-normal text-muted sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {INTERACTION_STEPS.map((step) => (
              <span key={step} className="inline-flex items-center gap-2">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-clay" />
                {step}
              </span>
            ))}
          </div>
          <a
            href="#cotizar"
            className="group inline-flex items-center gap-1.5 font-medium text-ink transition hover:text-clay"
          >
            ¿Hablamos de tu fachada?
            <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
          </a>
        </div>

        <div className="mt-8 space-y-5">
          <figure className="reveal overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-ink/30">
            <BeforeAfter
              before={main.before}
              after={main.after}
              beforeAlt={main.beforeAlt}
              afterAlt={main.afterAlt}
              title={main.title}
              sizes="(min-width: 1240px) 1136px, 92vw"
              embedded
              controls
            />
            <figcaption className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4 sm:px-6">
              <div className="flex items-baseline gap-3">
                <span className="font-display text-xs font-medium tabular-nums text-clay">
                  01
                </span>
                <div>
                  <h3 className="text-lg font-medium text-ink sm:text-xl">
                    {main.title}
                  </h3>
                  <p className="mt-1 text-sm font-normal text-muted">
                    {main.caption}
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-line bg-cream px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
                Antes · Después
              </span>
            </figcaption>
          </figure>

          <div className="grid gap-5 sm:grid-cols-2">
            {rest.map((item, index) => (
              <figure
                key={item.id}
                className="reveal overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-ink/30"
              >
                <BeforeAfter
                  before={item.before}
                  after={item.after}
                  beforeAlt={item.beforeAlt}
                  afterAlt={item.afterAlt}
                  title={item.title}
                  sizes="(min-width: 1200px) 558px, (min-width: 640px) 46vw, 92vw"
                  embedded
                />
                <figcaption className="border-t border-line px-5 py-4">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-display text-xs font-medium tabular-nums text-clay">
                      {String(index + 2).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="text-base font-medium text-ink sm:text-lg">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-sm font-normal text-muted">
                        {item.caption}
                      </p>
                    </div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <p className="mt-6 max-w-2xl text-sm font-normal leading-[1.6] text-muted">
          Reconstrucción visual sobre fotografías de referencia (Pexels). No son
          proyectos de Pinturas Bar: son una muestra del tono y la textura que
          buscamos. Pronto publicaremos fotos reales de nuestras propias
          fachadas.
        </p>

        <div className="mt-10 flex flex-col justify-between gap-5 rounded-2xl border border-olive/20 bg-olive-soft p-6 sm:flex-row sm:items-center sm:p-7">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-olive">
              Tu casa puede ser la siguiente
            </p>
            <p className="mt-2 text-balance font-display text-2xl font-medium leading-[1.1] tracking-[-0.02em] text-ink sm:text-[1.75rem]">
              Del «antes» al «después», con visita técnica.
            </p>
            <p className="mt-2 max-w-md text-sm font-normal leading-[1.6] text-muted">
              Medimos la superficie, revisamos el estado del muro y te damos un
              presupuesto claro por m².
            </p>
          </div>
          <a href="#cotizar" className="btn-primary group shrink-0">
            Pedir cotización
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1" />
          </a>
        </div>
      </div>
    </section>
  );
}
