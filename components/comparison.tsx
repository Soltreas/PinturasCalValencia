import { SectionHeading } from "@/components/section-heading";
import { COMPARISON_ROWS } from "@/constants";

export function Comparison() {
  return (
    <section id="comparativa" className="relative bg-sand">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-16 sm:px-8 sm:py-24 lg:py-28">
        <SectionHeading
          eyebrow="Cal o acrílico"
          title="Dos formas de pintar. Una se siente distinta."
          description="No se trata de cuál es mejor en abstracto, sino de qué acabado le sienta a tu casa. Esta comparación te ayuda a decidir con calma."
        />

        <div className="reveal mt-12 space-y-3 md:hidden">
          {COMPARISON_ROWS.map((row) => (
            <article
              key={row.aspect}
              className="rounded-[22px] border border-line bg-surface p-5"
            >
              <p className="kicker-sm text-clay">{row.aspect}</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink">
                    Pintura a la cal
                  </p>
                  <p className="mt-1.5 text-sm font-normal leading-[1.55] text-ink/85">
                    {row.cal}
                  </p>
                </div>
                <div className="border-t border-line pt-4 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                    Acrílica convencional
                  </p>
                  <p className="mt-1.5 text-sm font-normal leading-[1.55] text-muted">
                    {row.acrilico}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="reveal d1 mt-12 hidden overflow-hidden rounded-2xl border border-line bg-surface md:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="px-5 py-4 text-sm font-normal text-muted sm:px-6">
                  Aspecto
                </th>
                <th scope="col" className="px-5 py-4 text-sm font-semibold text-ink sm:px-6">
                  Pintura a la cal
                </th>
                <th scope="col" className="px-5 py-4 text-sm font-normal text-muted sm:px-6">
                  Acrílica convencional
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row, index) => (
                <tr
                  key={row.aspect}
                  className={index < COMPARISON_ROWS.length - 1 ? "border-b border-line" : ""}
                >
                  <th
                    scope="row"
                    className="px-5 py-4 align-top text-sm font-normal text-ink sm:px-6"
                  >
                    {row.aspect}
                  </th>
                  <td className="px-5 py-4 align-top text-sm font-normal leading-[1.5] text-ink/85 sm:px-6">
                    {row.cal}
                  </td>
                  <td className="px-5 py-4 align-top text-sm font-normal leading-[1.5] text-muted sm:px-6">
                    {row.acrilico}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-5 max-w-2xl text-sm font-normal leading-[1.5] text-muted">
          Cada acabado tiene su lugar. En la visita revisamos el estado de tu
          muro, el clima de la zona y tu presupuesto antes de recomendarte una
          opción.
        </p>
      </div>
    </section>
  );
}
