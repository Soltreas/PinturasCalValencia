import Image from "next/image";
import { ArrowRightIcon, CheckIcon } from "@/components/icons";
import { WhatsAppLink } from "@/components/whatsapp-link";

const ASSURANCES = [
  "Visita técnica sin compromiso",
  "Cotización por m²",
  "Acabado hecho a mano",
];

export function CtaWindow() {
  return (
    <section className="relative bg-deep px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="window-frame relative min-h-[460px] overflow-hidden sm:min-h-[520px]">
          <Image
            src="/images/inspiracion-villa-crema.jpg"
            alt="Villa crema de referencia con fachada recién pintada"
            fill
            sizes="(min-width: 1240px) 1136px, 92vw"
            className="object-cover"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-deep/92 via-deep/60 to-deep/25"
          />

          <div className="relative flex min-h-[460px] flex-col items-center justify-center px-6 py-14 text-center sm:min-h-[520px] sm:px-10">
            <p className="kicker-sm inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1.5 text-on-deep/75 backdrop-blur-sm">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-ocre" />
              Tu casa puede ser la siguiente
            </p>

            <h2 className="mt-6 max-w-2xl text-balance font-display text-[2.2rem] font-medium leading-[1.05] tracking-[-0.03em] text-on-deep sm:text-[3rem] lg:text-[3.4rem]">
              Del «antes» al «después», con <em className="text-ocre">visita técnica</em>.
            </h2>

            <p className="mt-5 max-w-lg text-pretty text-base font-normal leading-[1.7] text-on-deep/70">
              Medimos la superficie, revisamos el estado del muro y te damos un
              presupuesto claro por m². Sin sorpresas y sin compromiso.
            </p>

            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
              <a href="#cotizar" className="btn-cream group px-6 py-3">
                Pedir cotización
                <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1" />
              </a>
              <WhatsAppLink
                ubicacion="cta_ventana"
                sourceLabel="cierre de página"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.07] px-5 py-3 text-sm font-semibold text-on-deep backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-deep"
              >
                Escribir por WhatsApp
              </WhatsAppLink>
            </div>

            <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-normal text-on-deep/65">
              {ASSURANCES.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckIcon className="h-4 w-4 text-ocre" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
