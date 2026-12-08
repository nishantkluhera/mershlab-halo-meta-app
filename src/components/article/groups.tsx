import { useState } from "react";

import { GROUP_TRANSFER, REWARD_GROUP, TOTALS } from "./data";

type Mode = "reward" | "advantage";
type TransferKey = "ifeval" | "gpqa";

const W = 960;
const H = 348;

/* Left panel: one stored group, drawn to scale. */
const ROW_Y = [64, 100, 136, 172, 208, 244];
const CHIP_X = 44;
const CHIP = 9;
const CHIP_GAP = 4;
const BAR_X = 168;
const BAR_W = 300;
const ADV_CENTER = BAR_X + BAR_W / 2;
const ADV_UNIT = 90;
const REWARD_UNIT = BAR_W;
const LABEL_X = BAR_X + BAR_W + 12;
const AXIS_Y = 266;
const MEAN_LABEL_Y = 48;
const MEAN_RULE_Y = 56;

/* Right panel: the transfer into the published suite. */
const TRANSFER_X = 684;
const DELTA_ZERO = TRANSFER_X + 112;
const DELTA_UNIT = 18;

const rewards = REWARD_GROUP.passed.map((passed) => passed / REWARD_GROUP.checks);
const mean = rewards.reduce((sum, value) => sum + value, 0) / rewards.length;
const variance = rewards.reduce((sum, value) => sum + (value - mean) ** 2, 0) / rewards.length;
const std = Math.sqrt(variance);
const advantages = rewards.map((value) => (value - mean) / std);

const signed = (delta: number) =>
  `${delta > 0 ? "+" : delta < 0 ? "−" : "±"}${Math.abs(delta).toFixed(2)}`;

/**
 * Figure 3: how if_grpo_v1 turns verifier scores into group-relative
 * advantages, and what that buys on the published benchmarks. The two views
 * share one baseline: reward 0 sits at the left edge, and the group mean is the
 * point that slides to the centre and becomes the advantage's zero.
 */
