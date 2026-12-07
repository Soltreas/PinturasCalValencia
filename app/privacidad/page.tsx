import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/constants";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description: `Cómo tratamos los datos enviados en el formulario de cotización de ${SITE.name}.`,
  alternates: {
    canonical: "/privacidad",
  },
};

export default function PrivacidadPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.28em] text-clay">
        Aviso informativo
      </p>
      <h1 className="mt-4 text-balance text-4xl leading-[1.08] text-ink sm:text-5xl">
        Política de privacidad
      </h1>
      <p className="mt-4 text-sm text-ink-soft">
        Última actualización: diciembre de 2026 · Marca provisional:{" "}
        <strong className="font-semibold text-ink">{SITE.name}</strong>
      </p>

      <div className="mt-10 space-y-8 text-pretty text-sm leading-relaxed text-ink-soft sm:text-base">
        <div>
          <h2 className="text-2xl text-ink">1. Datos que recopilamos</h2>
          <p className="mt-2">
            En nuestro formulario de cotización solicitamos únicamente tu
            nombre, teléfono o WhatsApp, ubicación aproximada y, de forma
            opcional, los metros cuadrados estimados y un mensaje sobre tu
            fachada.
          </p>
        </div>

        <div>
          <h2 className="text-2xl text-ink">2. Para qué usamos tu información</h2>
          <p className="mt-2">
            Utilizamos estos datos exclusivamente para contactarte por WhatsApp o
            teléfono, coordinar la visita técnica en {SITE.city} y su área
            metropolitana, y enviarte una cotización por m². No vendemos ni
            cedemos tus datos a terceros para fines comerciales.
          </p>
        </div>

        <div>
          <h2 className="text-2xl text-ink">3. Almacenamiento y medición</h2>
          <p className="mt-2">
            Las solicitudes se almacenan en nuestra base de datos segura y las
            visitas del sitio se miden con Vercel Web Analytics sin almacenar
            datos personales en las métricas de navegación.
          </p>
        </div>

        <div>
          <h2 className="text-2xl text-ink">4. Eliminación o actualización</h2>
          <p className="mt-2">
            Si deseas actualizar o eliminar tus datos de contacto, escríbenos a{" "}
            <a
              href={`mailto:${SITE.email}`}
              className="font-semibold text-clay underline decoration-clay/40 underline-offset-2"
            >
              {SITE.email}
            </a>{" "}
            o por nuestro canal de WhatsApp.
          </p>
        </div>
      </div>

      <div className="mt-12 border-t border-line pt-8">
        <Link
          href="/#cotizar"
          className="inline-flex items-center justify-center rounded-full bg-clay px-6 py-3 text-sm font-semibold text-cream transition hover:bg-clay-dark"
        >
          Volver a cotizar
        </Link>
      </div>
    </section>
  );
}
