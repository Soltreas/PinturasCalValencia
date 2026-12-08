import { BeforeAfter } from "@/components/before-after";
import { SectionHeading } from "@/components/section-heading";
import { GALLERY } from "@/constants";

export function Gallery() {
  const [main, ...rest] = GALLERY;

  return (
    <section id="galeria" className="relative">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-8 sm:py-28 lg:py-32">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Antes y después"
            title="El cambio empieza en la fachada."
            description="Desliza para comparar. Así se siente pasar de un muro apagado a una casa con carácter."
          />
          <span className="inline-flex w-fit items-center rounded-full border border-line bg-cream px-3.5 py-1.5 text-xs font-normal text-muted">
            Placeholder · fotos reales próximamente
          </span>
        </div>

        <div className="mt-12 overflow-hidden rounded-xl border border-line bg-cream transition hover:border-[rgba(28,28,28,0.4)]">
          <BeforeAfter
            before={main.before}
            after={main.after}
            beforeAlt={main.beforeAlt}
            afterAlt={main.afterAlt}
            title={main.title}
            embedded
          />
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-line px-5 py-4 sm:px-6">
            <h3 className="text-[1.25rem] font-normal leading-[1.25] text-ink">
              {main.title}
            </h3>
            <p className="text-sm font-normal text-muted">{main.caption}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {rest.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-xl border border-line bg-cream transition hover:border-[rgba(28,28,28,0.4)]"
            >
              <BeforeAfter
                before={item.before}
                after={item.after}
                beforeAlt={item.beforeAlt}
                afterAlt={item.afterAlt}
                title={item.title}
                embedded
              />
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-line px-5 py-4">
                <h3 className="text-[1.25rem] font-normal leading-[1.25] text-ink">
                  {item.title}
                </h3>
                <p className="text-sm font-normal text-muted">{item.caption}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 max-w-2xl text-sm font-normal leading-[1.5] text-muted">
          Las imágenes de esta galería son maquetas de muestra, marcadas como
          placeholder. Pronto publicaremos fotos de proyectos reales, con el
          antes y el después de cada fachada.
        </p>
      </div>
    </section>
  );
}
