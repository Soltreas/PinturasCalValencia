import { BeforeAfter } from "@/components/before-after";
import { SectionHeading } from "@/components/section-heading";
import { GALLERY } from "@/constants";

export function Gallery() {
  const [main, ...rest] = GALLERY;

  return (
    <section id="galeria" className="relative">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-16 sm:px-8 sm:py-24 lg:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Antes y después"
            title="El cambio empieza en la fachada."
            description="La misma fotografía, dos escenarios: el muro con grietas y humedad, y ese mismo muro después de la cal. Desliza cada comparativa para ver el detalle."
          />
          <span className="inline-flex w-fit items-center rounded-full border border-line bg-surface px-3 py-1 text-xs font-normal text-muted">
            Reconstrucción visual · misma foto
          </span>
        </div>

        <div className="mt-12 space-y-5">
          <figure className="reveal overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-ink/30">
            <BeforeAfter
              before={main.before}
              after={main.after}
              beforeAlt={main.beforeAlt}
              afterAlt={main.afterAlt}
              title={main.title}
              sizes="(min-width: 1240px) 1136px, 92vw"
              embedded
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
      </div>
    </section>
  );
}
