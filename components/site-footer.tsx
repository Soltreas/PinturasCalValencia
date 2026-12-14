import Link from "next/link";
import { SITE } from "@/constants";
import { MapPinIcon, WhatsAppIcon } from "@/components/icons";
import { BrandLockup } from "@/components/brand-lockup";
import { WhatsAppLink } from "@/components/whatsapp-link";

const LINKS = [
  { href: "/#que-es", label: "La pintura" },
  { href: "/#beneficios", label: "Beneficios" },
  { href: "/#servicios", label: "Servicios" },
  { href: "/#comparativa", label: "Cal o acrílico" },
  { href: "/#galeria", label: "Antes y después" },
  { href: "/#inspiracion", label: "Inspiración" },
  { href: "/#para-quien", label: "Para quién es" },
  { href: "/#proceso", label: "Cómo trabajamos" },
  { href: "/#zonas", label: "Zonas" },
  { href: "/#faq", label: "Preguntas frecuentes" },
];

export function SiteFooter() {
  return (
    <footer className="bg-deep-band px-5 pb-10 pt-6 sm:px-8">
      <div className="footer-wash mx-auto w-full max-w-[1200px] overflow-hidden rounded-xl border border-on-band/10 p-8 sm:p-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link
              href="/#inicio"
              className="inline-flex items-center text-on-band transition hover:opacity-90"
              aria-label={`${SITE.name} — inicio`}
            >
              <BrandLockup tone="band" size="md" />
            </Link>
            <p className="mt-4 max-w-sm text-pretty text-sm font-normal leading-[1.5] text-on-band/70">
              Pintura a la cal artesanal para fachadas y exteriores. Un acabado
              natural, transpirable y de estilo villa para renovar tu casa en
              Valencia, Venezuela.
            </p>
            <p className="kicker-sm mt-5 inline-flex items-center rounded-full border border-on-band/15 bg-on-band/[0.06] px-3.5 py-1.5 text-on-band/60">
              Pintura a la cal · Valencia, Venezuela
            </p>
          </div>

          <div>
            <h3 className="kicker-sm text-on-band/45">Explorar</h3>
            <ul className="mt-4 space-y-2.5">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm font-normal text-on-band/80 underline decoration-on-band/20 underline-offset-4 transition hover:text-on-band hover:decoration-on-band"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="kicker-sm text-on-band/45">Hablemos</h3>
            <ul className="mt-4 space-y-3 text-sm font-normal text-on-band/70">
              <li>
                <WhatsAppLink
                  ubicacion="pie_de_pagina"
                  sourceLabel="pie de página"
                  className="inline-flex items-center gap-2 text-on-band/80 underline decoration-on-band/20 underline-offset-4 transition hover:text-on-band hover:decoration-on-band"
                >
                  <WhatsAppIcon className="h-4 w-4 text-on-band" />
                  {SITE.whatsappDisplay}
                </WhatsAppLink>
              </li>
              <li>
                <a
                  href={`mailto:${SITE.email}`}
                  className="text-on-band/80 underline decoration-on-band/20 underline-offset-4 transition hover:text-on-band hover:decoration-on-band"
                >
                  {SITE.email}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-on-band" />
                <span>
                  {SITE.city}, {SITE.region}
                  <br />
                  {SITE.countryName}
                </span>
              </li>
            </ul>

            <Link href="/#cotizar" className="btn-primary mt-6 text-sm">
              Cotizar mi fachada
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-on-band/10 pt-6 text-sm font-normal text-on-band/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {SITE.name}. Todos los derechos reservados.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/privacidad"
              className="text-on-band/80 underline decoration-on-band/20 underline-offset-4 transition hover:text-on-band hover:decoration-on-band"
            >
              Política de privacidad
            </Link>
            <span aria-hidden>·</span>
            <p className="text-on-band/60">
              Sitio en construcción · Imágenes de muestra · Hecho a mano en
              Valencia
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
