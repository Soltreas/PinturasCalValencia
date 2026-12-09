"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
    <span className="grid h-8 w-8 place-items-center rounded-[6px] border border-line bg-surface text-ink">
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
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState("");
  const lastY = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let frame = 0;

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!window.matchMedia("(min-width: 1024px)").matches) {
          setHidden(false);
          return;
        }

        const y = window.scrollY;
        setHidden(y > 96 && y > lastY.current);
        lastY.current = y;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const ids = NAV_ITEMS.map((item) => item.href.split("#")[1]).filter(
      Boolean,
    );
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => Boolean(element));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.25, 0.5, 1] },
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <header
      onFocus={() => setHidden(false)}
      className={`site-header sticky top-0 z-50 border-b border-line bg-cream/80 backdrop-blur-xl backdrop-saturate-150 transition-transform duration-300 ease-out supports-[backdrop-filter]:bg-cream/70 ${
        hidden ? "-translate-y-full" : "translate-y-0"
      }`}
    >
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
            {NAV_ITEMS.map((item) => {
              const id = item.href.split("#")[1];
              const isActive = active === id;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? "location" : undefined}
                    className={`relative rounded-[6px] px-3 py-1.5 text-sm font-normal transition-colors duration-200 hover:bg-[rgba(28,28,28,0.04)] active:opacity-80 ${
                      isActive ? "text-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    {item.label}
                    <span
                      aria-hidden
                      className={`absolute inset-x-3 -bottom-0.5 h-px origin-left bg-clay transition-transform duration-300 ease-out ${
                        isActive ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </Link>
                </li>
              );
            })}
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
