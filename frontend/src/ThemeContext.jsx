import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);
const query = "(prefers-color-scheme: dark)";

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(localStorage.getItem("theme") || "system");
  const [systemDark, setSystemDark] = useState(window.matchMedia(query).matches);

  // follow the computer's setting when theme is "system"
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const resolved = theme === "system" ? (systemDark ? "dark" : "light") : theme;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", resolved === "dark");
  }, [resolved]);

  function setTheme(value) {
    localStorage.setItem("theme", value);
    setThemeState(value);
  }

  return (
    <ThemeContext.Provider value={{ theme, resolved, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);

// chart colors (SVG needs real color values, not CSS variables)
export function chartColors(resolved) {
  if (resolved === "dark") {
    return { grid: "#232c3d", text: "#98a2b3", avg: "#e6e9ef", cost: "#2dd4bf", slow: "#fbbf24", panel: "#121826" };
  }
  return { grid: "#e4e7ec", text: "#667085", avg: "#101828", cost: "#0d9488", slow: "#d97706", panel: "#ffffff" };
}