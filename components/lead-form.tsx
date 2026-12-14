"use client";

import Link from "next/link";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { track } from "@vercel/analytics";
import { submitLead } from "@/lib/actions";
import { initialLeadState, type LeadFormState } from "@/lib/lead";
import { SITE } from "@/constants";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { SectionHeading } from "@/components/section-heading";
import {
  CheckIcon,
  ClockIcon,
  MailIcon,
  MapPinIcon,
  SparkleIcon,
  WhatsAppIcon,
} from "@/components/icons";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs font-normal text-danger">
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
  const [dismissedState, setDismissedState] = useState<LeadFormState | null>(
    null,
  );
  const closeRef = useRef<HTMLButtonElement>(null);
  const closePopup = () => setDismissedState(state);

  const popup =
    state.status === "success" && state !== dismissedState
      ? { kind: "success" as const, message: state.message }
      : state.status === "error" && state !== dismissedState
        ? {
            kind: "error" as const,
            message:
              (state.fieldErrors
                ? Object.values(state.fieldErrors).find(Boolean)
                : undefined) ?? state.message,
          }
        : null;
  const popupOpen = Boolean(popup);

  useEffect(() => {
    if (!popupOpen) return;

    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDismissedState(state);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [popupOpen, state]);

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
      <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-28">
        <div>
          <SectionHeading
            eyebrow="Contacto y cotización"
            title="Hablemos de tu fachada."
            description="Déjanos lo básico en el formulario o escríbenos directo por WhatsApp. Coordinamos la visita técnica en Valencia y te damos una cotización por m², clara y sin compromiso."
          />

          <div className="reveal mt-8 grid gap-3 sm:grid-cols-2">
            <WhatsAppLink
              ubicacion="seccion_contacto"
              sourceLabel="sección de contacto"
              className="group flex flex-col gap-3 rounded-xl border border-line bg-cream p-5 transition hover:border-ink/30"
            >
              <span className="flex items-center gap-2 text-xs font-normal text-muted">
                <WhatsAppIcon className="h-4 w-4 text-ink" />
                WhatsApp
              </span>
              <span className="text-lg font-normal leading-tight text-ink">
                {SITE.whatsappDisplay}
              </span>
              <span className="text-xs font-normal text-muted">
                Respuesta más rápida
              </span>
            </WhatsAppLink>

            <a
              href={`mailto:${SITE.email}`}
              className="group flex flex-col gap-3 rounded-xl border border-line bg-cream p-5 transition hover:border-ink/30"
            >
              <span className="flex items-center gap-2 text-xs font-normal text-muted">
                <MailIcon className="h-4 w-4 text-ink" />
                Correo
              </span>
              <span className="break-all text-lg font-normal leading-tight text-ink">
                {SITE.email}
              </span>
              <span className="text-xs font-normal text-muted">
                Consultas y presupuestos
              </span>
            </a>

            <div className="flex flex-col gap-3 rounded-xl border border-line bg-cream p-5">
              <span className="flex items-center gap-2 text-xs font-normal text-muted">
                <MapPinIcon className="h-4 w-4 text-ink" />
                Zona
              </span>
              <span className="text-lg font-normal leading-tight text-ink">
                {SITE.city} y área metropolitana
              </span>
              <span className="text-xs font-normal text-muted">
                {SITE.region}
              </span>
            </div>

            <div className="flex flex-col gap-3 rounded-xl border border-line bg-cream p-5">
              <span className="flex items-center gap-2 text-xs font-normal text-muted">
                <ClockIcon className="h-4 w-4 text-ink" />
                Visita
              </span>
              <span className="text-lg font-normal leading-tight text-ink">
                A tu conveniencia
              </span>
              <span className="text-xs font-normal text-muted">
                Coordinamos día y hora
              </span>
            </div>
          </div>

          <p className="mt-5 flex items-start gap-2 text-sm font-normal leading-[1.5] text-muted">
            <SparkleIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
            ¿Tienes fotos? Envíalas por WhatsApp y las revisamos antes de la
            visita.
          </p>
        </div>

        <div className="reveal d1">
          <div className="rounded-xl border border-line bg-cream p-6 sm:p-8">
            {state.status === "success" ? (
              <div role="status" aria-live="polite" className="py-4 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-line bg-ink/[0.04] text-ink">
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
                    className="rounded-[6px] border border-danger/30 bg-danger/[0.06] px-4 py-3 text-sm text-danger"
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

      {popup ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Cerrar aviso"
            className="modal-backdrop absolute inset-0 cursor-default bg-deep/65 backdrop-blur-sm"
            onClick={closePopup}
          />
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="form-popup-title"
            aria-describedby="form-popup-message"
            className="modal-pop relative w-full max-w-md rounded-[24px] border border-line bg-surface p-6 text-center shadow-[0_40px_90px_-40px_rgba(22,20,15,0.7)] sm:p-8"
          >
            <button
              ref={closeRef}
              type="button"
              onClick={closePopup}
              aria-label="Cerrar"
              className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-line bg-cream text-muted transition hover:border-ink/30 hover:text-ink"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden
              >
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>

            <span
              className={`mx-auto grid h-14 w-14 place-items-center rounded-full border ${
                popup.kind === "success"
                  ? "border-olive/30 bg-olive-soft text-olive"
                  : "border-danger/30 bg-danger/[0.08] text-danger"
              }`}
            >
              {popup.kind === "success" ? (
                <CheckIcon className="h-7 w-7" />
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  className="h-7 w-7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  aria-hidden
                >
                  <path d="M12 8v5" />
                  <circle cx="12" cy="16.5" r="0.6" fill="currentColor" />
                  <circle cx="12" cy="12" r="9" />
                </svg>
              )}
            </span>

            <h3
              id="form-popup-title"
              className="mt-5 text-balance font-display text-2xl font-medium leading-tight tracking-[-0.02em] text-ink"
            >
              {popup.kind === "success"
                ? "Su solicitud fue enviada correctamente"
                : "No se pudo enviar su solicitud"}
            </h3>

            <p
              id="form-popup-message"
              className="mx-auto mt-3 max-w-sm text-pretty text-sm font-normal leading-[1.6] text-muted"
            >
              {popup.kind === "success"
                ? "¡Gracias! Se le responderá con brevedad."
                : popup.message}
            </p>

            {popup.kind === "success" ? (
              <p className="mx-auto mt-2 max-w-sm text-xs font-normal leading-[1.6] text-muted/80">
                {popup.message}
              </p>
            ) : null}

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              {popup.kind === "success" ? (
                <WhatsAppLink
                  ubicacion="exito_formulario_popup"
                  sourceLabel="formulario enviado"
                  message="Hola, acabo de enviar mi solicitud de cotización y quiero compartir fotos de mi fachada."
                  className="btn-primary w-full py-2.5 sm:w-auto"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Enviar fotos
                </WhatsAppLink>
              ) : (
                <WhatsAppLink
                  ubicacion="error_formulario_popup"
                  sourceLabel="error al enviar"
                  className="btn-primary w-full py-2.5 sm:w-auto"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Escribir por WhatsApp
                </WhatsAppLink>
              )}
              <button
                type="button"
                onClick={closePopup}
                className="btn-ghost w-full py-2.5 sm:w-auto"
              >
                {popup.kind === "success" ? "Cerrar" : "Intentar de nuevo"}
              </button>
            </div>

            <p className="mt-4 text-xs font-normal leading-[1.6] text-muted">
              {popup.kind === "success"
                ? "Le escribiremos por WhatsApp para coordinar la visita técnica."
                : "Revisa los datos o escríbenos directamente; te atendemos de inmediato."}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
