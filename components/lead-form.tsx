"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { track } from "@vercel/analytics";
import { submitLead } from "@/lib/actions";
import { initialLeadState } from "@/lib/lead";
import { SITE } from "@/constants";
import { WhatsAppLink } from "@/components/whatsapp-link";
import {
  CheckIcon,
  MapPinIcon,
  SparkleIcon,
  WhatsAppIcon,
} from "@/components/icons";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs font-normal text-[#a2402c]">
      {message}
    </p>
  );
}

function Label({
  htmlFor,
  children,
  optional,
}: {
  htmlFor: string;
  children: ReactNode;
  optional?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 flex items-baseline justify-between gap-2 text-sm font-normal text-ink"
    >
      <span>{children}</span>
      {optional ? (
        <span className="text-xs font-normal text-muted">opcional</span>
      ) : null}
    </label>
  );
}

export function LeadForm() {
  const [state, formAction, pending] = useActionState(
    submitLead,
    initialLeadState,
  );
  const errors = state.fieldErrors;
  const values = state.values;
  const lastTracked = useRef<number | null>(null);

  useEffect(() => {
    if (
      state.status === "success" &&
      state.submittedAt &&
      lastTracked.current !== state.submittedAt
    ) {
      lastTracked.current = state.submittedAt;
      track("lead_submit", { origen: "formulario_cotizacion" });
    }
  }, [state.status, state.submittedAt]);

  return (
    <section id="cotizar" className="relative bg-cream">
      <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-32">
        <div>
          <p className="inline-flex items-center rounded-full border border-line bg-cream px-3 py-1 text-xs font-normal text-muted">
            Cotiza tu fachada
          </p>
          <h2 className="mt-5 text-balance text-3xl font-semibold leading-[1.06] tracking-[-0.025em] text-ink sm:text-4xl lg:text-[3rem]">
            Cuéntanos de tu casa y te escribimos.
          </h2>
          <p className="mt-5 max-w-lg text-pretty text-base font-normal leading-[1.38] text-muted sm:text-lg">
            Déjanos lo básico y te contactamos por WhatsApp para coordinar la
            visita técnica. Sin compromiso y sin precios sorpresa: primero
            medimos, luego cotizamos por m².
          </p>

          <ul className="mt-8 space-y-3">
            {[
              "Te respondemos por WhatsApp",
              "Coordinamos la visita técnica en Valencia",
              "Recibes tu cotización por m², clara y conversada",
            ].map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 text-sm font-normal text-[rgba(28,28,28,0.82)]"
              >
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-line bg-cream text-ink">
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-8 rounded-xl border border-line bg-[rgba(28,28,28,0.03)] p-5">
            <p className="flex items-center gap-2 text-sm font-normal text-muted">
              <WhatsAppIcon className="h-4 w-4 text-ink" />
              ¿Prefieres hablar ya?
            </p>
            <WhatsAppLink
              ubicacion="seccion_cotizacion"
              sourceLabel="sección de cotización"
              className="mt-2 inline-flex items-center gap-2 text-xl font-normal text-ink underline underline-offset-4 transition hover:opacity-75"
            >
              {SITE.whatsappDisplay}
            </WhatsAppLink>
            <p className="mt-3 flex items-center gap-2 text-sm font-normal text-muted">
              <MapPinIcon className="h-4 w-4 text-ink" />
              {SITE.city} y área metropolitana, {SITE.region}
            </p>
          </div>
        </div>

        <div>
          <div className="rounded-2xl border border-line bg-cream p-6 sm:p-8">
            {state.status === "success" ? (
              <div role="status" aria-live="polite" className="py-4 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-line bg-[rgba(28,28,28,0.03)] text-ink">
                  <CheckIcon className="h-7 w-7" />
                </span>
                <h3 className="mt-6 text-2xl font-semibold leading-tight tracking-[-0.02em] text-ink">
                  Solicitud recibida
                </h3>
                <p className="mx-auto mt-3 max-w-sm text-pretty text-sm font-normal leading-[1.5] text-muted">
                  {state.message}
                </p>
                <div className="mt-7 flex flex-col gap-3">
                  <WhatsAppLink
                    ubicacion="exito_formulario"
                    sourceLabel="formulario enviado"
                    message="Hola, acabo de enviar mi solicitud de cotización y quiero compartir fotos de mi fachada."
                    className="btn-primary w-full py-2.5"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    Enviar fotos por WhatsApp
                  </WhatsAppLink>
                  <a href="#inicio" className="btn-ghost w-full py-2.5">
                    Volver al inicio
                  </a>
                </div>
                <p className="mt-5 flex items-center justify-center gap-2 text-sm font-normal text-muted">
                  <SparkleIcon className="h-4 w-4 text-ink" />
                  Gracias por confiar en lo hecho a mano.
                </p>
              </div>
            ) : (
              <form action={formAction} className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-normal text-ink">
                    Solicitud de cotización
                  </p>
                  <span className="rounded-full border border-line bg-cream px-2.5 py-0.5 text-xs font-normal text-muted">
                    Sin compromiso
                  </span>
                </div>

                {state.status === "error" && state.message ? (
                  <div
                    role="alert"
                    className="rounded-[6px] border border-[#a2402c]/30 bg-[#a2402c]/[0.06] px-4 py-3 text-sm text-[#8c3524]"
                  >
                    {state.message}
                  </div>
                ) : null}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="nombre">Nombre</Label>
                    <input
                      id="nombre"
                      name="nombre"
                      type="text"
                      required
                      autoComplete="name"
                      maxLength={80}
                      defaultValue={values?.nombre ?? ""}
                      placeholder="Tu nombre"
                      className="input-lovable"
                      aria-invalid={Boolean(errors?.nombre)}
                      aria-describedby={errors?.nombre ? "error-nombre" : undefined}
                    />
                    <FieldError id="error-nombre" message={errors?.nombre} />
                  </div>
                  <div>
                    <Label htmlFor="telefono">Teléfono o WhatsApp</Label>
                    <input
                      id="telefono"
                      name="telefono"
                      type="tel"
                      required
                      autoComplete="tel"
                      inputMode="tel"
                      maxLength={25}
                      defaultValue={values?.telefono ?? ""}
                      placeholder="+58 412 000 0000"
                      className="input-lovable"
                      aria-invalid={Boolean(errors?.telefono)}
                      aria-describedby={
                        errors?.telefono ? "error-telefono" : undefined
                      }
                    />
                    <FieldError id="error-telefono" message={errors?.telefono} />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="ubicacion">Ubicación</Label>
                    <input
                      id="ubicacion"
                      name="ubicacion"
                      type="text"
                      required
                      autoComplete="address-level2"
                      maxLength={120}
                      defaultValue={values?.ubicacion ?? ""}
                      placeholder="Ciudad o zona"
                      className="input-lovable"
                      aria-invalid={Boolean(errors?.ubicacion)}
                      aria-describedby={
                        errors?.ubicacion ? "error-ubicacion" : undefined
                      }
                    />
                    <FieldError id="error-ubicacion" message={errors?.ubicacion} />
                  </div>
                  <div>
                    <Label htmlFor="metros_cuadrados" optional>
                      Metros aproximados
                    </Label>
                    <div className="relative">
                      <input
                        id="metros_cuadrados"
                        name="metros_cuadrados"
                        type="text"
                        inputMode="decimal"
                        maxLength={12}
                        defaultValue={values?.metros_cuadrados ?? ""}
                        placeholder="120"
                        className="input-lovable pr-11"
                        aria-invalid={Boolean(errors?.metros_cuadrados)}
                        aria-describedby={
                          errors?.metros_cuadrados
                            ? "error-metros"
                            : "ayuda-metros"
                        }
                      />
                      <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-normal text-muted">
                        m²
                      </span>
                    </div>
                    <p id="ayuda-metros" className="mt-1.5 text-xs font-normal text-muted">
                      Si no estás seguro, lo medimos en la visita.
                    </p>
                    <FieldError
                      id="error-metros"
                      message={errors?.metros_cuadrados}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="mensaje" optional>
                    Mensaje
                  </Label>
                  <textarea
                    id="mensaje"
                    name="mensaje"
                    rows={4}
                    maxLength={1500}
                    defaultValue={values?.mensaje ?? ""}
                    placeholder="Cuéntanos del estado de tu fachada, el color que imaginas o si tienes fotos para compartir."
                    className="input-lovable resize-y"
                    aria-invalid={Boolean(errors?.mensaje)}
                    aria-describedby={errors?.mensaje ? "error-mensaje" : undefined}
                  />
                  <FieldError id="error-mensaje" message={errors?.mensaje} />
                  <p className="mt-2 text-xs font-normal leading-[1.5] text-muted">
                    ¿Tienes fotos? Después de enviar, puedes compartirlas por
                    WhatsApp y las revisamos con gusto.
                  </p>
                </div>

                <div className="hidden" aria-hidden="true">
                  <label htmlFor="empresa">No completar</label>
                  <input id="empresa" name="empresa" type="text" tabIndex={-1} autoComplete="off" />
                </div>

                <button
                  type="submit"
                  disabled={pending}
                  className="btn-primary w-full py-2.5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {pending ? (
                    <>
                      <svg
                        className="h-4 w-4 animate-spin"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden
                      >
                        <circle
                          cx="12"
                          cy="12"
                          r="9"
                          stroke="currentColor"
                          strokeWidth="2"
                          opacity="0.25"
                        />
                        <path
                          d="M21 12a9 9 0 0 0-9-9"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                      Enviando…
                    </>
                  ) : (
                    "Enviar solicitud"
                  )}
                </button>

                <p className="text-center text-xs font-normal leading-[1.5] text-muted">
                  Usamos tus datos solo para contactarte sobre tu cotización. Al
                  enviar aceptas nuestra{" "}
                  <Link
                    href="/privacidad"
                    className="text-ink underline underline-offset-4 transition hover:opacity-75"
                  >
                    política de privacidad
                  </Link>{" "}
                  y que te escribamos por WhatsApp o teléfono.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
