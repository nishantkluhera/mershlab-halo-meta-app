import { Link } from "@tanstack/react-router";

import { ReadingProgress } from "./primitives";
import { ThemeToggle } from "./theme";

/**
 * The 48px sticky bar shared by the article and the ledger, so the two routes
 * can never drift apart on brand, navigation or the theme switch.
 */
export function SiteBar({ current }: { current: "article" | "ledger" }) {
  return (
    <header className="ar-bar">
      <ReadingProgress />
      <div className="ar-bar-inner">
        <Link to="/" className="ar-bar-brand">
          MershLab Research
        </Link>
        <div className="ar-bar-tools">
          <nav aria-label="Site">
            <Link to="/" aria-current={current === "article" ? "page" : undefined}>
              Article
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/details" aria-current={current === "ledger" ? "page" : undefined}>
              Technical Ledger
            </Link>
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
