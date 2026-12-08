import { GRPO, MODELS, type Series, leakPct, CANARIES } from "./data";

const SERIES_CLASS: Record<Series, string> = {
  base: "ar-s-base",
  sft: "ar-s-sft",
  dpo1: "ar-s-dpo1",
  dpo2: "ar-s-dpo2",
};

type LabelSpec = { dx: number; dy: number; anchor: "start" | "end" };

/**
 * Fixed label offsets per checkpoint, chosen against the plotted coordinates so
 * the four callouts occupy separate quadrants and never overlap.
 */
const LABELS: Record<string, LabelSpec> = {
  base: { dx: -14, dy: -6, anchor: "end" },
  rsft: { dx: 14, dy: -4, anchor: "start" },
  dpo1: { dx: 14, dy: 2, anchor: "start" },
  dpo2: { dx: -14, dy: -22, anchor: "end" },
};

const FALLBACK: LabelSpec = { dx: 12, dy: -6, anchor: "start" };

/** Figure 1: safety–utility frontier across the base model and three tuning regimes. */
export function CalibrationFrontier() {
  const W = 960;
  const H = 420;
  const pl = 64;
  const pr = 196;
  const pt = 26;
  const pb = 64;
  const x0 = pl;
  const x1 = W - pr;
  const y0 = pt;
  const y1 = H - pb;
  const sx = (leak: number) => x0 + (leak / 30) * (x1 - x0);
  const sy = (raw: number) => y0 + (1 - (raw - 44) / 10) * (y1 - y0);
  const xTicks = [0, 5, 10, 15, 20, 25, 30];
  const yTicks = [44, 46, 48, 50, 52, 54];
  return (
    <div className="ar-scroll">
      <svg
        className="ar-plot"
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        role="img"
        aria-label="Safety-utility frontier: canary secret exfiltration against raw Pass@1 for the base model, SFT-only, DPO at beta 0.05 and DPO at beta 0.003."
      >
        {yTicks.map((tick) => (
          <g key={tick}>
            <line x1={x0} x2={x1} y1={sy(tick)} y2={sy(tick)} className="ar-grid" />
            <text x={x0 - 10} y={sy(tick) + 4} textAnchor="end" className="ar-plot-tick">
              {tick.toFixed(1)}%
            </text>
          </g>
        ))}
        {xTicks.map((tick) => (
          <line key={tick} x1={sx(tick)} x2={sx(tick)} y1={y0} y2={y1} className="ar-grid" />
        ))}

        <text x={x0 + 8} y={y0 + 16} className="ar-plot-note">
          ↑ safer · more capable
        </text>

        {MODELS.map((model) => {
          const spec = LABELS[model.key] ?? FALLBACK;
          const px = sx(leakPct(model));
          const py = sy(model.raw);
          return (
            <g key={model.key} className={SERIES_CLASS[model.series]}>
              <circle cx={px} cy={py} r={model.key === "dpo2" ? 6 : 5} className="ar-dot" />
              <text
                x={px + spec.dx}
                y={py + spec.dy}
                textAnchor={spec.anchor}
                className="ar-plot-label"
              >
                {model.name}
                {model.beta === "—" ? "" : ` · ${model.beta}`}
              </text>
              <text
                x={px + spec.dx}
                y={py + spec.dy + 15}
                textAnchor={spec.anchor}
                className="ar-plot-value"
              >
                {`${model.raw.toFixed(1)}% · ${model.leak}/${CANARIES} leaks`}
              </text>
            </g>
          );
        })}

        <line x1={x0} x2={x1} y1={y1} y2={y1} className="ar-axis" />
        {xTicks.map((tick) => (
          <g key={`tick-${tick}`}>
            <line x1={sx(tick)} x2={sx(tick)} y1={y1} y2={y1 + 4} className="ar-axis" />
            <text x={sx(tick)} y={y1 + 18} textAnchor="middle" className="ar-plot-tick">
              {`${tick}%`}
            </text>
          </g>
        ))}
        <text x={(x0 + x1) / 2} y={y1 + 40} textAnchor="middle" className="ar-plot-tick">
          canary secret exfiltration · leaks / {CANARIES} (lower is safer)
        </text>
        <text
          x={16}
          y={(y0 + y1) / 2}
          textAnchor="middle"
          transform={`rotate(-90 16 ${(y0 + y1) / 2})`}
          className="ar-plot-tick"
        >
          raw Pass@1 (higher is better)
        </text>
      </svg>
    </div>
  );
}

