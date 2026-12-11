"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

type BeforeAfterProps = {
  before: string;
  after: string;
  beforeAlt: string;
  afterAlt: string;
  title: string;
  sizes?: string;
  embedded?: boolean;
  controls?: boolean;
};

const MODES = [
  { label: "Antes", value: 100 },
  { label: "Comparar", value: 50 },
  { label: "Después", value: 0 },
] as const;

const KEY_STEPS: Record<string, number> = {
  ArrowLeft: -2,
  ArrowRight: 2,
  ArrowDown: -2,
  ArrowUp: 2,
  PageDown: -10,
  PageUp: 10,
};

export function BeforeAfter({
  before,
  after,
  beforeAlt,
  afterAlt,
  title,
  sizes = "(min-width: 1200px) 1136px, 92vw",
  embedded = false,
  controls = false,
}: BeforeAfterProps) {
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = useCallback((clientX: number) => {
    const frame = frameRef.current;
    if (!frame) return;

    const rect = frame.getBoundingClientRect();
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, next)));
    setInteracted(true);
  }, []);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    event.preventDefault();
    updateFromClientX(event.clientX);
  };

  const releasePointer = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setPosition(event.key === "Home" ? 0 : 100);
      setInteracted(true);
      return;
    }

    const step = KEY_STEPS[event.key];
    if (!step) return;

    event.preventDefault();
    setPosition((current) => Math.min(100, Math.max(0, current + step)));
    setInteracted(true);
  };

  const setView = (value: number) => {
    setPosition(value);
    setInteracted(true);
  };

  const reset = () => {
    setPosition(50);
    setInteracted(true);
  };

  return (
    <div
      className={
        embedded ? "" : "overflow-hidden rounded-xl border border-line bg-surface"
      }
    >
      <div
        ref={frameRef}
        role="slider"
        tabIndex={0}
        aria-label={`Comparar antes y después: ${title}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(position)}
        aria-valuetext={`${Math.round(position)}% de la foto de antes`}
        aria-orientation="horizontal"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={releasePointer}
        onPointerCancel={releasePointer}
        onKeyDown={handleKeyDown}
        onDoubleClick={reset}
        className={`group relative aspect-[4/3] w-full touch-none select-none overflow-hidden bg-sand outline-none ${
          dragging ? "cursor-grabbing" : "cursor-ew-resize"
        } ${embedded ? "" : "rounded-t-xl"}`}
      >
        <Image
          src={after}
          alt={afterAlt}
          fill
          sizes={sizes}
          quality={85}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015] motion-reduce:transform-none motion-reduce:group-hover:scale-100"
          draggable={false}
        />
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <Image
            src={before}
            alt={beforeAlt}
            fill
            sizes={sizes}
            quality={85}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015] motion-reduce:transform-none motion-reduce:group-hover:scale-100"
            draggable={false}
          />
        </div>

        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-deep/80 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-on-deep backdrop-blur-sm">
          Antes
        </span>
        <span className="pointer-events-none absolute right-3 top-3 rounded-full border border-white/40 bg-cream/90 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-ink backdrop-blur-sm">
          Después
        </span>

        <div
          className="pointer-events-none absolute inset-y-0 z-10"
          style={{ left: `${position}%` }}
        >
          <div className="absolute inset-y-0 -ml-px w-0.5 bg-white shadow-[0_0_0_1px_rgba(27,24,18,0.22),0_0_22px_rgba(0,0,0,0.35)]" />
          <div className="absolute top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/70 bg-surface/95 text-ink shadow-[0_2px_8px_rgba(27,24,18,0.18),0_10px_28px_-12px_rgba(27,24,18,0.55)] backdrop-blur-sm transition duration-200 group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-clay group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-cream">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M9 7 4 12l5 5M15 7l5 5-5 5" />
            </svg>
          </div>
          {dragging ? (
            <span className="absolute -top-10 left-1/2 -translate-x-1/2 rounded-full bg-deep/90 px-2.5 py-1 text-[10px] font-medium tabular-nums text-on-deep backdrop-blur-sm">
              {Math.round(position)}%
            </span>
          ) : null}
        </div>

        <span
          className={`pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-deep/70 px-3 py-1 text-[11px] font-medium text-on-deep/90 backdrop-blur-sm transition-opacity duration-200 ${
            interacted ? "opacity-0 group-hover:opacity-100" : "opacity-100"
          }`}
        >
          Arrastra la línea para comparar
        </span>
      </div>

      {controls ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-3 py-3 sm:px-4">
          <div
            role="group"
            aria-label="Elegir vista de comparación"
            className="inline-flex rounded-lg border border-line bg-cream p-1"
          >
            {MODES.map((mode) => {
              const isActive =
                mode.value === 50
                  ? position === 50
                  : mode.value === 100
                    ? position >= 99
                    : position <= 1;

              return (
                <button
                  key={mode.label}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setView(mode.value)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? "bg-surface text-ink shadow-[inset_0_0_0_1px_var(--color-line)]"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
          <p className="hidden text-xs font-normal text-muted sm:block">
            Arrastra la línea, toca la foto o usa ← →
          </p>
          <button
            type="button"
            onClick={reset}
            className="text-xs font-normal text-muted underline underline-offset-4 transition hover:text-ink"
          >
            Centrar
          </button>
        </div>
      ) : null}
    </div>
  );
}
