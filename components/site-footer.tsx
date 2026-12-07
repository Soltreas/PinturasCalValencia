import Link from "next/link";
import { SITE } from "@/constants";
import { ArchIcon, MapPinIcon, WhatsAppIcon } from "@/components/icons";
import { WhatsAppLink } from "@/components/whatsapp-link";

const LINKS = [
  { href: "/#que-es", label: "La pintura" },
  { href: "/#beneficios", label: "Beneficios" },
  { href: "/#galeria", label: "Antes y después" },
  { href: "/#para-quien", label: "Para quién es" },
  { href: "/#proceso", label: "Cómo trabajamos" },
  { href: "/#faq", label: "Preguntas frecuentes" },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-ink text-cream">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 -top-28 h-80 w-80 rounded-full border border-cream/10"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-[radial-gradient(circle_at_center,rgba(201,154,91,0.16),transparent_66%)]"
      />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-8 pt-16 sm:px-8 sm:pt-20">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link href="/#inicio" className="inline-flex items-center gap-3" aria-label={`${SITE.name} — inicio`}>
              <span className="grid h-11 w-11 place-items-center rounded-full border border-cream/25 bg-cream/5 text-ochre">
                <ArchIcon className="h-6 w-6" />
              </span>
              <span className="font-display text-2xl leading-none">{SITE.name}</span>
            </Link>
            <p className="mt-5 max-w-sm text-pretty text-sm leading-relaxed text-cream/65">
              Pintura a la cal artesanal para fachadas y exteriores. Un acabado
              natural, transpirable y de estilo villa para renovar tu casa en
              Valencia, Venezuela.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-cream/15 px-3 py-1.5 text-[0.58rem] font-medium uppercase tracking-[0.16em] text-cream/50">
              {SITE.name} es un nombre provisional
            </p>
          </div>

          <div>
            <h3 className="text-[0.66rem] font-semibold uppercase tracking-[0.24em] text-ochre">
              Explorar
            </h3>
            <ul className="mt-5 space-y-3">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-cream/70 transition hover:text-cream"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[0.66rem] font-semibold uppercase tracking-[0.24em] text-ochre">
              Hablemos
            </h3>
            <ul className="mt-5 space-y-4 text-sm text-cream/70">
              <li>
                <WhatsAppLink
                  ubicacion="pie_de_pagina"
                  sourceLabel="pie de página"
                  className="flex items-center gap-2.5 transition hover:text-cream"
                >
                  <WhatsAppIcon className="h-4 w-4 text-ochre" />
                  {SITE.whatsappDisplay}
                </WhatsAppLink>
              </li>
              <li>
                <a
                  href={`mailto:${SITE.email}`}
                  className="transition hover:text-cream"
                >
                  {SITE.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-ochre" />
                <span>
                  {SITE.city}, {SITE.region}
                  <br />
                  {SITE.countryName}
                </span>
              </li>
            </ul>

            <Link
              href="/#cotizar"
              className="mt-6 inline-flex items-center justify-center rounded-full bg-clay px-5 py-3 text-sm font-semibold text-cream transition hover:bg-clay-dark"
            >
              Cotizar mi fachada
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-cream/10 pt-6 text-xs text-cream/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {SITE.name}. Todos los derechos reservados.</p>
          <div className="flex flex-wrap items-center gap-4 text-cream/40">
            <Link href="/privacidad" className="transition hover:text-cream">
              Política de privacidad
            </Link>
            <span aria-hidden>·</span>
            <p className="text-cream/35">
              Sitio en construcción · Imágenes de muestra · Hecho a mano en
              Valencia
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
