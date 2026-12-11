"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRightIcon, CloseIcon, MenuIcon } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-toggle";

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
        className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-line bg-cream text-ink transition duration-200 hover:border-clay/40 hover:bg-clay/[0.06] hover:text-clay active:scale-95"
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
              className="menu-panel fixed inset-0 top-16 z-[65] overflow-y-auto border-b border-line bg-cream px-5 pb-8 pt-4 shadow-[0_30px_60px_-30px_rgba(22,20,15,0.45)]"
            >
              <nav aria-label="Menú principal" className="flex flex-col">
                {items.map((item, index) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="menu-link rounded-[6px] border-b border-line py-4 text-lg font-normal text-ink transition hover:bg-ink/[0.04]"
                    style={{ animationDelay: `${Math.min(index * 35, 210)}ms` }}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/#cotizar"
                  onClick={() => setOpen(false)}
                  className="btn-primary group mt-6 w-full py-2.5"
                >
                  Cotizar ahora
                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1" />
                </Link>
                <div className="mt-4 flex items-center justify-between gap-4 rounded-lg border border-line bg-surface px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-ink">Apariencia</p>
                    <p className="mt-0.5 text-xs font-normal text-muted">
                      Cambia entre modo claro y oscuro
                    </p>
                  </div>
                  <ThemeToggle showLabel />
                </div>
                <p className="mt-5 text-center text-sm font-normal text-muted">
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