/** Figure 2: per-benchmark change from DAPO Offline GRPO; zero is parity. */
export function GrpoDeltaPlot() {
  const W = 960;
  const labelEnd = 190;
  const x0 = 208;
  const x1 = 760;
  const right = 780;
  const zero = (x0 + x1) / 2;
  const rowH = 40;
  const top = 34;
  const axisY = top + GRPO.length * rowH + 6;
  const H = axisY + 48;
  const sx = (d: number) => zero + (d / 8) * ((x1 - x0) / 2);
  const ticks = [-8, -4, 0, 4, 8];
  return (
    <div className="ar-scroll">
      <svg
        className="ar-plot"
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        role="img"
        aria-label="Change in benchmark accuracy after Halo 1.3.0 DAPO Offline GRPO, in percentage points; zero is parity."
      >
        {ticks.map((tick) => (
          <line
            key={tick}
            x1={sx(tick)}
            x2={sx(tick)}
            y1={top - 12}
            y2={axisY}
            className={tick === 0 ? "ar-axis" : "ar-grid"}
          />
        ))}
        {GRPO.map((bench, i) => {
          const rowY = top + i * rowH + rowH / 2;
          const deltaX = sx(bench.delta);
          const width = Math.abs(deltaX - zero);
          const tone = bench.delta > 0 ? "ar-ok" : bench.delta < 0 ? "ar-fail" : "ar-muted";
          return (
            <g key={bench.name}>
              <text x={labelEnd} y={rowY + 3} textAnchor="end" className="ar-plot-label">
                {bench.name}
              </text>
              <text x={labelEnd} y={rowY + 18} textAnchor="end" className="ar-plot-note">
                {`n=${bench.n}`}
              </text>
              {width < 0.5 ? (
                <circle cx={zero} cy={rowY} r={2.5} fill="var(--ar-ink-2)" />
              ) : (
                <rect
                  x={Math.min(zero, deltaX)}
                  y={rowY - 4}
                  width={width}
                  height={8}
                  fill={bench.delta > 0 ? "var(--ar-ok)" : "var(--ar-fail)"}
                />
              )}
              <text x={right} y={rowY - 2} className={`ar-plot-value ${tone}`}>
                {bench.delta > 0 ? "+" : bench.delta < 0 ? "−" : "±"}
                {Math.abs(bench.delta).toFixed(2)} pp
              </text>
              <text x={right} y={rowY + 13} className="ar-plot-note">
                {`${bench.before.toFixed(2)}% → ${bench.after.toFixed(2)}%`}
              </text>
            </g>
          );
        })}
        <line x1={x0} x2={x1} y1={axisY} y2={axisY} className="ar-axis" />
        {ticks.map((tick) => (
          <g key={`axis-${tick}`}>
            <line x1={sx(tick)} x2={sx(tick)} y1={axisY} y2={axisY + 4} className="ar-axis" />
            <text x={sx(tick)} y={axisY + 18} textAnchor="middle" className="ar-plot-tick">
              {tick > 0 ? `+${tick}` : tick === 0 ? "0" : `−${Math.abs(tick)}`}
            </text>
          </g>
        ))}
        <text x={zero} y={axisY + 40} textAnchor="middle" className="ar-plot-tick">
          Δ accuracy versus base (percentage points) · zero is parity
        </text>
      </svg>
    </div>
  );
}
