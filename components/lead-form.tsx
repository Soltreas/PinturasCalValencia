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

const fieldClass =
  "w-full rounded-xl border border-line bg-cream px-4 py-3 text-sm text-ink shadow-sm outline-none transition placeholder:text-ink-soft/55 focus:border-clay focus:ring-2 focus:ring-clay/20";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-[#a2402c]">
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
      className="mb-2 flex items-baseline justify-between gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ink-soft"
    >
      <span>{children}</span>
      {optional ? (
        <span className="text-[0.58rem] font-medium normal-case tracking-normal text-ink-soft/70">
          opcional
        </span>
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
    <section id="cotizar" className="relative overflow-hidden bg-cream">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 bottom-0 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(201,154,91,0.16),transparent_66%)]"
      />

      <div className="relative mx-auto grid w-full max-w-7xl gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-28">
        <div>
          <p className="flex items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.28em] text-clay">
            <span className="h-px w-8 bg-clay/50" aria-hidden />
            Cotiza tu fachada
          </p>
          <h2 className="mt-5 text-balance text-3xl leading-[1.08] text-ink sm:text-4xl lg:text-[2.9rem]">
            Cuéntanos de tu casa
            <span className="italic text-clay"> y te escribimos.</span>
          </h2>
          <p className="mt-5 max-w-lg text-pretty text-base leading-relaxed text-ink-soft">
            Déjanos lo básico y te contactamos por WhatsApp para coordinar la
            visita técnica. Sin compromiso y sin precios sorpresa: primero
            medimos, luego cotizamos por m².
          </p>

          <ul className="mt-8 space-y-3.5">
            {[
              "Te respondemos por WhatsApp",
              "Coordinamos la visita técnica en Valencia",
              "Recibes tu cotización por m², clara y conversada",
            ].map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 text-sm font-medium text-ink"
              >
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-olive/10 text-olive">
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-9 rounded-2xl border border-line bg-cream-deep/60 p-5">
            <p className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-clay">
              <WhatsAppIcon className="h-4 w-4" />
              ¿Prefieres hablar ya?
            </p>
            <WhatsAppLink
              ubicacion="seccion_cotizacion"
              sourceLabel="sección de cotización"
              className="mt-2 inline-flex items-center gap-2 font-display text-xl text-ink transition hover:text-clay"
            >
              {SITE.whatsappDisplay}
            </WhatsAppLink>
            <p className="mt-3 flex items-center gap-2 text-xs text-ink-soft">
              <MapPinIcon className="h-4 w-4 text-clay" />
              {SITE.city} y área metropolitana, {SITE.region}
            </p>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-2 -z-10 rounded-[2rem] border border-clay/15" aria-hidden />
          <div className="rounded-[1.8rem] border border-line bg-cream p-6 shadow-soft sm:p-8">
            {state.status === "success" ? (
              <div role="status" aria-live="polite" className="py-2 text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-olive/12 text-olive">
                  <CheckIcon className="h-8 w-8" />
                </span>
                <h3 className="mt-6 text-3xl leading-tight text-ink">
                  Solicitud recibida
                </h3>
                <p className="mx-auto mt-3 max-w-sm text-pretty text-sm leading-relaxed text-ink-soft">
                  {state.message}
                </p>
                <div className="mt-7 flex flex-col gap-3">
                  <WhatsAppLink
                    ubicacion="exito_formulario"
                    sourceLabel="formulario enviado"
                    message="Hola, acabo de enviar mi solicitud de cotización y quiero compartir fotos de mi fachada."
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-whatsapp px-6 py-3.5 text-sm font-semibold text-cream transition hover:bg-whatsapp-dark"
                  >
                    <WhatsAppIcon className="h-5 w-5" />
                    Enviar fotos por WhatsApp
                  </WhatsAppLink>
                  <a
                    href="#inicio"
                    className="inline-flex items-center justify-center rounded-full border border-line px-6 py-3.5 text-sm font-semibold text-ink transition hover:border-clay hover:text-clay"
                  >
                    Volver al inicio
                  </a>
                </div>
                <p className="mt-5 flex items-center justify-center gap-2 text-xs text-ink-soft">
                  <SparkleIcon className="h-4 w-4 text-clay" />
                  Gracias por confiar en lo hecho a mano.
                </p>
              </div>
            ) : (
              <form action={formAction} className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-clay">
                    Solicitud de cotización
                  </p>
                  <span className="rounded-full bg-olive/10 px-2.5 py-1 text-[0.55rem] font-semibold uppercase tracking-[0.14em] text-olive">
                    Sin compromiso
                  </span>
                </div>

                {state.status === "error" && state.message ? (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#a2402c]/25 bg-[#a2402c]/[0.06] px-4 py-3 text-sm text-[#8c3524]"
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
                      className={fieldClass}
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
                      className={fieldClass}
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
                      className={fieldClass}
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
                        className={`${fieldClass} pr-11`}
                        aria-invalid={Boolean(errors?.metros_cuadrados)}
                        aria-describedby={
                          errors?.metros_cuadrados
                            ? "error-metros"
                            : "ayuda-metros"
                        }
                      />
                      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-ink-soft">
                        m²
                      </span>
                    </div>
                    <p id="ayuda-metros" className="mt-1.5 text-xs text-ink-soft/80">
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
                    className={`${fieldClass} resize-y`}
                    aria-invalid={Boolean(errors?.mensaje)}
                    aria-describedby={errors?.mensaje ? "error-mensaje" : undefined}
                  />
                  <FieldError id="error-mensaje" message={errors?.mensaje} />
                  <p className="mt-2 text-xs leading-relaxed text-ink-soft/80">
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
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-clay px-6 py-4 text-sm font-semibold tracking-wide text-cream shadow-soft transition hover:bg-clay-dark disabled:cursor-not-allowed disabled:opacity-70"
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

                <p className="text-center text-[0.68rem] leading-relaxed text-ink-soft/80">
                  Usamos tus datos solo para contactarte sobre tu cotización. Al
                  enviar aceptas nuestra{" "}
                  <Link
                    href="/privacidad"
                    className="underline decoration-clay/40 underline-offset-2 transition hover:text-clay"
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
