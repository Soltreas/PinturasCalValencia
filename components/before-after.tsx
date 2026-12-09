"use client";

import Image from "next/image";
import { useState } from "react";

type BeforeAfterProps = {
  before: string;
  after: string;
  beforeAlt: string;
  afterAlt: string;
  title: string;
  embedded?: boolean;
};

export function BeforeAfter({
  before,
  after,
  beforeAlt,
  afterAlt,
  title,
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
        sizes="(min-width: 1200px) 1136px, 92vw"
        quality={85}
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
          sizes="(min-width: 1200px) 1136px, 92vw"
          quality={85}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transform-none motion-reduce:group-hover:scale-100"
          draggable={false}
        />
      </div>

      <div
        className="pointer-events-none absolute inset-y-0 z-10"
        style={{ left: `${position}%` }}
      >
        <div className="absolute inset-y-0 -ml-px w-0.5 bg-offwhite shadow-[0_0_10px_rgba(0,0,0,0.25)]" />
        <div className="absolute top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-line bg-cream text-ink shadow-inset transition group-focus-within:shadow-focus">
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

      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-ink/85 px-3 py-1 text-xs font-normal text-offwhite backdrop-blur-sm">
        Antes
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full border border-line bg-cream/90 px-3 py-1 text-xs font-normal text-ink backdrop-blur-sm">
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
