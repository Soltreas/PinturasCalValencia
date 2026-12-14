import { SITE } from "@/constants";

type BrandLockupProps = {
  tone?: "light" | "dark" | "band";
  size?: "sm" | "md";
  className?: string;
};

const NAME_PARTS = SITE.name.split(" ");
const NAME_LAST = NAME_PARTS.pop() ?? "";
const NAME_FIRST = NAME_PARTS.join(" ");

export function BrandLockup({
  tone = "light",
  size = "sm",
  className = "",
}: BrandLockupProps) {
  const isDark = tone === "dark";
  const isBand = tone === "band";
  const isLarge = size === "md";

  return (
    <span className={`group/brand flex items-center gap-2.5 ${className}`}>
      <span
        className={`relative grid shrink-0 place-items-center overflow-hidden border transition-colors duration-300 ${
          isLarge ? "h-12 w-12 rounded-[15px]" : "h-9 w-9 rounded-[11px]"
        } ${
          isBand
            ? "border-on-band/15 bg-on-band/[0.06] text-on-band group-hover/brand:border-clay/40 dark:group-hover/brand:border-ocre/40"
            : isDark
              ? "border-white/15 bg-white/[0.06] text-on-deep group-hover/brand:border-ocre/40"
              : "border-line bg-gradient-to-br from-surface via-cream to-sand text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_6px_16px_-12px_rgba(27,24,18,0.55)] group-hover/brand:border-clay/40"
        }`}
      >
        <span
          aria-hidden
          className={`absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t to-transparent ${
            isBand ? "from-on-band/[0.04]" : isDark ? "from-white/[0.04]" : "from-clay/[0.08]"
          }`}
        />
        <svg
          viewBox="0 0 40 48"
          className={isLarge ? "relative h-7 w-6" : "relative h-5 w-4"}
          fill="none"
          aria-hidden
        >
          <path
            d="M7 44V22a13 13 0 0 1 26 0v22"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M3 44h34"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle
            cx="20"
            cy="23"
            r="4"
            className={isBand ? "fill-clay dark:fill-ocre" : isDark ? "fill-ocre" : "fill-clay"}
          />
        </svg>
        <span
          aria-hidden
          className={`absolute right-1.5 top-1.5 h-1 w-1 rounded-full ${
            isBand ? "bg-clay dark:bg-ocre" : isDark ? "bg-ocre" : "bg-clay"
          }`}
        />
      </span>

      <span className="flex min-w-0 flex-col justify-center">
        <span
          className={`font-display font-medium leading-none tracking-[-0.035em] ${
            isLarge ? "text-[1.6rem]" : "text-[1.28rem]"
          } ${isBand ? "text-on-band" : isDark ? "text-on-deep" : "text-ink"}`}
        >
          {NAME_FIRST}{" "}
          <em
            className={`italic ${isLarge ? "font-[450]" : "font-[450]"} ${
              isBand ? "text-clay dark:text-ocre" : isDark ? "text-ocre" : "text-clay"
            }`}
          >
            {NAME_LAST}
          </em>
        </span>

        <span
          className={`mt-1.5 truncate ${
            isLarge ? "kicker-sm" : "kicker-sm hidden sm:block"
          } ${isBand ? "text-on-band/45" : isDark ? "text-on-deep/45" : "text-muted"}`}
        >
          Pintura a la cal · Valencia
        </span>
      </span>
    </span>
  );
}
