import Image from "next/image";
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
            description="Compara el antes y el después. Una simulación con IA (Nano Banana) sobre fotos de referencia para mostrar cómo cambia un muro apagado con el blanco cremoso."
          />
          <span className="inline-flex w-fit items-center rounded-full border border-line bg-surface px-3 py-1 text-xs font-normal text-muted">
            Simulación con IA · Nano Banana
          </span>
        </div>

        <figure className="reveal group mt-12 overflow-hidden rounded-xl border border-line bg-surface transition hover:border-[rgba(28,28,28,0.4)]">
          <div className="relative aspect-[4/3] overflow-hidden bg-sand">
            <Image
              src={main.image}
              alt={main.imageAlt}
              fill
              sizes="(min-width: 1200px) 1136px, 92vw"
              quality={85}
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transform-none motion-reduce:group-hover:scale-100"
            />
          </div>
          <figcaption className="flex flex-wrap items-baseline justify-between gap-2 border-t border-line px-5 py-4 sm:px-6">
            <h3 className="text-xl font-normal leading-[1.25] text-ink">
              {main.title}
            </h3>
            <p className="text-sm font-normal text-muted">{main.caption}</p>
          </figcaption>
        </figure>

        <div className="reveal mt-5 grid gap-5 sm:grid-cols-2">
          {rest.map((item) => (
            <figure
              key={item.id}
              className="lift group overflow-hidden rounded-xl border border-line bg-surface transition hover:border-[rgba(28,28,28,0.4)]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-sand">
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  sizes="(min-width: 1200px) 556px, (min-width: 640px) 46vw, 92vw"
                  quality={85}
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transform-none motion-reduce:group-hover:scale-100"
                />
              </div>
              <figcaption className="flex flex-wrap items-baseline justify-between gap-2 border-t border-line px-5 py-4">
                <h3 className="text-xl font-normal leading-[1.25] text-ink">
                  {item.title}
                </h3>
                <p className="text-sm font-normal text-muted">{item.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        <p className="mt-6 max-w-2xl text-sm font-normal leading-[1.5] text-muted">
          Las imágenes son simulaciones con IA (Nano Banana) sobre fotografías
          de referencia (Pexels). No son proyectos de Pinturas Bar. Pronto
          publicaremos fotos reales de nuestras propias fachadas.
        </p>
      </div>
    </section>
  );
}
