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
            description="Desliza para comparar. Una simulación de color sobre fotos de referencia para mostrar cómo cambia un muro apagado con el blanco cremoso."
          />
          <span className="inline-flex w-fit items-center rounded-full border border-line bg-cream px-3 py-1 text-xs font-normal text-muted">
            Simulación de color · fotos de referencia
          </span>
        </div>

        <div className="reveal mt-12 overflow-hidden rounded-xl border border-line bg-cream transition hover:border-[rgba(28,28,28,0.4)]">
          <BeforeAfter
            before={main.before}
            after={main.after}
            beforeAlt={main.beforeAlt}
            afterAlt={main.afterAlt}
            title={main.title}
            embedded
          />
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-line px-5 py-4 sm:px-6">
                <h3 className="text-xl font-normal leading-[1.25] text-ink">
              {main.title}
            </h3>
            <p className="text-sm font-normal text-muted">{main.caption}</p>
          </div>
        </div>

        <div className="reveal mt-5 grid gap-5 sm:grid-cols-2">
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
            <h3 className="text-xl font-normal leading-[1.25] text-ink">
                  {item.title}
                </h3>
                <p className="text-sm font-normal text-muted">{item.caption}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 max-w-2xl text-sm font-normal leading-[1.5] text-muted">
          Las imágenes son simulaciones digitales sobre fotografías de
          referencia (Pexels): el «después» aplica un tinte de blanco cremoso
          sobre el muro. No son proyectos de Pinturas Bar. Pronto publicaremos
          fotos reales de nuestras propias fachadas.
        </p>
      </div>
    </section>
  );
}
