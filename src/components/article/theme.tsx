import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export const THEME_KEY = "ft-meta-theme";

/**
 * Applies the stored theme, or the system preference when nothing is stored,
 * before the first paint. Rendered inline in the document head: a stylesheet
 * or hydration delay must never flash a white page at a dark-mode reader.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("${THEME_KEY}");var d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);}catch(_){}})();`;

function isDark() {
  return document.documentElement.classList.contains("dark");
}

/**
 * Light/Dark switch for the sticky bar. The icon swap is driven by the `.dark`
 * class in CSS, so the server-rendered button is already correct on first
 * paint; this component only owns the label, the pressed state and storage.
 */
export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(isDark());
  }, []);

  function toggle() {
    const next = !isDark();
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {
      // Storage can be blocked; the class still applies for this page view.
    }
    setDark(next);
  }

  return (
    <button
      type="button"
      className="ar-theme"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Paper (#FFFFFF)" : "Obsidian Research (#0B0D11)"}
    >
      <Moon aria-hidden="true" className="ar-theme-moon" />
      <Sun aria-hidden="true" className="ar-theme-sun" />
      <span className="ar-sr">{dark ? "Dark theme on" : "Light theme on"}</span>
    </button>
  );
}
