import { SectionHeading } from "@/components/section-heading";
import { MapPinIcon } from "@/components/icons";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { SITE, ZONES } from "@/constants";

export function Zones() {
  return (
    <section id="zonas" className="relative">
      <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16 lg:py-32">
        <div>
          <SectionHeading
            eyebrow="Dónde trabajamos"
            title="Valencia y su área metropolitana."
            description={`Empezamos en ${SITE.city}, ${SITE.region}. Estas son las zonas de referencia donde solemos llegar; confirma la tuya antes de agendar.`}
          />
          <p className="mt-5 max-w-md text-sm font-normal leading-[1.5] text-muted">
            Si estás fuera de estas zonas, escríbenos igual: revisamos el
            traslado y te decimos con claridad si podemos llegar.
          </p>
          <WhatsAppLink
            ubicacion="zonas"
            sourceLabel="zonas de servicio"
            className="btn-primary group mt-6"
          >
            Consultar mi zona
          </WhatsAppLink>
        </div>

        <div className="rounded-xl border border-line bg-[rgba(28,28,28,0.03)] p-6 sm:p-8">
          <p className="flex items-center gap-2 text-sm font-normal text-ink">
            <MapPinIcon className="h-4 w-4 text-ink" />
            Zonas de referencia
          </p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {ZONES.map((zone) => (
              <li
                key={zone.name}
                className="rounded-[6px] border border-line bg-cream px-4 py-3"
              >
                <span className="block text-sm font-semibold text-ink">
                  {zone.name}
                </span>
                <span className="block text-xs font-normal text-muted">
                  {zone.note}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs font-normal leading-[1.5] text-muted">
            Zonas sujetas a confirmación y a un posible recargo por traslado
            fuera de Valencia.
          </p>
        </div>
      </div>
    </section>
  );
}
