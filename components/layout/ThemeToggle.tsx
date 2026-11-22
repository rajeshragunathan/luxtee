"use client";

import { SunMoon } from "lucide-react";

export default function ThemeToggle() {
  function toggleTheme() {
    const activeTheme = document.documentElement.dataset.theme;
    const nextTheme = activeTheme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = nextTheme;

    try {
      window.localStorage.setItem("luxtee-theme", nextTheme);
    } catch (error) {
      console.error("Could not save the theme preference.", error);
    }
  }

  return (
    <button
      type="button"
      aria-label="Toggle dark and light theme"
      title="Toggle dark and light theme"
      onClick={toggleTheme}
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-700 text-zinc-300 transition hover:border-zinc-500 hover:bg-zinc-900 hover:text-white"
    >
      <SunMoon aria-hidden="true" size={15} />
    </button>
  );
}
