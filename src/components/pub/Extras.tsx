import { useState } from "react";
import { CLI } from "./data";

export function Terminal() {
  const [copied, setCopied] = useState(false);
  const text = CLI.join("\n");
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-obsidian shadow-2xl">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <div className="flex gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-crimson/80" /><span className="h-2.5 w-2.5 rounded-full bg-terracotta/80" /><span className="h-2.5 w-2.5 rounded-full bg-emerald/80" /></div>
        <span className="font-mono text-[11px] text-bone/50">~/mershlab/ft-meta</span>
        <button type="button" aria-label="Copy reproduction commands" onClick={() => { void copyText(text).then((ok) => { if (ok) { setCopied(true); setTimeout(() => setCopied(false), 1600); } }); }}
          className="rounded-md border border-white/15 px-2.5 py-1 font-mono text-[11px] text-bone hover:border-terracotta hover:text-terracotta">{copied ? "Copied ✓" : "Copy"}</button>
      </div>
      <pre className="whitespace-pre-wrap break-all p-4 sm:p-5 sm:break-normal sm:[overflow-wrap:anywhere] font-mono text-[12.5px] leading-6 text-bone">
        {CLI.map((l, i) => (
          <div key={i} className={l.startsWith("#") ? "text-bone/40" : ""}>
            {l && !l.startsWith("#") && !l.startsWith("  ") ? <span className="text-terracotta">$ </span> : null}{l || "\u00a0"}
          </div>
        ))}
      </pre>
    </div>
  );
}

const RECEIPT = [
  ["Live White Circle checks", "4,480"],
  ["Baseten microVMs", "20/20"],
  ["IF-RLVR rollouts", "2,700"],
  ["Programmatic groups", "155"],
  ["Python verifiers", "18"],
  ["Eval errors", "0"],
  ["Training · serving", "Halo 1.3.0 · vLLM 1.3.0"],
  ["Seeds", "42 · 1337 · 2026"],
];
export function Receipt() {
  return (
    <div className="serrated mx-auto w-full max-w-sm bg-paper-2 px-7 py-10 font-mono text-[12px] text-ink shadow-xl">
      <p className="text-center text-[11px] tracking-[0.3em]">MERSHLAB · VERIFICATION RECEIPT</p>
      <p className="mt-1 text-center text-[10px] text-ink/50">HALO 1.3.0 · FT-META · 2026-12-08</p>
      <div className="my-4 border-t border-dashed border-ink/30" />
      {RECEIPT.map(([k, v]) => (
        <div key={k} className="flex justify-between py-1 tabular-nums"><span className="text-ink/70">{k}</span><span>{v}</span></div>
      ))}
      <div className="my-4 border-t border-dashed border-ink/30" />
      <div className="flex justify-between text-[14px] font-medium tabular-nums"><span>VERIFIED ARTIFACTS</span><span className="text-emerald">11/11</span></div>
      <div className="my-4 border-t border-dashed border-ink/30" />
      <div className="flex h-10 items-end justify-center gap-[2px]" aria-hidden>
        {Array.from({ length: 48 }).map((_, i) => <span key={i} className="bg-ink" style={{ width: (i * 7) % 3 === 0 ? 3 : 1, height: "100%" }} />)}
      </div>
      <p className="mt-2 text-center text-[10px] tracking-[0.2em] text-ink/50">REV 1297FD7 · THANK YOU</p>
    </div>
  );
}

async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand("copy"); ta.remove(); return ok;
    } catch { return false; }
  }
}
