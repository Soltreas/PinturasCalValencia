"use client";

import Image from "next/image";
import { useState } from "react";

type BeforeAfterProps = {
  before: string;
  after: string;
  beforeAlt: string;
  afterAlt: string;
  title: string;
};

export function BeforeAfter({
  before,
  after,
  beforeAlt,
  afterAlt,
  title,
}: BeforeAfterProps) {
  const [position, setPosition] = useState(50);

  return (
    <div className="group relative aspect-[4/3] select-none overflow-hidden rounded-[1.8rem] border border-line bg-sand shadow-soft">
      <Image
        src={after}
        alt={afterAlt}
        fill
        sizes="(min-width: 1024px) 60vw, 92vw"
        className="object-cover"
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
          sizes="(min-width: 1024px) 60vw, 92vw"
          className="object-cover"
          draggable={false}
        />
      </div>

      <div
        className="pointer-events-none absolute inset-y-0 z-10"
        style={{ left: `${position}%` }}
      >
        <div className="absolute inset-y-0 -ml-px w-0.5 bg-cream/95 shadow-[0_0_12px_rgba(0,0,0,0.35)]" />
        <div className="absolute top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-cream/70 bg-cream text-ink shadow-lift transition group-focus-within:ring-4 group-focus-within:ring-clay/40">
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

      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-ink/70 px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-cream backdrop-blur">
        Antes
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-cream/85 px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-ink backdrop-blur">
        Después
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
