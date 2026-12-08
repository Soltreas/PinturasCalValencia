import { SectionHeading } from "@/components/section-heading";
import { ArrowRightIcon, HomeIcon, TrendUpIcon } from "@/components/icons";

const PROFILES = [
  {
    key: "propietarios",
    icon: HomeIcon,
    kicker: "Propietarios",
    title: "Recupera el carácter de tu fachada, sin meterte en una obra mayor.",
    description:
      "Vives ahí o es la casa de la familia. Buscamos que el exterior se vea cuidado, cálido y con ese aire de villa que se nota desde la calle, sin reformar toda la casa.",
    bullets: [
      "Renovación de fachada sin obra integral",
      "Visita técnica y cotización por m²",
      "Color elegido contigo: blanco cremoso o tonos tierra",
    ],
    feature: false,
  },
  {
    key: "inversionistas",
    icon: TrendUpIcon,
    kicker: "Inversionistas y corredores",
    title: "Deja la propiedad lista para la primera foto y la primera visita.",
    description:
      "Preparas una propiedad para vender, alquilar o hacer flipping. Una fachada pareja y bien resuelta cambia la primera impresión en fotos, anuncios y visitas.",
    bullets: [
      "Fachadas para venta, alquiler o flipping",
      "Medición y presupuesto por proyecto",
      "Acabado parejo para fotos y anuncios",
    ],
    feature: true,
  },
];

export function Audience() {
  return (
    <section id="para-quien" className="relative">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-16 sm:px-8 sm:py-24 lg:py-28">
        <SectionHeading
          align="center"
          eyebrow="Dos formas de renovar"
          title="Tu casa para vivirla. Tu propiedad para venderla mejor."
          description="El mismo oficio y el mismo cuidado, con dos objetivos distintos: recuperar el carácter de tu hogar o dejar una propiedad lista para su siguiente etapa."
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {PROFILES.map((profile) => {
            const Icon = profile.icon;
            return (
              <article
                key={profile.key}
                className={`flex flex-col rounded-xl border p-6 sm:p-8 ${
                  profile.feature
                    ? "border-[rgba(28,28,28,0.4)] bg-[rgba(28,28,28,0.03)]"
                    : "border-line bg-cream"
                }`}
              >
                <div>
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-full border border-line bg-cream text-ink">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-sm font-normal text-muted">
                      {profile.kicker}
                    </span>
                  </div>

                  <h3 className="mt-6 text-balance text-2xl font-semibold leading-[1.12] tracking-[-0.02em] text-ink">
                    {profile.title}
                  </h3>
                  <p className="mt-4 max-w-lg text-pretty text-base font-normal leading-[1.5] text-muted">
                    {profile.description}
                  </p>

                  <ul className="mt-6 space-y-2.5">
                    {profile.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-3 text-sm font-normal text-[rgba(28,28,28,0.82)]"
                      >
                        <span
                          aria-hidden
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[rgba(28,28,28,0.4)]"
                        />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </div>

              </article>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 rounded-xl border border-line bg-[rgba(28,28,28,0.03)] p-6 text-center sm:flex-row sm:text-left">
          <a href="#cotizar" className="btn-primary group">
            Cotizar mi proyecto
            <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </a>
          <p className="max-w-sm text-sm font-normal leading-[1.5] text-muted">
            Mismo oficio, mismo cuidado. Cuéntanos si es para vivirla o para
            venderla y coordinamos la visita.
          </p>
        </div>
      </div>
    </section>
  );
}
