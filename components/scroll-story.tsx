"use client";

import { useEffect, useRef, useState } from "react";
import type { VillaSceneHandle } from "@/lib/villa-scene";
import { ArrowDownIcon, ArrowRightIcon } from "@/components/icons";

const PHASES = [
  {
    step: "01",
    label: "El muro original",
    title: "Todo muro guarda un blanco esperando.",
    body: "Una fachada desgastada por el sol y la lluvia no necesita perder su carácter. Necesita una nueva capa de vida.",
    start: 0,
  },
  {
    step: "02",
    label: "Preparación",
    title: "Primero se escucha la pared.",
    body: "Limpiamos, revisamos y preparamos la superficie para que la cal se asiente con firmeza. Un buen acabado empieza por un muro que respira.",
    start: 0.22,
  },
  {
    step: "03",
    label: "La cal sube",
    title: "Cal, arena cernida y polvo de mármol.",
    body: "Nuestra fórmula se aplica a mano, capa por capa, hasta cubrir cada rincón con un blanco cremoso de textura sedosa.",
    start: 0.46,
  },
  {
    step: "04",
    label: "Villa terminada",
    title: "Un blanco con alma de villa.",
    body: "El resultado: una fachada renovada, cálida y natural, con el aire de las villas mediterráneas. Tu casa, lista para lucir de nuevo.",
    start: 0.78,
  },
] as const;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

function phaseForProgress(progress: number) {
  if (progress < 0.22) return 0;
  if (progress < 0.46) return 1;
  if (progress < 0.78) return 2;
  return 3;
}