export function RewardGroupExplorer() {
  const [mode, setMode] = useState<Mode>("reward");
  const [transfer, setTransfer] = useState<TransferKey>("ifeval");

  const view = GROUP_TRANSFER.find((item) => item.key === transfer) ?? GROUP_TRANSFER[0];
  const bench = view.bench;
  const items = bench.aNum - bench.bNum;

  const centre = mode === "reward" ? BAR_X : ADV_CENTER;
  const meanX = mode === "reward" ? BAR_X + mean * REWARD_UNIT : ADV_CENTER;

  return (
    <div className="ar-rgx" data-mode={mode}>
      <div className="ar-rgx-controls">
        <div className="ar-seg" role="group" aria-label="Reward view">
          <button
            type="button"
            data-on={mode === "reward" ? "true" : undefined}
            aria-pressed={mode === "reward"}
            onClick={() => setMode("reward")}
          >
            Verifier reward
          </button>
          <button
            type="button"
            data-on={mode === "advantage" ? "true" : undefined}
            aria-pressed={mode === "advantage"}
            onClick={() => setMode("advantage")}
          >
            Group-relative Â
          </button>
        </div>
        <div className="ar-seg" role="group" aria-label="Benchmark">
          {GROUP_TRANSFER.map((item) => (
            <button
              key={item.key}
              type="button"
              data-on={transfer === item.key ? "true" : undefined}
              aria-pressed={transfer === item.key}
              onClick={() => setTransfer(item.key)}
            >
              {item.short}
            </button>
          ))}
        </div>
      </div>

      <div className="ar-scroll">
        <svg
          className="ar-plot ar-rgx-plot"
          viewBox={`0 0 ${W} ${H}`}
          width={W}
          height={H}
          role="img"
          aria-label={`Group-relative advantage over verifiable instruction-following checks, then the transfer to ${view.label}: ${bench.before.toFixed(2)} percent to ${bench.after.toFixed(2)} percent, ${signed(bench.delta)} percentage points over n=${bench.n}.`}
        >
          <text x={0} y={16} className="ar-rgx-eyebrow">
            {mode === "reward" ? "1 · Verifier reward r" : "2 · Group-relative Â = (r − r̄) / σ"}
          </text>
          <text x={0} y={32} className="ar-plot-note">
            {`group g · ${REWARD_GROUP.checks} checks · r̄ = ${mean.toFixed(2)} · σ = ${std.toFixed(2)}`}
          </text>

          {ROW_Y.map((y, index) => {
            const passed = REWARD_GROUP.passed[index] ?? 0;
            const reward = rewards[index] ?? 0;
            const advantage = advantages[index] ?? 0;
            const negative = advantage < 0;
            const scale = mode === "reward" ? reward : advantage / (REWARD_UNIT / ADV_UNIT);
            return (
              <g key={y} className="ar-rgx-row">
                <text x={0} y={y + 4} className="ar-plot-label">
                  o
                  <tspan dy={3} fontSize={8}>
                    {index + 1}
                  </tspan>
                </text>
                {Array.from({ length: REWARD_GROUP.checks }, (_, chip) => (
                  <rect
                    key={chip}
                    x={CHIP_X + chip * (CHIP + CHIP_GAP)}
                    y={y - CHIP / 2}
                    width={CHIP}
                    height={CHIP}
                    className={chip < passed ? "ar-rgx-chip-on" : "ar-rgx-chip-off"}
                  />
                ))}
                <text
                  x={BAR_X - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="ar-plot-value ar-rgx-count"
                >
                  {`${passed}/${REWARD_GROUP.checks}`}
                </text>
                <g className="ar-rgx-bar" style={{ transform: `translate(${centre}px, ${y}px)` }}>
                  <rect
                    className={
                      mode === "reward"
                        ? "ar-rgx-fill"
                        : negative
                          ? "ar-rgx-fill-fail"
                          : "ar-rgx-fill-ok"
                    }
                    x={0}
                    y={-4}
                    width={BAR_W}
                    height={8}
                    style={{ transform: `scaleX(${scale})` }}
                  />
                </g>
                <text x={LABEL_X} y={y + 4} className="ar-plot-value">
                  {mode === "reward"
                    ? reward.toFixed(2)
                    : `${advantage > 0 ? "+" : "−"}${Math.abs(advantage).toFixed(2)}`}
                </text>
              </g>
            );
          })}

          {/* The mean is the point that becomes the origin. */}
          <g className="ar-rgx-mean" style={{ transform: `translate(${meanX}px, 0px)` }}>
            <line x1={0} x2={0} y1={MEAN_RULE_Y} y2={AXIS_Y} />
            <text x={0} y={MEAN_LABEL_Y} textAnchor="middle" className="ar-plot-note">
              {mode === "reward" ? `mean ${mean.toFixed(2)}` : "mean = 0"}
            </text>
          </g>

          {/* Reward axis: zero at the plot origin. Hidden once the mean is the origin. */}
          <g className="ar-rgx-axis" data-on={mode === "reward" ? "true" : undefined}>
            {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
              const x = BAR_X + tick * REWARD_UNIT;
              return (
                <g key={tick}>
                  <line x1={x} x2={x} y1={AXIS_Y} y2={AXIS_Y + 4} />
                  <text x={x} y={AXIS_Y + 18} textAnchor="middle" className="ar-plot-tick">
                    {tick.toFixed(2)}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Advantage axis: zero at the centre, one sigma either side. */}
          <g className="ar-rgx-axis" data-on={mode === "advantage" ? "true" : undefined}>
            {[-1, 1].map((tick) => {
              const x = ADV_CENTER + tick * ADV_UNIT;
              return (
                <g key={tick}>
                  <line x1={x} x2={x} y1={AXIS_Y} y2={AXIS_Y + 4} />
                  <text x={x} y={AXIS_Y + 18} textAnchor="middle" className="ar-plot-tick">
                    {`${tick > 0 ? "+" : "−"}1σ`}
                  </text>
                </g>
              );
            })}
          </g>
          <line x1={BAR_X} x2={BAR_X + BAR_W} y1={AXIS_Y} y2={AXIS_Y} className="ar-axis" />
          <text x={BAR_X + BAR_W / 2} y={AXIS_Y + 38} textAnchor="middle" className="ar-plot-tick">
            {mode === "reward"
              ? "fraction of applicable verifier checks passed"
              : "advantage · standard deviations from the group mean"}
          </text>

          {/* Transfer into the published suite. */}
          <line x1={628} x2={628} y1={8} y2={AXIS_Y} className="ar-grid" />
          <text x={TRANSFER_X} y={16} className="ar-rgx-eyebrow">
            3 · Transfer
          </text>
          <text x={TRANSFER_X} y={44} className="ar-plot-label">
            {view.label}
          </text>
          <text x={TRANSFER_X} y={84} className="ar-rgx-delta">
            {signed(bench.delta)} pp
          </text>
          <text x={TRANSFER_X} y={106} className="ar-plot-value">
            {`${bench.before.toFixed(2)}% → ${bench.after.toFixed(2)}%`}
          </text>
          <text x={TRANSFER_X} y={124} className="ar-plot-note">
            {`${bench.bNum}/${bench.n} → ${bench.aNum}/${bench.n} · ${items > 0 ? "+" : ""}${items} items`}
          </text>
          <line
            x1={DELTA_ZERO - 8 * DELTA_UNIT}
            x2={DELTA_ZERO + 8 * DELTA_UNIT}
            y1={176}
            y2={176}
            className="ar-grid"
          />
          <line x1={DELTA_ZERO} x2={DELTA_ZERO} y1={146} y2={176} className="ar-axis" />
          <rect
            x={bench.delta >= 0 ? DELTA_ZERO : DELTA_ZERO + bench.delta * DELTA_UNIT}
            y={170}
            width={Math.abs(bench.delta) * DELTA_UNIT}
            height={6}
            className={bench.delta >= 0 ? "ar-rgx-fill-ok" : "ar-rgx-fill-fail"}
          />
          <text x={DELTA_ZERO} y={190} textAnchor="middle" className="ar-plot-tick">
            parity
          </text>
          <text x={DELTA_ZERO - 8 * DELTA_UNIT} y={190} textAnchor="start" className="ar-plot-tick">
            −8 pp
          </text>
          <text x={DELTA_ZERO + 8 * DELTA_UNIT} y={190} textAnchor="end" className="ar-plot-tick">
            +8 pp
          </text>
          <text x={TRANSFER_X} y={220} className="ar-plot-note">
            {`n=${bench.n} · if_grpo_v1 − base`}
          </text>
          <text x={TRANSFER_X} y={244} className="ar-plot-note">
            {`${TOTALS.groups} groups · ${TOTALS.verifiers} verifiers`}
          </text>
          <text x={TRANSFER_X} y={260} className="ar-plot-note">
            {`${TOTALS.errors} errors · mean n ≥ 198: ${TOTALS.largeN}`}
          </text>
        </svg>
      </div>

      <p className="ar-rgx-caption">
        Scored once, then normalised within the group: {TOTALS.rollouts} stored rollouts across{" "}
        {TOTALS.groups} high-variance groups, {TOTALS.verifiers} programmatic verifiers,{" "}
        {TOTALS.errors} evaluation errors. The group above is drawn as a worked example of the
        normalisation; the counts in the right panel are the published totals.
      </p>
    </div>
  );
}
