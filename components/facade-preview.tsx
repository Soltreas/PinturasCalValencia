"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { SectionHeading } from "@/components/section-heading";
import { ArrowRightIcon, CheckIcon, SparkleIcon } from "@/components/icons";

const MAX_DIMENSION = 1600;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

type Status = "idle" | "preparing" | "loading" | "done" | "error";

async function downscale(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(
    1,
    MAX_DIMENSION / Math.max(bitmap.width, bitmap.height),
  );
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("No se pudo preparar la imagen");

  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/jpeg", 0.85);
  });

  if (!blob) throw new Error("No se pudo preparar la imagen");
  return blob;
}

export function FacadePreview() {
  const [original, setOriginal] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const blobRef = useRef<Blob | null>(null);
  const urls = useRef<string[]>([]);
  const runRef = useRef(0);

  useEffect(() => {
    const current = urls.current;
    return () => {
      current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const clearUrls = useCallback(() => {
    urls.current.forEach((url) => URL.revokeObjectURL(url));
    urls.current.length = 0;
  }, []);

  const reset = useCallback(() => {
    runRef.current += 1;
    clearUrls();
    blobRef.current = null;
    setOriginal(null);
    setResult(null);
    setStatus("idle");
    setError(null);
  }, [clearUrls]);

  const handleFile = useCallback(
    async (file: File) => {
      if (!ACCEPTED.includes(file.type)) {
        setStatus("error");
        setError("Formato no admitido. Usa una foto JPG, PNG o WebP.");
        return;
      }

      runRef.current += 1;
      setStatus("preparing");
      setError(null);
      clearUrls();
      blobRef.current = null;
      setOriginal(null);
      setResult(null);

      try {
        const blob = await downscale(file);
        const url = URL.createObjectURL(blob);
        urls.current.push(url);
        blobRef.current = blob;
        setOriginal(url);
        setStatus("idle");
      } catch {
        setStatus("error");
        setError("No pudimos leer la foto. Prueba con otra imagen.");
      }
    },
    [clearUrls],
  );

  const simulate = useCallback(async () => {
    if (!blobRef.current) return;

    const run = (runRef.current += 1);
    setStatus("loading");
    setError(null);

    try {
      const body = new FormData();
      body.append("foto", blobRef.current, "fachada.jpg");

      const response = await fetch("/api/visualizar", {
        method: "POST",
        body,
      });

      if (run !== runRef.current) return;

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(
          payload?.error ?? "No se pudo generar la simulación.",
        );
      }

      const blob = await response.blob();
      if (run !== runRef.current) return;

      const url = URL.createObjectURL(blob);
      urls.current.push(url);
      setResult(url);
      setStatus("done");
      track("fachada_simulada");
    } catch (caught) {
      if (run !== runRef.current) return;

      setStatus("error");
      setError(
        caught instanceof Error
          ? caught.message
          : "No se pudo generar la simulación.",
      );
    }
  }, []);

  const busy = status === "loading" || status === "preparing";

  return (
    <section id="simulador" className="relative bg-cream">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-16 sm:px-8 sm:py-24 lg:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Simulador con IA"
            title={
              <>
                Mira tu fachada en{" "}
                <em className="text-clay">blanco cremoso</em>.
              </>
            }
            description="Sube una foto de tu casa y genera una vista previa de cómo se vería recién pintada a la cal. Es una simulación orientativa: la visita técnica confirma el tono y el estado real del muro."
          />
          <span className="inline-flex w-fit items-center rounded-full border border-line bg-cream px-3 py-1 text-xs font-normal text-muted">
            Beta · generado con IA
          </span>
        </div>

        <div className="reveal mt-12 rounded-xl border border-line bg-surface p-5 sm:p-6">
          {!original ? (
            <label
              onDragOver={(event) => {
                event.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragOver(false);
                const file = event.dataTransfer.files?.[0];
                if (file) void handleFile(file);
              }}
              className={`flex min-h-[320px] cursor-pointer flex-col items-center justify-center gap-4 rounded-xl border border-dashed px-6 py-14 text-center transition ${
                dragOver
                  ? "border-[rgba(28,28,28,0.5)] bg-[rgba(28,28,28,0.03)]"
                  : "border-line hover:border-[rgba(28,28,28,0.4)]"
              }`}
            >
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void handleFile(file);
                  event.target.value = "";
                }}
              />
              <span className="grid h-14 w-14 place-items-center rounded-full border border-line bg-cream text-ink">
                <SparkleIcon className="h-6 w-6" />
              </span>
              {status === "preparing" ? (
                <span className="text-lg text-ink">Preparando tu foto…</span>
              ) : (
                <span className="text-lg text-ink">
                  Sube o arrastra una foto de tu fachada
                </span>
              )}
              <span className="max-w-md text-sm font-normal leading-[1.5] text-muted">
                JPG, PNG o WebP. La foto se envía a Google Gemini solo para
                generar la simulación y no la almacenamos.
              </span>
              <span className="btn-primary mt-1 px-5 py-2.5">
                Elegir foto
              </span>
            </label>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <figure>
                  <div
                    role="img"
                    aria-label="Tu foto"
                    className="aspect-[4/3] rounded-lg border border-line bg-[rgba(28,28,28,0.03)] bg-cover bg-center"
                    style={{ backgroundImage: `url("${original}")` }}
                  />
                  <figcaption className="mt-2 text-xs font-normal text-muted">
                    Tu foto
                  </figcaption>
                </figure>

                <figure>
                  {result ? (
                    <div
                      role="img"
                      aria-label="Simulación de tu fachada pintada"
                      className="aspect-[4/3] rounded-lg border border-line bg-cover bg-center"
                      style={{ backgroundImage: `url("${result}")` }}
                    />
                  ) : (
                    <div className="grid aspect-[4/3] place-items-center rounded-lg border border-dashed border-line bg-[rgba(28,28,28,0.02)] px-6 text-center text-sm font-normal text-muted">
                      {status === "loading" ? (
                        <span className="flex flex-col items-center gap-3">
                          <svg
                            className="h-6 w-6 animate-spin text-ink"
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
                          Generando la simulación… puede tardar unos segundos.
                        </span>
                      ) : (
                        "Aquí verás cómo se ve tu fachada pintada."
                      )}
                    </div>
                  )}
                  <figcaption className="mt-2 text-xs font-normal text-muted">
                    Simulación con IA
                  </figcaption>
                </figure>
              </div>

              {error ? (
                <p
                  role="alert"
                  className="mt-4 rounded-[6px] border border-[#a2402c]/30 bg-[#a2402c]/[0.06] px-4 py-3 text-sm text-[#8c3524]"
                >
                  {error}
                </p>
              ) : null}

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <button
                  type="button"
                  onClick={simulate}
                  disabled={busy}
                  className="btn-primary px-5 py-2.5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === "loading" ? (
                    "Generando…"
                  ) : result ? (
                    "Generar otra vez"
                  ) : (
                    "Simular pintura"
                  )}
                </button>

                {result ? (
                  <>
                    <a
                      href={result}
                      download="fachada-simulacion.jpg"
                      className="btn-ghost px-5 py-2.5"
                    >
                      Descargar
                    </a>
                    <a href="#cotizar" className="btn-ghost px-5 py-2.5">
                      Cotizar esta fachada
                      <ArrowRightIcon className="h-4 w-4" />
                    </a>
                  </>
                ) : null}

                <button
                  type="button"
                  onClick={reset}
                  disabled={busy}
                  className="text-sm font-normal text-muted underline underline-offset-4 transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-60 sm:ml-auto"
                >
                  Otra foto
                </button>
              </div>
            </>
          )}

          {!original && error ? (
            <p
              role="alert"
              className="mt-4 rounded-[6px] border border-[#a2402c]/30 bg-[#a2402c]/[0.06] px-4 py-3 text-sm text-[#8c3524]"
            >
              {error}
            </p>
          ) : null}

          <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-5 text-xs font-normal text-muted">
            <li className="flex items-center gap-2">
              <CheckIcon className="h-4 w-4 text-ink" />
              No almacenamos tu foto
            </li>
            <li className="flex items-center gap-2">
              <CheckIcon className="h-4 w-4 text-ink" />
              Imagen orientativa, no una cotización
            </li>
            <li className="flex items-center gap-2">
              <CheckIcon className="h-4 w-4 text-ink" />
              Lleva marca de agua SynthID de Google
            </li>
          </ul>
        </div>

        <p className="mt-6 max-w-2xl text-sm font-normal leading-[1.5] text-muted">
          La simulación la genera un modelo de imagen de Google Gemini a partir
          de tu foto. El tono puede variar según la luz de la foto y el estado
          del muro; en la visita técnica definimos el acabado exacto.
        </p>
      </div>
    </section>
  );
}
