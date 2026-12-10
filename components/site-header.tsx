"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MobileNav } from "@/components/mobile-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { ArrowRightIcon } from "@/components/icons";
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
    <span className="grid h-8 w-8 place-items-center rounded-[6px] border border-line bg-surface text-ink transition-colors duration-300 group-hover:border-clay/40 group-hover:bg-clay/[0.06] group-hover:text-clay">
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
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState("");
  const lastY = useRef(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let frame = 0;

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        const max =
          document.documentElement.scrollHeight - window.innerHeight;

        setScrolled(y > 8);
        setProgress(max > 0 ? Math.min(y / max, 1) : 0);

        if (reduceMotion) {
          setHidden(false);
          lastY.current = y;
          return;
        }

        if (!window.matchMedia("(min-width: 1024px)").matches) {
          setHidden(false);
          lastY.current = y;
          return;
        }

        setHidden(y > 96 && y > lastY.current);
        lastY.current = y;
      });
    };

    onScroll();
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
      className={`site-header sticky top-0 z-50 border-b bg-cream/80 backdrop-blur-xl backdrop-saturate-150 transition-transform duration-300 ease-out supports-[backdrop-filter]:bg-cream/70 ${
        scrolled ? "border-line shadow-[0_10px_30px_-24px_rgba(22,20,15,0.45)]" : "border-transparent"
      } ${hidden ? "-translate-y-full" : "translate-y-0"}`}
    >
      <div
        className={`mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 px-5 transition-[height] duration-300 ease-out sm:px-8 ${
          scrolled ? "h-16 lg:h-14" : "h-16"
        }`}
      >
        <Link
          href="/#inicio"
          className="group flex shrink-0 items-center gap-2.5 text-ink transition hover:opacity-90"
          aria-label={`${SITE.name} — inicio`}
        >
          <BrandMark />
          <span className="font-display text-xl font-semibold tracking-[-0.02em] text-ink">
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
                    className={`group relative rounded-lg px-3 py-2 text-[13px] font-medium transition-[color,background-color,box-shadow] duration-200 active:opacity-80 ${
                      isActive
                        ? "bg-surface text-ink shadow-[inset_0_0_0_1px_var(--color-line)]"
                        : "text-muted hover:bg-ink/[0.045] hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link
            href="/#cotizar"
            className="btn-primary group hidden sm:inline-flex"
          >
            Cotizar ahora
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5" />
          </Link>
          <MobileNav items={NAV_ITEMS} />
        </div>
      </div>
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-px origin-left bg-clay"
        style={{ transform: `scaleX(${progress})` }}
      />
    </header>
  );
}
