import Link from "next/link";
import { MobileNav } from "@/components/mobile-nav";
import { SITE } from "@/constants";

const NAV_ITEMS = [
  { href: "/#que-es", label: "La pintura" },
  { href: "/#beneficios", label: "Beneficios" },
  { href: "/#galeria", label: "Antes y después" },
  { href: "/#proceso", label: "Cómo trabajamos" },
  { href: "/#faq", label: "Preguntas" },
];

function BrandMark() {
  return (
    <span className="grid h-10 w-10 place-items-center rounded-full border border-clay/30 bg-clay/[0.06] text-clay">
      <svg viewBox="0 0 40 48" className="h-6 w-5" fill="none" aria-hidden>
        <path
          d="M7 44V22a13 13 0 0 1 26 0v22"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path d="M3 44h34" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="20" cy="23" r="4.4" fill="currentColor" opacity="0.85" />
      </svg>
    </span>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/#inicio"
          className="group flex shrink-0 items-center gap-3"
          aria-label={`${SITE.name} — inicio`}
        >
          <BrandMark />
          <span className="flex flex-col">
            <span className="font-display text-[1.35rem] leading-none tracking-tight text-ink">
              {SITE.name}
            </span>
            <span className="mt-1 text-[0.55rem] font-semibold uppercase tracking-[0.3em] text-ink-soft">
              Pintura a la cal
            </span>
          </span>
        </Link>

        <nav aria-label="Navegación principal" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-[0.82rem] font-medium tracking-wide text-ink-soft transition hover:text-clay"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/#cotizar"
            className="hidden items-center justify-center rounded-full bg-clay px-5 py-2.5 text-[0.82rem] font-semibold tracking-wide text-cream shadow-sm transition hover:bg-clay-dark sm:inline-flex"
          >
            Cotizar ahora
          </Link>
          <MobileNav items={NAV_ITEMS} />
        </div>
      </div>
    </header>
  );
}
