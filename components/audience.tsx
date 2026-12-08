import { SectionHeading } from "@/components/section-heading";
import { ArrowRightIcon, HomeIcon, TrendUpIcon } from "@/components/icons";

const PROFILES = [
  {
    key: "propietarios",
    icon: HomeIcon,
    kicker: "Propietarios",
    title: "Para tu casa, no solo para una foto.",
    description:
      "Quieres renovar el exterior sin meterte en una obra enorme. Que la casa se vea cuidada, cálida y con ese aire de villa que siempre imaginaste.",
    bullets: [
      "Renovación del exterior de tu vivienda",
      "Visita técnica y cotización por m²",
      "Blanco cremoso o tonos tierra, a tu gusto",
    ],
    feature: false,
  },
  {
    key: "inversionistas",
    icon: TrendUpIcon,
    kicker: "Inversionistas",
    title: "Pintura para flipping de casas.",
    description:
      "Una fachada bien resuelta cambia la primera impresión. Ayuda a que una propiedad se vea lista, cuidada y atractiva para vender o alquilar.",
    bullets: [
      "Reacondicionamiento de fachadas",
      "Medición y cierre por proyecto",
      "Imagen cuidada para fotos y visitas",
    ],
    feature: true,
  },
];

export function Audience() {
  return (
    <section id="para-quien" className="relative">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-8 sm:py-28 lg:py-32">
        <SectionHeading
          align="center"
          eyebrow="¿Para quién es?"
          title="Hecho para quienes quieren vivir mejor su casa."
          description="Trabajamos con propietarios que renuevan su hogar y con inversionistas que preparan una propiedad para su siguiente etapa."
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {PROFILES.map((profile) => {
            const Icon = profile.icon;
            return (
              <article
                key={profile.key}
                className={`flex flex-col justify-between rounded-2xl border p-7 sm:p-9 ${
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

                  <h3 className="mt-6 text-balance text-2xl font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-3xl">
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

        <div className="mt-8 flex flex-col items-center justify-center gap-3 rounded-xl border border-line bg-[rgba(28,28,28,0.03)] px-6 py-6 text-center sm:flex-row sm:text-left">
          <a href="#cotizar" className="btn-primary group">
            Cotizar mi proyecto
            <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </a>
          <p className="max-w-sm text-sm font-normal leading-[1.5] text-muted">
            Sirve igual para tu casa o para una propiedad que quieras vender o
            alquilar. Cuéntanos tu caso y lo revisamos juntos.
          </p>
        </div>
      </div>
    </section>
  );
}
