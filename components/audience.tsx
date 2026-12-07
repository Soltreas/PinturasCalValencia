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
      <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:py-28">
        <SectionHeading
          align="center"
          eyebrow="¿Para quién es?"
          title={
            <>
              Hecho para quienes quieren
              <span className="italic text-clay"> vivir mejor</span> su casa.
            </>
          }
          description="Trabajamos con propietarios que renuevan su hogar y con inversionistas que preparan una propiedad para su siguiente etapa."
        />

        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          {PROFILES.map((profile) => {
            const Icon = profile.icon;
            return (
              <article
                key={profile.key}
                className={`relative overflow-hidden rounded-[1.8rem] border p-7 sm:p-9 ${
                  profile.feature
                    ? "border-clay-dark/50 bg-clay-dark text-cream shadow-soft"
                    : "border-line bg-cream"
                }`}
              >
                {profile.feature ? (
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full border border-cream/20"
                  />
                ) : null}

                <div className="flex items-center gap-3">
                  <span
                    className={`grid h-11 w-11 place-items-center rounded-full border ${
                      profile.feature
                        ? "border-cream/30 bg-cream/10 text-cream"
                        : "border-clay/25 bg-clay/[0.06] text-clay"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span
                    className={`text-[0.68rem] font-semibold uppercase tracking-[0.24em] ${
                      profile.feature ? "text-cream/90" : "text-clay"
                    }`}
                  >
                    {profile.kicker}
                  </span>
                </div>

                <h3
                  className={`mt-7 text-balance text-3xl leading-tight ${
                    profile.feature ? "text-cream" : "text-ink"
                  }`}
                >
                  {profile.title}
                </h3>
                <p
                  className={`mt-4 max-w-lg text-pretty text-sm leading-relaxed sm:text-base ${
                    profile.feature ? "text-cream/90" : "text-ink-soft"
                  }`}
                >
                  {profile.description}
                </p>

                <ul className="mt-7 space-y-2.5">
                  {profile.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className={`flex items-start gap-3 text-sm ${
                        profile.feature ? "text-cream/90" : "text-ink-soft"
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full ${
                          profile.feature ? "bg-cream/70" : "bg-clay/70"
                        }`}
                      />
                      {bullet}
                    </li>
                  ))}
                </ul>

                <a
                  href="#cotizar"
                  className={`group mt-8 inline-flex items-center gap-2 text-sm font-semibold tracking-wide transition ${
                    profile.feature
                      ? "text-cream hover:text-cream/90"
                      : "text-clay hover:text-clay-dark"
                  }`}
                >
                  Quiero cotizar
                  <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