export function ScrollStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState(0);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const mount = mountRef.current;
    if (!section || !mount) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const canvas = document.createElement("canvas");
    canvas.className = "block h-full w-full";
    canvas.setAttribute("role", "img");
    canvas.setAttribute(
      "aria-label",
      "Ilustración 3D de una villa mediterránea: la cámara se aleja de un muro envejecido mientras la pintura a la cal lo transforma en blanco",
    );
    mount.appendChild(canvas);

    let cancelled = false;
    let scene: VillaSceneHandle | null = null;
    let frame = 0;
    let visible = true;
    let previousTime = performance.now();
    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;

    const computeProgress = () => {
      const rect = section.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      if (travel <= 0) return 0;
      return clamp01(-rect.top / travel);
    };

    const syncOverlay = (progress: number) => {
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }
      const next = phaseForProgress(progress);
      setPhase((previousPhase) =>
        previousPhase === next ? previousPhase : next,
      );
    };

    const onScroll = () => {
      if (reducedMotion || !scene) return;
      const progress = computeProgress();
      scene.setProgress(progress);
      syncOverlay(progress);
    };

    const onResize = () => {
      if (!scene) return;
      scene.resize();
      if (reducedMotion) scene.render();
    };

    void (async () => {
      try {
        const { createVillaScene } = await import("@/lib/villa-scene");
        if (cancelled) return;

        scene = createVillaScene(canvas, { reducedMotion });
        scene.resize();

        if (reducedMotion) {
          scene.setProgress(1, true);
          scene.render();
        } else {
          const initial = computeProgress();
          scene.setProgress(initial, true);
          scene.render();
          requestAnimationFrame(() => {
            if (!cancelled) syncOverlay(computeProgress());
          });
        }
        if (!cancelled) setReady(true);

        intersectionObserver = new IntersectionObserver(
          (entries) => {
            visible = entries.some((entry) => entry.isIntersecting);
          },
          { threshold: 0.01 },
        );
        intersectionObserver.observe(section);

        if (typeof ResizeObserver !== "undefined") {
          resizeObserver = new ResizeObserver(onResize);
          resizeObserver.observe(mount);
        }

        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onResize, { passive: true });

        if (!reducedMotion) {
          const loop = (now: number) => {
            frame = requestAnimationFrame(loop);
            const delta = Math.min(0.05, (now - previousTime) / 1000);
            previousTime = now;
            if (visible) scene?.advance(delta);
          };
          frame = requestAnimationFrame(loop);
        }
      } catch (error) {
        console.error("No se pudo iniciar la historia 3D", error);
        canvas.remove();
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      scene?.dispose();
      canvas.remove();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="historia"
      aria-labelledby="historia-titulo"
      className="relative isolate h-[360vh] bg-cream md:h-[420vh] motion-reduce:h-auto"
    >
      <h2 id="historia-titulo" className="sr-only">
        Cómo renace una fachada con pintura a la cal
      </h2>

      <div className="story-stage sticky top-0 overflow-hidden motion-reduce:relative">
        <div className="story-sky absolute inset-0 motion-reduce:relative motion-reduce:h-[58vh]">
          <div
            ref={mountRef}
            className="absolute inset-0 motion-reduce:relative motion-reduce:h-full"
          />
          {failed && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/images/inspiracion-villa-mediterranea.jpg"
              alt="Villa mediterránea con fachada encalada"
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          {!ready && !failed && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center motion-reduce:hidden">
              <span className="glass-card kicker-sm rounded-full px-4 py-2 text-on-deep">
                Cargando historia 3D…
              </span>
            </div>
          )}
        </div>

        <div
          aria-hidden
          className="story-scrim pointer-events-none absolute inset-0 motion-reduce:hidden"
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 px-5 pt-20 sm:px-8 sm:pt-24 lg:px-12 motion-reduce:hidden">
          <span className="glass-card kicker-sm inline-flex items-center gap-2 rounded-full px-3.5 py-2">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-ocre" />
            Historia en 3D
          </span>
          <span
            className={`glass-card kicker-sm inline-flex items-center gap-2 rounded-full px-3.5 py-2 transition-all duration-500 ${
              phase === 0
                ? "translate-y-0 opacity-100"
                : "-translate-y-1 opacity-0"
            }`}
          >
            <span className="sm:hidden">Desliza</span>
            <span className="hidden sm:inline">
              Desliza para alejarte y verla renacer
            </span>
            <ArrowDownIcon className="h-3.5 w-3.5" />
          </span>
        </div>

        <div
          aria-hidden
          className="pointer-events-none absolute right-8 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-end gap-3 rounded-full border border-white/10 bg-deep/40 px-3.5 py-4 backdrop-blur-md lg:flex motion-reduce:hidden"
        >
          {PHASES.map((item, index) => (
            <div key={item.step} className="flex items-center gap-2.5">
              <span
                className={`kicker-sm transition-colors duration-500 ${
                  index === phase ? "text-on-deep" : "text-on-deep/70"
                }`}
              >
                {item.step}
              </span>
              <span
                className={`h-[2px] rounded-full transition-all duration-500 ${
                  index === phase
                    ? "w-8 bg-ocre"
                    : index < phase
                      ? "w-5 bg-on-deep/70"
                      : "w-2.5 bg-on-deep/30"
                }`}
              />
            </div>
          ))}
        </div>

        <div className="absolute inset-x-0 bottom-0 z-10 px-5 pb-20 sm:px-8 sm:pb-16 lg:px-12 lg:pb-20 motion-reduce:hidden">
          <div className="grid max-w-3xl">
            {PHASES.map((item, index) => {
              const active = index === phase;
              const isFinal = index === PHASES.length - 1;
              return (
                <div
                  key={item.step}
                  className={`col-start-1 row-start-1 transition-all duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] ${
                    active
                      ? "translate-y-0 opacity-100"
                      : "pointer-events-none translate-y-5 opacity-0"
                  }`}
                >
                  <p className="kicker-sm text-[#f4d3a4] drop-shadow-[0_1px_6px_rgba(15,13,10,0.55)]">
                    {item.step} / {String(PHASES.length).padStart(2, "0")} ·{" "}
                    {item.label}
                  </p>
                  <h3 className="mt-4 text-balance font-display text-[clamp(2.05rem,5vw,4rem)] font-medium leading-[0.98] tracking-[-0.035em] text-on-deep drop-shadow-[0_2px_18px_rgba(15,13,10,0.32)]">
                    {item.title}
                  </h3>
                  <p className="mt-4 max-w-xl text-pretty text-sm leading-[1.7] text-on-deep/80 sm:text-base">
                    {item.body}
                  </p>
                  {isFinal && (
                    <div
                      className={`mt-6 flex flex-wrap items-center gap-3 transition-opacity duration-500 ${
                        active
                          ? "pointer-events-auto opacity-100"
                          : "pointer-events-none opacity-0"
                      }`}
                    >
                      <a
                        href="#cotizar"
                        tabIndex={active ? 0 : -1}
                        className="btn-primary group px-5 py-2.5 text-sm"
                      >
                        Cotizar mi fachada
                        <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1" />
                      </a>
                      <a
                        href="#galeria"
                        tabIndex={active ? 0 : -1}
                        className="glass-card inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-on-deep transition hover:opacity-90"
                      >
                        Ver antes y después
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 z-10 h-[3px] bg-on-deep/20 motion-reduce:hidden"
        >
          <span
            ref={progressRef}
            className="block h-full origin-left bg-ocre"
            style={{ transform: "scaleX(0)" }}
          />
        </div>

        <div className="hidden bg-cream px-5 py-12 text-ink motion-reduce:block sm:px-8">
          <ol className="mx-auto grid max-w-4xl gap-8 sm:grid-cols-2">
            {PHASES.map((item) => (
              <li key={item.step}>
                <p className="kicker-sm text-clay">
                  {item.step} · {item.label}
                </p>
                <h3 className="mt-3 font-display text-2xl font-medium leading-tight tracking-[-0.02em] text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-[1.7] text-muted">
                  {item.body}
                </p>
              </li>
            ))}
          </ol>
          <div className="mx-auto mt-8 flex max-w-4xl">
            <a href="#cotizar" className="btn-primary px-5 py-2.5 text-sm">
              Cotizar mi fachada
              <ArrowRightIcon className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
