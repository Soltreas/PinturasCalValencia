"use client";

import Image from "next/image";
import { useState } from "react";

type BeforeAfterProps = {
  before: string;
  after: string;
  beforeAlt: string;
  afterAlt: string;
  title: string;
  sizes?: string;
  embedded?: boolean;
};

export function BeforeAfter({
  before,
  after,
  beforeAlt,
  afterAlt,
  title,
  sizes = "(min-width: 1200px) 1136px, 92vw",
  embedded = false,
}: BeforeAfterProps) {
  const [position, setPosition] = useState(50);

  return (
    <div
      className={`group relative aspect-[4/3] select-none overflow-hidden bg-sand ${
        embedded ? "" : "rounded-xl border border-line"
      }`}
    >
      <Image
        src={after}
        alt={afterAlt}
        fill
        sizes={sizes}
        quality={88}
        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transform-none motion-reduce:group-hover:scale-100"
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
          quality={88}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transform-none motion-reduce:group-hover:scale-100"
          draggable={false}
        />
      </div>

      <div
        className="pointer-events-none absolute inset-y-0 z-10"
        style={{ left: `${position}%` }}
      >
        <div className="absolute inset-y-0 -ml-px w-0.5 bg-offwhite shadow-[0_0_12px_rgba(0,0,0,0.35)]" />
        <div className="absolute top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-ink/15 bg-surface/95 text-ink shadow-[0_2px_8px_rgba(27,24,18,0.18)] backdrop-blur-sm transition duration-200 group-hover:scale-105 group-focus-within:shadow-focus">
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
      </div>

      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-deep/85 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-on-deep backdrop-blur-sm">
        Antes
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full border border-white/40 bg-cream/90 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-ink backdrop-blur-sm">
        Después
      </span>
      <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-deep/70 px-3 py-1 text-[11px] font-medium text-on-deep/90 opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
        Desliza para comparar
      </span>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        aria-label={`Comparar antes y después: ${title}`}
        className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
