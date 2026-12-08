import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CHAPTERS } from "./data";

export function TopNav() {
  return (
    <nav aria-label="Chapters" className="fixed left-1/2 top-4 z-40 -translate-x-1/2">
      <div className="flex items-center gap-1 rounded-full border border-hairline/80 bg-paper-2/70 p-1.5 shadow-lg backdrop-blur-xl">
        <span className="hidden px-3 font-mono text-[11px] font-medium tracking-[0.2em] text-ink sm:inline">MERSHLAB</span>
        <div className="hidden items-center lg:flex">
          {CHAPTERS.map((c) => (
            <a key={c.id} href={`#${c.id}`} className="whitespace-nowrap rounded-full px-2.5 py-1.5 text-[13px] text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink">{c.label}</a>
          ))}
        </div>
        <Link to="/details" className="whitespace-nowrap rounded-full bg-ink px-4 py-1.5 text-[13px] font-medium text-paper transition-colors hover:bg-terracotta">Details →</Link>
      </div>
    </nav>
  );
}

export function ProgressCapsule() {
  const [active, setActive] = useState(0);
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      setPct(Math.min(1, h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)));
      let idx = 0;
      CHAPTERS.forEach((c, i) => {
        const el = document.getElementById(c.id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) idx = i;
      });
      setActive(idx);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const c = CHAPTERS[active] ?? CHAPTERS[0];
  return (
    <div className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2">
      <div className="flex items-center gap-3 rounded-full border border-white/10 bg-obsidian/85 px-4 py-2 font-mono text-[11px] tracking-[0.16em] text-bone shadow-xl backdrop-blur-xl">
        <span className="tabular-nums text-terracotta">{c.code}</span>
        <span className="relative h-1 w-28 overflow-hidden rounded-full bg-white/10">
          <span className="absolute inset-y-0 left-0 bg-terracotta transition-[width]" style={{ width: `${pct * 100}%` }} />
        </span>
        <span className="tabular-nums text-bone/60">{Math.round(pct * 100).toString().padStart(2, "0")}%</span>
      </div>
    </div>
  );
}

export function Eyebrow({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return <p className={`font-mono text-[11px] uppercase tracking-[0.2em] ${dark ? "text-terracotta" : "text-terracotta"}`}>{children}</p>;
}
