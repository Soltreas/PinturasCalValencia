import { BeforeAfter } from "@/components/before-after";
import { SectionHeading } from "@/components/section-heading";
import { GALLERY } from "@/constants";

export function Gallery() {
  const [main, ...rest] = GALLERY;

  return (
    <section id="galeria" className="relative overflow-hidden bg-ink text-cream">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 top-10 h-96 w-96 rounded-full bg-[radial-gradient(circle_at_center,rgba(201,154,91,0.22),transparent_65%)]"
      />
      <div className="relative mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            tone="light"
            eyebrow="Antes y después"
            title={
              <>
                El cambio empieza
                <span className="italic text-ochre"> en la fachada.</span>
              </>
            }
            description="Desliza para comparar. Así se siente pasar de un muro apagado a una casa con carácter."
          />
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-cream/20 px-4 py-2 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-cream/60">
            Placeholder · fotos reales próximamente
          </span>
        </div>

        <div className="mt-12">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-2xl text-cream">{main.title}</h3>
            <p className="text-sm text-cream/55">{main.caption}</p>
          </div>
          <BeforeAfter
            before={main.before}
            after={main.after}
            beforeAlt={main.beforeAlt}
            afterAlt={main.afterAlt}
            title={main.title}
          />
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {rest.map((item) => (
            <div key={item.id}>
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-1">
                <h3 className="text-xl text-cream">{item.title}</h3>
                <p className="text-xs text-cream/55">{item.caption}</p>
              </div>
              <BeforeAfter
                before={item.before}
                after={item.after}
                beforeAlt={item.beforeAlt}
                afterAlt={item.afterAlt}
                title={item.title}
              />
            </div>
          ))}
        </div>

        <p className="mt-8 max-w-2xl text-sm leading-relaxed text-cream/50">
          Las imágenes de esta galería son maquetas de muestra, marcadas como
          placeholder. Pronto publicaremos fotos de proyectos reales, con el
          antes y el después de cada fachada.
        </p>
      </div>
    </section>
  );
}
