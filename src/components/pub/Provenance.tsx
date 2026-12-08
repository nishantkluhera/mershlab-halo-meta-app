import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Prov } from "./data";

export function ProvenanceMetric({ children, prov, className = "" }: { children: ReactNode; prov: Prov; className?: string }) {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!pinned) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) { setPinned(false); setOpen(false); } };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [pinned]);
  return (
    <span ref={ref} className={`relative inline-block ${className}`}
      onMouseEnter={() => setOpen(true)} onMouseLeave={() => !pinned && setOpen(false)}>
      <button type="button" aria-expanded={open} aria-label={`Provenance for ${prov.id}`}
        onClick={() => { setPinned(!pinned); setOpen(!pinned); }}
        className="cursor-help border-b border-dotted border-current/40 text-left tabular-nums focus-visible:outline-2 focus-visible:outline-terracotta">
        {children}
      </button>
      {open && (
        <span role="tooltip" className="absolute left-0 top-full z-50 mt-2 block w-80 rounded-md border border-white/10 bg-obsidian p-3 text-left font-mono text-[11px] font-normal leading-relaxed tracking-normal text-bone shadow-2xl">
          <span className="block text-[10px] uppercase tracking-[0.18em] text-terracotta">Provenance</span>
          <span className="mt-2 grid grid-cols-[88px_1fr] gap-x-2 gap-y-1">
            <span className="text-bone/50">ID</span><span className="break-all">{prov.id}</span>
            <span className="text-bone/50">ARTIFACT</span><span className="break-all">{prov.artifact}</span>
            <span className="text-bone/50">VERIFICATION</span><span className="tabular-nums text-emerald">{prov.verification}</span>
          </span>
        </span>
      )}
    </span>
  );
}
