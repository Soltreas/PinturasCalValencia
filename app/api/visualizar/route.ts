import { GoogleGenAI } from "@google/genai";

export const maxDuration = 60;

const MODEL = process.env.GEMINI_IMAGE_MODEL ?? "gemini-nano-banana-3";
const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const PROMPT = `Edita esta fotografía como una simulación realista de pintura a la cal.
Repinta únicamente las superficies de muro y fachada exteriores con un blanco cremoso cálido,
mate y de textura sedosa ligeramente irregular, propio de la pintura a la cal.
Conserva exactamente el encuadre, la perspectiva, la luz, las sombras, el cielo, la vegetación,
el suelo, las puertas, las ventanas, las rejas y todos los objetos de la escena.
No cambies la arquitectura ni añadas elementos. No incluyas personas, texto, logos ni marcas de agua.
El resultado debe parecer una fotografía real de la misma casa recién pintada, no un render 3D.`;

let client: GoogleGenAI | undefined;

function getClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  client ??= new GoogleGenAI({ apiKey });
  return client;
}

const hits = new Map<string, { count: number; resetAt: number }>();
const LIMIT = 5;
const WINDOW_MS = 10 * 60 * 1000;

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = hits.get(key);

  if (!entry || now > entry.resetAt) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }

  if (entry.count >= LIMIT) return true;

  entry.count += 1;
  return false;
}

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const ai = getClient();
  if (!ai) {
    return jsonError(
      "El simulador no está configurado. Falta GEMINI_API_KEY.",
      503,
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError("No pudimos leer la imagen enviada.", 400);
  }

  const file = form.get("foto");
  if (!(file instanceof File)) {
    return jsonError("Adjunta una foto de tu fachada.", 400);
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return jsonError("Formato no admitido. Usa JPG, PNG o WebP.", 415);
  }

  if (file.size > MAX_BYTES) {
    return jsonError("La foto es demasiado grande. Usa una de menos de 4 MB.", 413);
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (ip && isRateLimited(ip)) {
    return jsonError(
      "Has hecho varias simulaciones seguidas. Espera unos minutos o escríbenos por WhatsApp.",
      429,
    );
  }

  try {
    const data = Buffer.from(await file.arrayBuffer()).toString("base64");

    const interaction = await ai.interactions.create({
      model: MODEL,
      input: [
        { type: "image", mime_type: file.type, data },
        { type: "text", text: PROMPT },
      ],
    });

    const image = interaction.output_image;
    if (!image?.data) {
      return jsonError("No se pudo generar la simulación. Inténtalo de nuevo.", 502);
    }

    const bytes = new Uint8Array(Buffer.from(image.data, "base64"));

    return new Response(bytes, {
      headers: {
        "Content-Type": image.mime_type ?? "image/jpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error(
      "Gemini no pudo editar la foto:",
      error instanceof Error ? error.message : "error desconocido",
    );

    const status =
      typeof error === "object" && error !== null && "status" in error
        ? (error as { status?: number }).status
        : undefined;

    if (status === 429) {
      return jsonError(
        "El simulador alcanzó su límite de uso por hoy. Escríbenos por WhatsApp y con gusto te ayudamos.",
        429,
      );
    }

    if (status === 401 || status === 403) {
      return jsonError(
        "El simulador no está disponible en este momento. Escríbenos por WhatsApp y te atendemos.",
        503,
      );
    }

    return jsonError(
      "La simulación falló en este momento. Inténtalo de nuevo o escríbenos por WhatsApp.",
      502,
    );
  }
}
