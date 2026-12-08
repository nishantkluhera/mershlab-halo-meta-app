import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CHAPTERS } from "./data";

export function TopNav() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      setPct(Math.min(1, Math.max(0, h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight))));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return (
    <nav aria-label="Chapters" className="sticky top-0 z-40 h-14 border-b border-hairline bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-6">
        <a href="#" className="shrink-0 font-mono text-[11px] font-medium text-ink">MERSHLAB <span className="hidden text-stone sm:inline">/ ft-meta</span></a>
        <div className="hidden items-center gap-5 lg:flex">
          {CHAPTERS.map((c) => (
            <a key={c.id} href={`#${c.id}`} className="whitespace-nowrap text-[12px] text-stone transition-colors hover:text-terracotta">{c.label}</a>
          ))}
        </div>
        <Link to="/details" className="shrink-0 whitespace-nowrap text-[13px] font-medium text-ink transition-colors hover:text-terracotta">Details →</Link>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left bg-terracotta" style={{ transform: `scaleX(${pct})` }} />
    </nav>
  );
}

export function Eyebrow({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return <p className={`font-mono text-[11px] uppercase tracking-[0.2em] ${dark ? "text-terracotta" : "text-terracotta"}`}>{children}</p>;
}
