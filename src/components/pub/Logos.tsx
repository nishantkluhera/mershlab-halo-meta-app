const MARKS: { name: string; sub: string; src: string }[] = [
  { name: "Meta", sub: "Muse-Glimmer-30B", src: "https://cdn.simpleicons.org/meta/111827" },
  { name: "White Circle", sub: "Safety oracle", src: "https://whitecircle.com/apple-icon.png" },
  { name: "Modal", sub: "Training compute", src: "https://modal.com/assets/favicon.svg" },
  { name: "OpenRouter", sub: "API routing", src: "https://openrouter.ai/favicon/glyph.png" },
  { name: "Lovable", sub: "Publication", src: "https://www.google.com/s2/favicons?domain=lovable.dev&sz=128" },
];

export function LogoBar({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <ul className="grid grid-cols-2 gap-px overflow-hidden border-y border-hairline bg-hairline sm:grid-cols-3 lg:grid-cols-5">
        {MARKS.map((m) => (
          <li key={m.name} className="flex min-w-0 items-center gap-3 bg-paper px-4 py-4 text-ink/70 transition-colors hover:text-ink">
            <img src={m.src} alt={`${m.name} logo`} width={20} height={20} loading="lazy" className="h-5 w-5 shrink-0 object-contain grayscale opacity-80 transition hover:grayscale-0 hover:opacity-100" />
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
