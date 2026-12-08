import type { ReactNode } from "react";

const MARKS: { name: string; sub: string; mark: ReactNode }[] = [
  { name: "Meta", sub: "Muse-Glimmer-30B", mark: <path d="M3 15c0-5 2-8 4.5-8 3.5 0 5 8 9 8 2 0 3.5-2 3.5-4.5S18.5 7 16.5 7C12.5 7 11 15 7.5 15 5 15 3 13 3 11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /> },
  { name: "White Circle", sub: "Safety oracle", mark: <circle cx="12" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="1.8" /> },
  { name: "Modal", sub: "Training compute", mark: <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M3 16l4-10h5l-4 10z" /><path d="M12 16l4-10h5l-4 10z" /></g> },
  { name: "OpenRouter", sub: "API routing", mark: <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M3 11h6c3 0 4-4 7-4h4M9 11c3 0 4 4 7 4h4" /><path d="M18 5l2 2-2 2M18 13l2 2-2 2" /></g> },
  { name: "Lovable", sub: "Publication", mark: <path d="M12 18s-7-4.3-7-9a3.8 3.8 0 0 1 7-2 3.8 3.8 0 0 1 7 2c0 4.7-7 9-7 9z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /> },
];

export function LogoBar({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <ul className="grid grid-cols-2 gap-px overflow-hidden border-y border-hairline bg-hairline sm:grid-cols-3 lg:grid-cols-5">
        {MARKS.map((m) => (
          <li key={m.name} className="flex min-w-0 items-center gap-3 bg-paper px-4 py-4 text-ink/70 transition-colors hover:text-ink">
            <svg viewBox="0 0 24 22" className="h-5 w-6 shrink-0" aria-hidden="true">{m.mark}</svg>
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-semibold tracking-tight">{m.name}</span>
              <span className="block truncate font-mono text-[10px] uppercase tracking-[0.14em] text-ink/45">{m.sub}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[11px] leading-relaxed text-ink/50">Compute, model, and API platforms used in this Halo Competition submission; listed for attribution only, not partner endorsement.</p>
    </div>
  );
}
