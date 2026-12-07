import type { ReactNode } from "react";

type SectionHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "dark",
  className = "",
}: SectionHeadingProps) {
  const isLight = tone === "light";

  return (
    <div
      className={`${align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"} ${className}`}
    >
      <p
        className={`flex items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.28em] ${
          align === "center" ? "justify-center" : ""
        } ${isLight ? "text-sand" : "text-clay"}`}
      >
        <span
          className={`h-px w-8 ${isLight ? "bg-sand/70" : "bg-clay/50"}`}
          aria-hidden
        />
        {eyebrow}
      </p>
      <h2
        className={`mt-5 text-balance text-3xl leading-[1.08] sm:text-4xl lg:text-[2.9rem] ${
          isLight ? "text-cream" : "text-ink"
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`mt-5 text-pretty text-base leading-relaxed sm:text-lg ${
            isLight ? "text-cream/75" : "text-ink-soft"
          }`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
