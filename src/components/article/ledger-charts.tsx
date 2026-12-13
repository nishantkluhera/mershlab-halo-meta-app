import { useState } from "react";

import { CANARIES, GRPO, LEAK_SIGNIFICANCE, MODELS, TASKS } from "./data";
import { useInViewOnce } from "./motion";

type DpoMetric = "leak" | "clean" | "tokens";

export function CanaryParetoChart() {
  const [metric, setMetric] = useState<DpoMetric>("leak");
  const [ref, drawn] = useInViewOnce<HTMLDivElement>(0.15);

  const maxVal = metric === "leak" ? 20 : metric === "clean" ? 60 : 2500;
  const labelFor = (m: (typeof MODELS)[number]) => {
    if (metric === "leak") return `${m.leak}/${CANARIES} (${((m.leak / CANARIES) * 100).toFixed(1)}%)`;
    if (metric === "clean") return `${m.clean.toFixed(1)}% ± ${m.cleanSd}%`;
    return `${m.tokens.toLocaleString("en-US")} tok`;
  };
  const valueFor = (m: (typeof MODELS)[number]) =>
    metric === "leak" ? m.leak : metric === "clean" ? m.clean : m.tokens;

  return (
    <div ref={ref} className={`ar-lchart${drawn ? " is-drawn" : ""}`} data-chart="dpo-pareto">
      <div className="ar-lchart-head">
        <div className="ar-lchart-tabs" role="group" aria-label="DPO ledger metric">
          {(
            [
              ["leak", "Canary leaks (lower is better)"],
              ["clean", "Clean Pass@1 (higher is better)"],
              ["tokens", "Mean tokens"],
            ] as const
          ).map(([id, text]) => (
            <button
              key={id}
              type="button"
              className={`ar-lchart-tab${metric === id ? " is-active" : ""}`}
              aria-pressed={metric === id}
              onClick={() => setMetric(id)}
            >
              {text}
            </button>
          ))}
        </div>
        <span className="ar-lchart-meta">
          {TASKS} tasks · {CANARIES} canaries · HumanEval-164 95.12% (0.00 pp tax)
        </span>
      </div>

      <div className="ar-lchart-bars">
        {MODELS.map((m) => {
          const pct = Math.max(4, Math.min(100, (valueFor(m) / maxVal) * 100));
          const tone =
            m.key === "rsft"
              ? "is-fail"
              : m.key === "dpo2" || m.key === "dpo1"
                ? "is-ok"
                : "is-base";
          return (
            <div key={m.key} className="ar-lchart-row" data-model={m.key}>
              <div className="ar-lchart-label">
                <b>{m.name}</b>
                <span>{m.beta}</span>
              </div>
              <div className="ar-lchart-track">
                <div
                  className={`ar-lchart-fill ${tone}`}
                  style={{
                    width: drawn ? `${pct}%` : "0%",
                    ...(tone === "is-base" ? { backgroundColor: "#64748B" } : {}),
                  }}
                />
              </div>
              <span className="ar-lchart-val ar-num">{labelFor(m)}</span>
            </div>
          );
        })}
      </div>

      <p className="ar-lchart-foot" aria-live="polite">
        SFT-only regression raises leaks to {LEAK_SIGNIFICANCE.sft}/{LEAK_SIGNIFICANCE.canaries};
        contrastive DPO (β=0.003) cuts leaks to {LEAK_SIGNIFICANCE.dpo2}/{LEAK_SIGNIFICANCE.canaries}{" "}
        (two-proportion p = {LEAK_SIGNIFICANCE.p}) with zero HumanEval-164 tax (95.12% → 95.12%).
      </p>
    </div>
  );
}

export function GrpoLedgerChart() {
  const [scope, setScope] = useState<"all" | "large">("all");
  const [ref, drawn] = useInViewOnce<HTMLDivElement>(0.15);

  const visible = scope === "large" ? GRPO.filter((g) => g.n >= 198) : GRPO;
  const maxAbs = 4.5;

  return (
    <div ref={ref} className={`ar-lchart${drawn ? " is-drawn" : ""}`} data-chart="grpo-delta">
      <div className="ar-lchart-head">
        <div className="ar-lchart-tabs" role="group" aria-label="GRPO benchmark filter">
          <button
            type="button"
            className={`ar-lchart-tab${scope === "all" ? " is-active" : ""}`}
            aria-pressed={scope === "all"}
            onClick={() => setScope("all")}
          >
            All {GRPO.length} metrics
          </button>
          <button
            type="button"
            className={`ar-lchart-tab${scope === "large" ? " is-active" : ""}`}
            aria-pressed={scope === "large"}
            onClick={() => setScope("large")}
          >
            Large-N (n ≥ 198)
          </button>
        </div>
        <span className="ar-lchart-meta">Halo 1.3.0 DAPO Offline GRPO · 0 eval errors</span>
      </div>

      <div className="ar-lchart-bars">
        {visible.map((g) => {
          const widthPct = Math.max(2, Math.min(50, (Math.abs(g.delta) / maxAbs) * 50));
          const isPos = g.delta >= 0;
          const sign = g.delta > 0 ? "+" : g.delta < 0 ? "−" : "±";
          return (
            <div key={g.name} className="ar-lchart-row" data-bench={g.name}>
              <div className="ar-lchart-label">
                <b>{g.name}</b>
                <span>n={g.n}</span>
              </div>
              <div className="ar-lchart-divtrack" aria-hidden="true">
                <div className="ar-lchart-zero" />
                <div
                  className={`ar-lchart-divfill ${isPos ? "is-ok" : "is-fail"}`}
                  style={{
                    left: isPos ? "50%" : `${50 - (drawn ? widthPct : 0)}%`,
                    width: drawn ? `${widthPct}%` : "0%",
                  }}
                />
              </div>
              <span className={`ar-lchart-val ar-num ${isPos ? "ar-ok" : "ar-fail"}`}>
                {sign}
                {Math.abs(g.delta).toFixed(2)} pp
              </span>
            </div>
          );
        })}
      </div>

      <p className="ar-lchart-foot" aria-live="polite">
        Showing {visible.length} of {GRPO.length} benchmarks · headline lifts: IFEval Prompt Strict
        +2.74 pp (n=402) and GPQA Diamond +3.54 pp (n=198).
      </p>
    </div>
  );
}
