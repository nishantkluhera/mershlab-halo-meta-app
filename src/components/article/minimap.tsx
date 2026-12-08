import { useEffect, useState } from "react";

export type MinimapSection = { id: string; n: number; label: string };

/** Chapter index for the left gutter; labels are deliberately shorter than the headings. */
export const MINIMAP_SECTIONS: MinimapSection[] = [
  { id: "premise", n: 1, label: "The saturation trap" },
  { id: "method", n: 2, label: "Contrast and β" },
  { id: "frontier", n: 3, label: "The calibration frontier" },
  { id: "grpo", n: 4, label: "Verifiable offline GRPO" },
  { id: "limitations", n: 5, label: "Honest limitations" },
  { id: "platforms", n: 6, label: "Platforms and citation" },
];

/**
 * Whisper-quiet chapter index in the left gutter. Fixed positioning keeps it
 * out of flow, and the CSS hides it below 1360px so the 720px measure and the
 * Tufte sidenotes keep their air. Purely additive: no scroll bar, no reflow.
 */
export function SectionMinimap() {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    let frame = 0;

    const read = () => {
      frame = 0;
      let current: string | null = null;
      for (const section of MINIMAP_SECTIONS) {
        const element = document.getElementById(section.id);
        if (element && element.getBoundingClientRect().top <= 120) current = section.id;
      }
      setActive(current);
    };

    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <nav className="ar-minimap" aria-label="Article sections">
      <span className="ar-minimap-k">Sections</span>
      <ol>
        {MINIMAP_SECTIONS.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              data-active={active === section.id ? "true" : undefined}
              aria-current={active === section.id ? "true" : undefined}
            >
              <b>{String(section.n).padStart(2, "0")}</b>
              <span>{section.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
