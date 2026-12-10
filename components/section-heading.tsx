import type { ReactNode } from "react";

type SectionHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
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
  const isDark = tone === "dark";

  return (
    <div
      className={`reveal ${align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"} ${className}`}
    >
      <p
        className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] ${
          isDark
            ? "border-white/15 bg-white/[0.06] text-on-deep/70"
            : "border-line bg-surface text-muted"
        } ${align === "center" ? "justify-center" : ""}`}
      >
        {eyebrow}
      </p>
      <h2
        className={`mt-5 text-balance text-[2rem] font-medium leading-[1.08] tracking-[-0.03em] sm:text-[2.5rem] lg:text-[2.9rem] ${
          isDark ? "text-on-deep" : "text-ink"
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`mt-5 text-pretty text-base font-normal leading-[1.6] sm:text-[1.0625rem] ${
            isDark ? "text-on-deep/70" : "text-muted"
          }`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
