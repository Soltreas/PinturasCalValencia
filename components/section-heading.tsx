import type { ReactNode } from "react";

type SectionHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "light" | "band";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  className = "",
}: SectionHeadingProps) {
  const isBand = tone === "band";

  return (
    <div
      className={`reveal ${align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"} ${className}`}
    >
      <p
        className={`kicker inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 ${
          isBand
            ? "border-on-band/15 bg-on-band/[0.06] text-on-band/75"
            : "border-line bg-surface text-muted"
        } ${align === "center" ? "justify-center" : ""}`}
      >
        <span
          aria-hidden
          className={`h-1 w-1 rounded-full ${isBand ? "bg-ocre" : "bg-clay"}`}
        />
        {eyebrow}
      </p>
      <h2
        className={`mt-6 text-balance font-display text-[2.05rem] font-medium leading-[1.04] tracking-[-0.035em] sm:text-[2.65rem] lg:text-[3.05rem] ${
          isBand ? "text-on-band" : "text-ink"
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`mt-5 max-w-xl text-pretty text-[1.0625rem] font-normal leading-[1.65] ${
            align === "center" ? "mx-auto" : ""
          } ${isBand ? "text-on-band/70" : "text-muted"}`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
