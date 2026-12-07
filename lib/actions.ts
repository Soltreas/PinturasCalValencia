"use server";

import { getSql } from "@/lib/db";
import type { LeadFormState, LeadFormValues } from "@/lib/lead";

function text(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

function normalizePhone(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

export async function submitLead(
  _previousState: LeadFormState,
  formData: FormData,
): Promise<LeadFormState> {
  // Honeypot: los bots suelen completar todos los campos.
  if (text(formData, "empresa")) {
    return {
      status: "success",
      message: "¡Gracias! Recibimos tu solicitud.",
      submittedAt: Date.now(),
    };
  }

  const nombre = text(formData, "nombre");
  const telefono = normalizePhone(text(formData, "telefono"));
  const ubicacion = text(formData, "ubicacion");
  const mensaje = text(formData, "mensaje");
  const rawMetros = text(formData, "metros_cuadrados");

  const fieldErrors: NonNullable<LeadFormState["fieldErrors"]> = {};

  if (nombre.length < 2) {
    fieldErrors.nombre = "Escribe tu nombre (mínimo 2 caracteres).";
  } else if (nombre.length > 80) {
    fieldErrors.nombre = "El nombre es demasiado largo.";
  }

  const digits = telefono.replace(/\D/g, "");
  if (telefono.length === 0) {
    fieldErrors.telefono = "Déjanos un teléfono o WhatsApp.";
  } else if (digits.length < 7 || telefono.length > 25) {
    fieldErrors.telefono = "Revisa el número: debe tener al menos 7 dígitos.";
  }

  if (ubicacion.length < 2) {
    fieldErrors.ubicacion = "Indica tu zona o ciudad.";
  } else if (ubicacion.length > 120) {
    fieldErrors.ubicacion = "La ubicación es demasiado larga.";
  }

  let metros: string | null = null;
  if (rawMetros.length > 0) {
    const cleaned = rawMetros.replace(/,/g, ".").replace(/[^\d.]/g, "");
    const parsed = Number(cleaned);

    if (!cleaned || Number.isNaN(parsed) || parsed <= 0 || parsed > 1_000_000) {
      fieldErrors.metros_cuadrados =
        "Escribe los metros aproximados (solo números, por ejemplo 120).";
    } else {
      metros = parsed.toFixed(2);
    }
  }

  if (mensaje.length > 1500) {
    fieldErrors.mensaje = "El mensaje es demasiado largo (máximo 1500 caracteres).";
  }

  const values: LeadFormValues = {
    nombre,
    telefono,
    ubicacion,
    metros_cuadrados: rawMetros,
    mensaje,
  };

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "error",
      message: "Revisa los campos marcados y vuelve a intentarlo.",
      fieldErrors,
      values,
    };
  }

  try {
    const sql = getSql();

    await sql`
      INSERT INTO leads (nombre, telefono, ubicacion, metros_cuadrados, mensaje)
      VALUES (${nombre}, ${telefono}, ${ubicacion}, ${metros}, ${mensaje || null})
    `;

    const firstName = nombre.split(" ")[0];

    return {
      status: "success",
      message: `¡Gracias, ${firstName}! Recibimos tu solicitud. Te contactaremos por WhatsApp para coordinar la visita técnica y tu cotización por m².`,
      submittedAt: Date.now(),
    };
  } catch (error) {
    console.error(
      "No se pudo guardar el lead en Neon:",
      error instanceof Error ? error.message : "error desconocido",
    );

    return {
      status: "error",
      message:
        "No pudimos guardar tu solicitud en este momento. Escríbenos por WhatsApp y te atendemos de inmediato.",
      values,
    };
  }
}
