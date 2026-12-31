"use client";

import { isDarkMode, subscribeToTheme } from "@/lib/theme";
import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore, type MouseEvent } from "react";

function serverIsDarkMode() {
  return false;
}

function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
  const root = document.documentElement;
  const nextTheme = isDarkMode() ? "light" : "dark";
  const bounds = event.currentTarget.getBoundingClientRect();
  root.style.setProperty("--theme-origin-x", `${bounds.left + bounds.width / 2}px`);
  root.style.setProperty("--theme-origin-y", `${bounds.top + bounds.height / 2}px`);

  if (document.startViewTransition) {
    document.startViewTransition(() => {
      root.dataset.theme = nextTheme;
    });
    return;
  }

  root.dataset.theme = nextTheme;
}

export default function ThemeToggle({ cardSurface = false }: { cardSurface?: boolean }) {
  const isDark = useSyncExternalStore(subscribeToTheme, isDarkMode, serverIsDarkMode);

  return (
    <button
      type="button"
      aria-label="Dark mode"
      aria-pressed={isDark}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggleTheme}
      className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-border ${cardSurface ? "bg-secondary text-card-foreground hover:bg-secondary" : "bg-transparent text-foreground hover:bg-action-muted"} transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand`}
    >
      <Moon aria-hidden="true" className="size-5 dark:hidden" />
      <Sun aria-hidden="true" className="hidden size-5 dark:block" />
    </button>
  );
}
