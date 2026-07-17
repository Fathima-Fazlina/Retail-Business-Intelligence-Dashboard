import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { ThemeMode, DensityMode } from "../types";

interface ThemeContextValue {
  mode: ThemeMode;
  density: DensityMode;
  toggleMode: () => void;
  setDensity: (d: DensityMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(
    () => (localStorage.getItem("gm-theme") as ThemeMode) || "light"
  );
  const [density, setDensityState] = useState<DensityMode>(
    () => (localStorage.getItem("gm-density") as DensityMode) || "comfortable"
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", mode === "dark");
    localStorage.setItem("gm-theme", mode);
  }, [mode]);

  useEffect(() => {
    document.documentElement.classList.toggle("compact", density === "compact");
    localStorage.setItem("gm-density", density);
  }, [density]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      density,
      toggleMode: () => setMode((m) => (m === "light" ? "dark" : "light")),
      setDensity: setDensityState
    }),
    [mode, density]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within a ThemeProvider");
  return ctx;
}
