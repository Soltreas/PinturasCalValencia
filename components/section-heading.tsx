import type { ReactNode } from "react";

type SectionHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className = "",
}: SectionHeadingProps) {
  return (
    <div
      className={`reveal ${align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"} ${className}`}
    >
      <p
        className={`inline-flex items-center rounded-full border border-line bg-surface px-3 py-1 text-xs font-normal text-muted ${
          align === "center" ? "justify-center" : ""
        }`}
      >
        {eyebrow}
      </p>
      <h2 className="mt-5 text-balance text-3xl font-semibold leading-[1.06] tracking-[-0.025em] text-ink sm:text-4xl lg:text-[3rem]">
        {title}
      </h2>
      {description ? (
        <p className="mt-5 text-pretty text-base font-normal leading-[1.38] text-muted sm:text-lg">
          {description}
        </p>
      ) : null}
    </div>
  );
}
