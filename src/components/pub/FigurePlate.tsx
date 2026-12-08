import type { ReactNode } from "react";

export function FigurePlate({ number, caption, children, className = "" }: { number: number; caption: string; children: ReactNode; className?: string }) {
  return (
    <figure className={`min-w-0 overflow-hidden rounded-md border border-hairline bg-paper-2/80 text-ink ${className}`}>
      <div className="p-5 sm:p-6">{children}</div>
      <figcaption className="border-t border-hairline px-5 py-4 font-mono text-[11px] leading-relaxed text-stone sm:px-6">
        <span className="text-ink">Fig. {number}</span> — {caption}
      </figcaption>
    </figure>
  );
}