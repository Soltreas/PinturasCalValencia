import Link from "next/link";
import { MobileNav } from "@/components/mobile-nav";
import { SITE } from "@/constants";

const NAV_ITEMS = [
  { href: "/#servicios", label: "Servicios" },
  { href: "/#galeria", label: "Antes y después" },
  { href: "/#inspiracion", label: "Inspiración" },
  { href: "/#proceso", label: "Cómo trabajamos" },
  { href: "/#faq", label: "Preguntas" },
];

function BrandMark() {
  return (
    <span className="grid h-8 w-8 place-items-center rounded-[6px] border border-line bg-cream text-ink">
      <svg viewBox="0 0 40 48" className="h-5 w-4" fill="none" aria-hidden>
        <path
          d="M7 44V22a13 13 0 0 1 26 0v22"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path d="M3 44h34" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="20" cy="23" r="4" fill="currentColor" />
      </svg>
    </span>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header sticky top-0 z-50 border-b border-line bg-cream/80 backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-cream/70">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/#inicio"
          className="flex shrink-0 items-center gap-2.5 text-ink transition hover:opacity-80"
          aria-label={`${SITE.name} — inicio`}
        >
          <BrandMark />
          <span className="text-lg font-semibold tracking-[-0.02em] text-ink">
            {SITE.name}
          </span>
        </Link>

        <nav aria-label="Navegación principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rounded-[6px] px-3 py-1.5 text-sm font-normal text-ink transition hover:bg-[rgba(28,28,28,0.04)] active:opacity-80"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link href="/#cotizar" className="btn-primary hidden text-sm sm:inline-flex">
            Cotizar ahora
          </Link>
          <MobileNav items={NAV_ITEMS} />
        </div>
      </div>
    </header>
  );
}
