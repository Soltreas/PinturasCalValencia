"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CloseIcon, MenuIcon } from "@/components/icons";

type NavItem = { href: string; label: string };

export function MobileNav({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      const trigger = buttonRef.current;
      if (!panel || !trigger) return;

      const links = Array.from(
        panel.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      );
      if (links.length === 0) return;

      const firstLink = links[0];
      const lastLink = links[links.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === firstLink) {
          event.preventDefault();
          trigger.focus();
        } else if (active === trigger) {
          event.preventDefault();
          lastLink.focus();
        }
      } else if (active === trigger) {
        event.preventDefault();
        firstLink.focus();
      } else if (active === lastLink) {
        event.preventDefault();
        trigger.focus();
      }
    };

    const desktop = window.matchMedia("(min-width: 1024px)");
    const onDesktop = () => {
      if (desktop.matches) setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onDesktop);
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onDesktop);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          setOpen((value) => {
            const next = !value;
            if (!next) buttonRef.current?.focus();
            return next;
          });
        }}
        aria-expanded={open}
        aria-controls="menu-movil"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line/80 bg-cream/70 text-ink transition hover:border-clay hover:text-clay"
      >
        {open ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
      </button>

      {open
        ? createPortal(
            <div
              ref={panelRef}
              id="menu-movil"
              role="dialog"
              aria-modal="true"
              aria-label="Menú de navegación"
              className="fixed inset-0 top-20 z-[65] overflow-y-auto border-b border-line bg-cream px-5 pb-8 pt-4 shadow-soft"
            >
              <nav aria-label="Menú principal" className="flex flex-col">
                {items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="rounded-md border-b border-line/70 py-4 font-display text-2xl text-ink transition hover:text-clay focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/#cotizar"
                  onClick={() => setOpen(false)}
                  className="mt-6 inline-flex items-center justify-center rounded-full bg-clay px-6 py-3.5 text-sm font-semibold tracking-wide text-cream transition hover:bg-clay-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
                >
                  Cotizar ahora
                </Link>
                <p className="mt-5 text-center text-xs uppercase tracking-[0.22em] text-ink-soft">
                  Valencia, Venezuela
                </p>
              </nav>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
