import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

/**
 * 16px brand mark. Every partner mark is dark-dominant, so it flips to light ink
 * on the dark paper by default; pass `invert={false}` for a mark that is
 * already light.
 */
export function Logo({ src, invert = true }: { src: string; invert?: boolean }) {
  return (
    <img
      src={src}
      alt=""
      width={16}
      height={16}
      loading="lazy"
      referrerPolicy="no-referrer"
      className="ar-logo"
      data-invert={invert ? "true" : undefined}
    />
  );
}

/**
 * Scroll-linked 1.5px hairline on the bottom edge of the sticky bar. The width
 * is a composited scaleX on a zero-height layout box, so reading position can
 * never reflow the page.
 */
export function ReadingProgress() {
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = bar.current;
    if (!element) return;

    let frame = 0;
    const paint = () => {
      frame = 0;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - doc.clientHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      element.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <span ref={bar} className="ar-progress" aria-hidden="true" />;
}

/** Inline superscript that pairs with the row's right-margin sidenote. */
export function NoteRef({ n, href, label }: { n: number; href: string; label: string }) {
  return (
    <sup className="ar-mark">
      <a href={href} aria-label={label}>
        {n}
      </a>
    </sup>
  );
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
      window.setTimeout(() => setState("idle"), 1800);
    } catch {
      setState("failed");
    }
  }

  return (
    <span className="ar-copy-slot">
      <button
        type="button"
        className="ar-copy"
        data-state={state}
        onClick={copy}
        aria-label={label}
      >
        {state === "copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        <span key={state} className="ar-copy-label">
          {state === "copied" ? "Copied" : "Copy"}
        </span>
      </button>
      <span role="status" className="ar-sr">
        {state === "copied" ? "Copied to clipboard" : ""}
      </span>
      {state === "failed" && (
        <span role="alert" className="ar-copy-error">
          Select the text to copy.
        </span>
      )}
    </span>
  );
}
