"use client";

import { MoonIcon, SunIcon } from "@/components/icons";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const toggle = () => {
    const root = document.documentElement;
    const next = root.classList.contains("dark") ? "light" : "dark";

    root.classList.toggle("dark", next === "dark");
    root.style.colorScheme = next;

    try {
      localStorage.setItem("theme", next);
    } catch {
      void 0;
    }

    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((meta) =>
        meta.setAttribute(
          "content",
          next === "dark" ? "#14120e" : "#f1eadf",
        ),
      );
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Cambiar entre modo claro y oscuro"
      title="Cambiar tema"
      className={`inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-line bg-cream text-ink transition duration-200 hover:border-clay/40 hover:bg-clay/[0.06] hover:text-clay active:scale-95 ${className}`}
    >
      <MoonIcon className="h-5 w-5 dark:hidden" />
      <SunIcon className="hidden h-5 w-5 dark:block" />
    </button>
  );
}
