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
    <section className="mx-auto w-full max-w-3xl px-5 py-20 sm:px-8 sm:py-28">
      <p className="text-sm font-normal text-muted">Aviso informativo</p>
      <h1 className="mt-3 text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-5xl">
        Política de privacidad
      </h1>
      <p className="mt-4 text-sm text-muted">
        Última actualización: diciembre de 2026 · Marca provisional:{" "}
        <span className="font-semibold text-ink">{SITE.name}</span>
      </p>

      <div className="mt-10 space-y-8 text-pretty text-base leading-relaxed text-[rgba(28,28,28,0.82)]">
        <div className="card-lovable p-6">
          <h2 className="text-xl font-semibold tracking-normal text-ink">
            1. Datos que recopilamos
          </h2>
          <p className="mt-2 text-muted">
            En nuestro formulario de cotización solicitamos únicamente tu
            nombre, teléfono o WhatsApp, ubicación aproximada y, de forma
            opcional, los metros cuadrados estimados y un mensaje sobre tu
            fachada.
          </p>
        </div>

        <div className="card-lovable p-6">
          <h2 className="text-xl font-semibold tracking-normal text-ink">
            2. Para qué usamos tu información
          </h2>
          <p className="mt-2 text-muted">
            Utilizamos estos datos exclusivamente para contactarte por WhatsApp o
            teléfono, coordinar la visita técnica en {SITE.city} y su área
            metropolitana, y enviarte una cotización por m². No vendemos ni
            cedemos tus datos a terceros para fines comerciales.
          </p>
        </div>

        <div className="card-lovable p-6">
          <h2 className="text-xl font-semibold tracking-normal text-ink">
            3. Almacenamiento y medición
          </h2>
          <p className="mt-2 text-muted">
            Las solicitudes se almacenan en nuestra base de datos segura y las
            visitas del sitio se miden con Vercel Web Analytics sin almacenar
            datos personales en las métricas de navegación.
          </p>
        </div>

        <div className="card-lovable p-6">
          <h2 className="text-xl font-semibold tracking-normal text-ink">
            4. Eliminación o actualización
          </h2>
          <p className="mt-2 text-muted">
            Si deseas actualizar o eliminar tus datos de contacto, escríbenos a{" "}
            <a
              href={`mailto:${SITE.email}`}
              className="text-ink underline underline-offset-4 transition hover:opacity-75"
            >
              {SITE.email}
            </a>{" "}
            o por nuestro canal de WhatsApp.
          </p>
        </div>
      </div>

      <div className="mt-12 border-t border-line pt-8">
        <Link href="/#cotizar" className="btn-primary px-5 py-2.5">
          Volver a cotizar
        </Link>
      </div>
    </section>
  );
}
