import React, { useEffect, useState } from "react";

const THEME_KEY = "cms_theme"; // "light" | "dark"

function applyTheme(theme) {
  // Bootstrap 5.3 supports data-bs-theme
  document.documentElement.setAttribute("data-bs-theme", theme);

  // Optional body classes (useful for your custom css)
  document.body.classList.remove("theme-light", "theme-dark");
  document.body.classList.add(theme === "dark" ? "theme-dark" : "theme-light");
}

export default function DarkLightMode() {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    // load saved theme or system
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTheme(saved);
      applyTheme(saved);
      return;
    }

    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)")?.matches;
    const initial = prefersDark ? "dark" : "light";
    setTheme(initial);
    applyTheme(initial);
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  };

  return (
    <button
      type="button"
      className="btn btn-sm btn-outline-light"
      onClick={toggle}
      title="Toggle theme"
    >
      {theme === "dark" ? "🌙 Dark" : "☀️ Light"}
    </button>
  );
}
