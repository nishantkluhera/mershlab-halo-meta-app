import { Link } from "@tanstack/react-router";
import { FileCheck } from "lucide-react";

import { TOTALS } from "./data";
import { MershLabMark } from "./mershlab-mark";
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
          <MershLabMark size={20} />
          MershLab Research
        </Link>
        <div className="ar-bar-tools">
          <nav aria-label="Site">
            <Link to="/" aria-current={current === "article" ? "page" : undefined}>
              Article
            </Link>
            <Link
              to="/details"
              className="ar-ledger-cta"
              aria-current={current === "ledger" ? "page" : undefined}
            >
              <FileCheck aria-hidden="true" className="ar-ledger-cta-icon" />
              <span>Technical Ledger</span>
              <span className="ar-ledger-cta-badge">{TOTALS.artifacts} JSONs →</span>
            </Link>
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
