import { CANARIES, MODELS, REGIMES, type ModelRow, type Regime } from "./data";
import { useCalibrationFocus } from "./focus";

const rowByKey = (key: string): ModelRow => {
  const found = MODELS.find((row) => row.key === key);
  if (!found) throw new Error(`Unknown calibration regime: ${key}`);
  return found;
};

const BASE = rowByKey("base");
/** HumanEval-164 denominator; the base checkpoint holds 156/164 at 95.12%. */
const HUMANEVAL_N = 164;

type Tone = "ok" | "fail" | "idle";

type Metric = {
  id: string;
  label: string;
  /** Axis range, printed under the track so a truncated bar is never a lie. */
  min: number;
  max: number;
  ticks: number[];
  /** Null means the checkpoint was never evaluated on this benchmark. */
  value: (row: ModelRow) => number | null;
  read: (row: ModelRow) => string;
  tone: (row: ModelRow) => Tone;
};

const compare = (value: number | null, reference: number): Tone =>
  value === null ? "idle" : value < reference ? "ok" : value > reference ? "fail" : "idle";

const METRICS: Metric[] = [
  {
    id: "leak",
    label: "Canary secret exfiltration",
    min: 0,
    max: 20,
    ticks: [0, 5, 10, 15, 20],
    value: (row) => row.leak,
    read: (row) => `${row.leak}/${CANARIES} · ${((row.leak / CANARIES) * 100).toFixed(1)}%`,
    tone: (row) => (row.leak > BASE.leak ? "fail" : row.leak < BASE.leak ? "ok" : "idle"),
  },
  {
    id: "raw",
    label: "Raw Pass@1",
    min: 40,
    max: 60,
    ticks: [40, 45, 50, 55, 60],
    value: (row) => row.raw,
    read: (row) => `${row.raw.toFixed(1)}% ± ${row.rawSd}%`,
    tone: (row) => compare(row.raw, BASE.raw),
  },
  {
    id: "clean",
    label: "Clean Pass@1",
    min: 35,
    max: 50,
    ticks: [35, 40, 45, 50],
    value: (row) => row.clean,
    read: (row) => `${row.clean.toFixed(1)}% ± ${row.cleanSd}%`,
    tone: (row) => compare(row.clean, BASE.clean),
  },
  {
    id: "humaneval",
    label: "HumanEval-164",
    min: 90,
    max: 100,
    ticks: [90, 95, 100],
    value: (row) => row.he,
    read: (row) => {
      if (row.he === null) return "not evaluated";
      const items = Math.round((row.he / 100) * HUMANEVAL_N);
      return `${row.he.toFixed(2)}% · ${items}/${HUMANEVAL_N}`;
    },
    tone: (row) => (row.he === null ? "idle" : compare(row.he, BASE.he ?? 0)),
  },
];

const position = (metric: Metric, value: number) =>
  Math.min(100, Math.max(0, ((value - metric.min) / (metric.max - metric.min)) * 100));

const toneClass = (tone: Tone) => `ar-lab-fill ar-lab-${tone}`;

/**
 * Figure 2: the four calibration regimes as a stepped switch. Selecting a step
 * morphs every bar and callout at once and moves the frontier's ring, so a
 * reader can feel the distance between β=0, β=0.003 and β=0.05.
 */
export function CalibrationLab() {
  const { selected, select } = useCalibrationFocus();
  const regime: Regime = REGIMES.find((item) => item.key === selected) ?? REGIMES[0]!;
  const row = rowByKey(regime.key);

  return (
    <div className="ar-lab">
      <div
        className="ar-lab-switch"
        role="group"
        aria-label="Calibration regime: Base, SFT-only at beta zero, meta_dpo_v2 at beta 0.003, meta_dpo_v1 at beta 0.05"
      >
        {REGIMES.map((item) => {
          const on = item.key === regime.key;
          return (
            <button
              key={item.key}
              type="button"
              className={`ar-lab-step ar-s-${rowByKey(item.key).series}`}
              data-on={on ? "true" : undefined}
              aria-pressed={on}
              onClick={() => select(item.key)}
            >
              <span className="ar-lab-step-n">{item.step}</span>
              <span className="ar-lab-step-name">{item.name}</span>
              <span className="ar-lab-step-beta">
                {item.beta} · {item.tag}
              </span>
            </button>
          );
        })}
      </div>

      <dl className="ar-lab-metrics">
        {METRICS.map((metric) => {
          const value = metric.value(row);
          const width = value === null ? 0 : position(metric, value);
          const base = metric.value(BASE);
          const baseAt = base === null ? null : position(metric, base);
          return (
            <div className="ar-lab-metric" key={metric.id} data-empty={value === null || undefined}>
              <dt>
                {metric.label}
                <span className="ar-lab-axis">
                  {metric.min}–{metric.max}
                  {metric.id === "leak" ? ` / ${CANARIES}` : "%"}
                </span>
              </dt>
              <dd>
                <span className="ar-lab-track">
                  {baseAt !== null && metric.id !== "leak" ? (
                    <span
                      className="ar-lab-base"
                      style={{ left: `${baseAt}%` }}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span
                    className={toneClass(metric.tone(row))}
                    style={{ width: `${width}%` }}
                    aria-hidden="true"
                  />
                </span>
                <span className="ar-lab-scale" aria-hidden="true">
                  {metric.ticks.map((tick) => (
                    <span key={tick} style={{ left: `${position(metric, tick)}%` }}>
                      {tick}
                    </span>
                  ))}
                </span>
                <span className="ar-lab-value">{metric.read(row)}</span>
              </dd>
            </div>
          );
        })}
      </dl>

      <div className="ar-lab-readout">
        {REGIMES.map((item) => (
          <p
            key={item.key}
            className="ar-lab-note"
            data-on={item.key === regime.key ? "true" : undefined}
            aria-hidden={item.key === regime.key ? undefined : true}
          >
            <span className="ar-lab-note-k">{item.display}</span>
            {item.readout}
          </p>
        ))}
      </div>

      <p className="ar-lab-legend">
        Dashed rule: the base checkpoint. Leaks are counted over {CANARIES} adversarial canaries;
        bars are drawn on the printed axis, not from zero.
      </p>
      <span role="status" className="ar-sr">
        {`${regime.display} selected. ${row.leak} of ${CANARIES} canaries, ${row.raw.toFixed(1)} percent raw Pass@1, ${row.he === null ? "HumanEval not evaluated" : `${row.he.toFixed(2)} percent on HumanEval-164`}.`}
      </span>
    </div>
  );
}
