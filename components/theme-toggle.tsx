"use client";

import { MoonIcon, SunIcon } from "@/components/icons";

type ThemeToggleProps = {
  className?: string;
  showLabel?: boolean;
};

export function ThemeToggle({
  className = "",
  showLabel = false,
}: ThemeToggleProps) {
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
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-full border border-clay/30 bg-clay/[0.07] text-ink transition duration-200 hover:border-clay/50 hover:bg-clay/[0.13] hover:text-clay active:scale-95 ${
        showLabel ? "w-auto px-3" : "w-10 px-0 sm:w-auto sm:px-3"
      } ${className}`}
    >
      <MoonIcon className="h-5 w-5 dark:hidden" />
      <SunIcon className="hidden h-5 w-5 dark:block" />
      <span
        className={`theme-label text-xs font-medium tracking-[0.01em] ${
          showLabel ? "inline" : "hidden sm:inline"
        }`}
      >
        Tema
      </span>
    </button>
  );
}
