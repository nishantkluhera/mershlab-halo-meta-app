import { useState } from "react";

import { GRPO, MODELS, CANARIES, type ModelRow, type Series, leakPct } from "./data";
import { useCalibrationFocus } from "./focus";
import { useInViewOnce } from "./motion";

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
  base: { dx: 14, dy: -6, anchor: "start" },
  rsft: { dx: 14, dy: -4, anchor: "start" },
  dpo1: { dx: 14, dy: 2, anchor: "start" },
  dpo2: { dx: -14, dy: -22, anchor: "end" },
};

const FALLBACK: LabelSpec = { dx: 12, dy: -6, anchor: "start" };

/** Checkpoints no other checkpoint beats on both axes, safest first. */
function paretoFrontier(rows: ModelRow[]) {
  return rows
    .filter(
      (row) =>
        !rows.some(
          (other) =>
            other !== row &&
            leakPct(other) <= leakPct(row) &&
            other.raw >= row.raw &&
            (leakPct(other) < leakPct(row) || other.raw > row.raw),
        ),
    )
    .sort((a, b) => leakPct(a) - leakPct(b));
}

const regimeName = (model: ModelRow) =>
  model.beta === "—" ? model.name : `${model.name} · ${model.beta}`;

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

  const [plotRef, drawn] = useInViewOnce<HTMLDivElement>();
  const { active, pinned, hover, toggle, clear, selected } = useCalibrationFocus();
  const selectedModel = MODELS.find((model) => model.key === selected) ?? null;

  const frontier = paretoFrontier(MODELS);
  const [first, second] = frontier;
  const frontierPath =
    frontier.length > 1
      ? frontier
          .map(
            (model, i) =>
              `${i === 0 ? "M" : "L"}${sx(leakPct(model)).toFixed(1)},${sy(model.raw).toFixed(1)}`,
          )
          .join(" ")
      : null;
  const frontierMid =
    first && second
      ? {
          x: (sx(leakPct(first)) + sx(leakPct(second))) / 2 + 10,
          y: (sy(first.raw) + sy(second.raw)) / 2 + 4,
        }
      : null;

  const activeModel = MODELS.find((model) => model.key === active) ?? null;
  const readout = activeModel
    ? `${regimeName(activeModel)} — ${activeModel.raw.toFixed(1)}% raw Pass@1 · ${activeModel.clean.toFixed(1)}% clean · ${activeModel.leak}/${CANARIES} leaks · ${activeModel.tokens.toLocaleString("en-US")} mean tokens`
    : "Hover or focus a checkpoint to trace its row in Table 1.";

  return (
    <>
      <p className="ar-readout">
        <span className="ar-readout-k">Readout</span>
        <span
          className="ar-readout-v"
          data-active={activeModel ? "true" : undefined}
          aria-live="polite"
        >
          {readout}
        </span>
      </p>
      <div className="ar-motion" ref={plotRef} data-drawn={drawn ? "true" : "false"}>
        <div className="ar-scroll">
          <svg
            className="ar-plot"
            viewBox={`0 0 ${W} ${H}`}
            width={W}
            height={H}
            role="group"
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

            {frontierPath ? (
              <path d={frontierPath} pathLength={1} className="ar-frontier" data-frontier="true" />
            ) : null}
            {frontierMid ? (
              <text x={frontierMid.x} y={frontierMid.y} className="ar-plot-note ar-frontier-label">
                Pareto frontier
              </text>
            ) : null}

            {selectedModel ? (
              <g
                className={`${SERIES_CLASS[selectedModel.series]} ar-ring`}
                aria-hidden="true"
                style={{
                  transform: `translate(${sx(leakPct(selectedModel)).toFixed(1)}px, ${sy(selectedModel.raw).toFixed(1)}px)`,
                }}
              >
                <circle r={14} className="ar-ring-wash" />
                <circle r={14} className="ar-ring-line" />
                <circle r={20} className="ar-ring-trace" />
              </g>
            ) : null}

            {MODELS.map((model, i) => {
              const spec = LABELS[model.key] ?? FALLBACK;
              const px = sx(leakPct(model));
              const py = sy(model.raw);
              const delay = `${420 + i * 90}ms`;
              return (
                <g
                  key={model.key}
                  className={`${SERIES_CLASS[model.series]} ar-point`}
                  data-active={active === model.key ? "true" : undefined}
                  tabIndex={0}
                  role="button"
                  aria-pressed={pinned === model.key}
                  aria-label={`${regimeName(model)}: ${model.raw.toFixed(1)} percent raw Pass@1, ${model.leak} of ${CANARIES} canary leaks`}
                  onMouseEnter={() => hover(model.key)}
                  onMouseLeave={() => hover(null)}
                  onFocus={() => hover(model.key)}
                  onBlur={() => hover(null)}
                  onClick={() => toggle(model.key)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      toggle(model.key);
                    }
                    if (event.key === "Escape") clear();
                  }}
                >
                  <circle cx={px} cy={py} r={18} className="ar-hotspot" />
                  <circle cx={px} cy={py} r={9} className="ar-halo" />
                  <circle
                    cx={px}
                    cy={py}
                    r={model.key === "dpo2" ? 6 : 5}
                    className="ar-dot ar-pop"
                    style={{ transitionDelay: delay }}
                  />
                  <text
                    x={px + spec.dx}
                    y={py + spec.dy}
                    textAnchor={spec.anchor}
                    className="ar-plot-label ar-pop-label"
                    style={{ transitionDelay: delay }}
                  >
                    {model.name}
                    {model.beta === "—" ? "" : ` · ${model.beta}`}
                  </text>
                  <text
                    x={px + spec.dx}
                    y={py + spec.dy + 15}
                    textAnchor={spec.anchor}
                    className="ar-plot-value ar-pop-label"
                    style={{ transitionDelay: delay }}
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
      </div>
    </>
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

  const [plotRef, drawn] = useInViewOnce<HTMLDivElement>(0.25);
  const [focused, setFocused] = useState<string | null>(null);

  return (
    <div className="ar-motion" ref={plotRef} data-drawn={drawn ? "true" : "false"}>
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
            const delay = `${i * 45}ms`;
            return (
              <g
                key={bench.name}
                className="ar-grpo-row"
                data-dim={focused !== null && focused !== bench.name ? "true" : undefined}
                onMouseEnter={() => setFocused(bench.name)}
                onMouseLeave={() => setFocused(null)}
              >
                <text x={labelEnd} y={rowY + 3} textAnchor="end" className="ar-plot-label">
                  {bench.name}
                </text>
                <text x={labelEnd} y={rowY + 18} textAnchor="end" className="ar-plot-note">
                  {`n=${bench.n}`}
                </text>
                {width < 0.5 ? (
                  <circle
                    cx={zero}
                    cy={rowY}
                    r={2.5}
                    fill="var(--ar-ink-2)"
                    className="ar-zero-mark"
                    style={{ transitionDelay: delay }}
                  />
                ) : (
                  <rect
                    x={Math.min(zero, deltaX)}
                    y={rowY - 4}
                    width={width}
                    height={8}
                    fill={bench.delta > 0 ? "var(--ar-ok)" : "var(--ar-fail)"}
                    className="ar-delta-bar"
                    style={{
                      transformOrigin: bench.delta > 0 ? "left center" : "right center",
                      transitionDelay: delay,
                    }}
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
    </div>
  );
}
