"use client";

import {
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { themeChanged, themeInitialized } from "@/features/ui/ui-slice";

type Theme = "light" | "dark";

const STORAGE_KEY = "skillpilot-theme";

export interface ThemeContextValue {
  theme: Theme;
  mounted: boolean;
  setTheme: (next: Theme) => void;
  toggleTheme: () => void;
}

function getClientThemeSnapshot(): Theme {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "dark" || stored === "light") {
      return stored;
    }
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch {
    return "light";
  }
}

function applyThemeClass(theme: Theme) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", theme === "dark");
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const { theme, themeMounted: mounted } = useAppSelector((state) => state.ui);

  useEffect(() => {
    dispatch(themeInitialized(getClientThemeSnapshot()));
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) dispatch(themeChanged(getClientThemeSnapshot()));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [dispatch]);

  useEffect(() => {
    if (!mounted) return;
    applyThemeClass(theme);
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors (private browsing, etc.).
    }
  }, [mounted, theme]);

  return <>{children}</>;
}

export function useTheme(): ThemeContextValue {
  const dispatch = useAppDispatch();
  const { theme, themeMounted: mounted } = useAppSelector((state) => state.ui);
  const setTheme = useCallback((next: Theme) => dispatch(themeChanged(next)), [dispatch]);
  const toggleTheme = useCallback(() => setTheme(theme === "dark" ? "light" : "dark"), [setTheme, theme]);
  return { theme, mounted, setTheme, toggleTheme };
}
