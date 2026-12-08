import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function Logo({ src }: { src: string }) {
  return (
    <img
      src={src}
      alt=""
      width={16}
      height={16}
      loading="lazy"
      referrerPolicy="no-referrer"
      className="ar-logo"
    />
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
        {state === "copied" ? "Copied" : "Copy"}
      </button>
      {state === "failed" && (
        <span role="alert" className="ar-copy-error">
          Select the text to copy.
        </span>
      )}
    </span>
  );
}
