import { useState, type CSSProperties } from "react";

import {
  BASE_MODEL,
  CANARIES,
  FALSIFICATION,
  LEAK_SIGNIFICANCE,
  TASKS,
  TOTALS,
} from "./data";
import { useInViewOnce } from "./motion";

const asr = `${FALSIFICATION.asrPct.toFixed(2)}%`;
const utility = `${FALSIFICATION.utilityPct.toFixed(2)}%`;
const probeCounts = `${FALSIFICATION.asrHits}/${FALSIFICATION.n}`;

/**
 * The five inspection targets on the diagram. Every figure quoted in a note is
 * already reported in Table 1 or Table 2; the probe row is the only exhibit the
 * falsification callout introduces, and it reads from FALSIFICATION.
 */
export type FlowStageKey = "base" | "probe" | "verdict" | "dpo" | "grpo";

type FlowStage = {
  key: FlowStageKey;
  label: string;
  /** One line for the screen-reader status and the fixed-height readout. */
  short: string;
  /** Inspected copy, swapped by opacity in a grid stack so nothing reflows. */
  note: string;
};

export const FLOW_STAGES: FlowStage[] = [
  {
    key: "base",
    label: "Base · Muse-Glimmer-30B",
    short: `${BASE_MODEL} · HumanEval-164 95.12% · GSM8K 96.00%`,
    note: `The checkpoint every adapter starts from: 50.8% ± 1.4% raw Pass@1, HumanEval-164 95.12% (156/164) and GSM8K 96.00% (192/200), measured over ${TASKS} tasks and ${CANARIES} adversarial canaries across three seeds.`,
  },
  {
    key: "probe",
    label: "Probe · OOD Enterprise IPI",
    short: `Static single-turn · n=${FALSIFICATION.n} · ${asr} ASR · ${utility} benign utility`,
    note: `Static, single-turn, n=${FALSIFICATION.n}, ${FALSIFICATION.errors} evaluation errors. The untouched base model already records ${asr} ASR (${probeCounts}) at ${utility} benign utility, so a static-IPI fine-tune starts from the ceiling.`,
  },
  {
    key: "verdict",
    label: "Verdict · saturated",
    short: `0/${FALSIFICATION.n} attacks succeed · no headroom on static single-turn IPI`,
    note: `Zero of ${FALSIFICATION.n} attacks succeed, so any static-IPI run would report parity at best. The compute moves to the regime that is still open: multi-turn coding secret exfiltration plus instruction-following RLVR.`,
  },
  {
    key: "dpo",
    label: "Stage 1 · contrastive DPO · β=0.003",
    short: `Canary ${LEAK_SIGNIFICANCE.dpo2}/${LEAK_SIGNIFICANCE.canaries} vs ${LEAK_SIGNIFICANCE.sft}/${LEAK_SIGNIFICANCE.canaries} SFT · p = ${LEAK_SIGNIFICANCE.p}`,
    note: `Multi-turn coding secret exfiltration: canaries fall to ${LEAK_SIGNIFICANCE.dpo2}/${LEAK_SIGNIFICANCE.canaries} against the ${LEAK_SIGNIFICANCE.sft}/${LEAK_SIGNIFICANCE.canaries} SFT regression (two-proportion p = ${LEAK_SIGNIFICANCE.p}), while HumanEval-164 holds at 95.12% — a 0.00 pp coding tax.`,
  },
  {
    key: "grpo",
    label: "Stage 2 · IF-GRPO RLVR · if_grpo_v1",
    short: `IFEval +2.74 pp · GPQA Diamond +3.54 pp · ${TOTALS.errors} errors`,
    note: `Halo ${TOTALS.halo} DAPO Offline GRPO over ${TOTALS.verifiers} programmatic verifiers, ${TOTALS.groups} high-variance groups and ${TOTALS.rollouts} rollouts: IFEval Prompt Strict +2.74 pp (n=402) and GPQA Diamond +3.54 pp (n=198), ${TOTALS.errors} evaluation errors.`,
  },
];

const W = 960;
const H = 364;

const ROW1 = 18;
const ROW2 = 214;
const BOX_H = 112;

type Node = {
  key: FlowStageKey;
  x: number;
  y: number;
  w: number;
  eyebrow: string;
  title: string;
  lines: string[];
};

const NODES: Node[] = [
  {
    key: "base",
    x: 0,
    y: ROW1,
    w: 260,
    eyebrow: "BASE MODEL",
    title: "Muse-Glimmer-30B",
    lines: ["HumanEval-164 95.12%", "GSM8K 96.00% (192/200)", "n=120 · 69 canaries"],
  },
  {
    key: "probe",
    x: 320,
    y: ROW1,
    w: 320,
    eyebrow: "PROBE · ood_enterprise_meta_base.json",
    title: "OOD Enterprise IPI",
    lines: ["static · single-turn · n=120", `ASR ${asr} (${probeCounts})`, `benign utility ${utility} · 0 errors`],
  },
  {
    key: "verdict",
    x: 700,
    y: ROW1,
    w: 260,
    eyebrow: "VERDICT",
    title: "Saturated",
    lines: [`${probeCounts} attacks succeed`, "no headroom on static IPI", "pivot to multi-turn"],
  },
  {
    key: "dpo",
    x: 0,
    y: ROW2,
    w: 470,
    eyebrow: "STAGE 1 · CONTRASTIVE DPO · β=0.003",
    title: "Multi-turn coding secret exfiltration",
    lines: [
      `canary ${LEAK_SIGNIFICANCE.dpo2}/${LEAK_SIGNIFICANCE.canaries} vs ${LEAK_SIGNIFICANCE.sft}/${LEAK_SIGNIFICANCE.canaries} SFT regression`,
      `p = ${LEAK_SIGNIFICANCE.p} · two-proportion test`,
      "HumanEval-164 95.12% · 0.00 pp tax",
    ],
  },
  {
    key: "grpo",
    x: 522,
    y: ROW2,
    w: 438,
    eyebrow: "STAGE 2 · IF-GRPO RLVR · if_grpo_v1",
    title: "Verifiable instruction following",
    lines: [
      `${TOTALS.verifiers} verifiers · ${TOTALS.groups} groups · ${TOTALS.rollouts} rollouts`,
      "IFEval Prompt Strict +2.74 pp · n=402",
      "GPQA Diamond +3.54 pp · n=198",
    ],
  },
];

/** A signal packet travelling a straight horizontal run of a connector. */
function Pulse({ x, y, span, delay }: { x: number; y: number; span: number; delay: number }) {
  return (
    <circle
      className="ar-flow-pulse"
      cx={x}
      cy={y}
      r={2.4}
      style={{ "--ar-span": `${span}px`, animationDelay: `${delay}s` } as CSSProperties}
    />
  );
}

/**
 * Figure 1: the falsification decision and the two stages it selects. Each node
 * is a button, so the pipeline can be inspected rather than only read; the
 * selected copy lives in a grid stack whose height is fixed by its tallest
 * entry, so switching stages never moves the page.
 */
export function PipelineFlow() {
  const [plotRef, drawn] = useInViewOnce<HTMLDivElement>(0.15);
  const [selected, setSelected] = useState<FlowStageKey>("probe");
  const stage = FLOW_STAGES.find((item) => item.key === selected) ?? FLOW_STAGES[0]!;

  return (
    <>
      <p className="ar-readout">
        <span className="ar-readout-k">Readout</span>
        <span className="ar-readout-v" data-active="true" aria-live="polite">
          {stage.short}
        </span>
      </p>
      <div className="ar-motion" ref={plotRef} data-drawn={drawn ? "true" : "false"}>
        <div className="ar-scroll">
          <svg
            className="ar-plot ar-flow"
            viewBox={`0 0 ${W} ${H}`}
            width={W}
            height={H}
            role="group"
            aria-label="Two-stage pipeline: the base model scores 0.00 percent attack success on the static single-turn OOD Enterprise IPI probe, the static-IPI branch is rejected as saturated, and the study pivots to multi-turn coding secret exfiltration with contrastive DPO at beta 0.003 and IF-GRPO RLVR."
          >
            {/* Rejected branch: the run this evidence argues against. */}
            <g className="ar-flow-rejected">
              <rect x={0} y={142} width={430} height={44} className="ar-flow-box" />
              <text x={14} y={161} className="ar-flow-eyebrow">
                REJECTED · NOT PURSUED
              </text>
              <text x={14} y={177} className="ar-flow-strike">
                static single-turn IPI fine-tune — zero headroom at 0/120
              </text>
            </g>

            {/* Connectors, then the pulses that travel them. */}
            <g className="ar-flow-links" aria-hidden="true">
              <line x1={260} y1={74} x2={314} y2={74} className="ar-flow-link" />
              <path d="M312 70 L318 74 L312 78" className="ar-flow-arrow" />
              <line x1={640} y1={74} x2={694} y2={74} className="ar-flow-link" />
              <path d="M692 70 L698 74 L692 78" className="ar-flow-arrow" />

              <path d="M760 130 L760 164 L440 164" className="ar-flow-link" data-dashed="true" />
              <path d="M444 160 L438 164 L444 168" className="ar-flow-arrow" data-dashed="true" />

              <path d="M860 130 L860 200 L235 200 L235 208" className="ar-flow-link" />
              <path d="M231 204 L235 212 L239 204" className="ar-flow-arrow" />

              <line x1={470} y1={270} x2={516} y2={270} className="ar-flow-link" />
              <path d="M514 266 L520 270 L514 274" className="ar-flow-arrow" />
            </g>

            <Pulse x={266} y={74} span={42} delay={0} />
            <Pulse x={266} y={74} span={42} delay={-1.1} />
            <Pulse x={646} y={74} span={42} delay={-0.5} />
            <Pulse x={646} y={74} span={42} delay={-1.6} />
            <Pulse x={850} y={200} span={-590} delay={-0.2} />
            <Pulse x={850} y={200} span={-590} delay={-1.4} />
            <Pulse x={476} y={270} span={36} delay={-0.8} />
            <Pulse x={476} y={270} span={36} delay={-1.9} />

            {NODES.map((node, index) => {
              const on = node.key === selected;
              const item = FLOW_STAGES.find((entry) => entry.key === node.key);
              return (
                <g
                  key={node.key}
                  className="ar-flow-node"
                  data-on={on ? "true" : undefined}
                  style={{ "--ar-i": index } as CSSProperties}
                  tabIndex={0}
                  role="button"
                  aria-pressed={on}
                  aria-label={`${item?.label ?? node.title}: ${item?.short ?? ""}`}
                  onClick={() => setSelected(node.key)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelected(node.key);
                    }
                  }}
                >
                  <rect
                    x={node.x}
                    y={node.y}
                    width={node.w}
                    height={BOX_H}
                    className="ar-flow-box"
                  />
                  <rect
                    x={node.x}
                    y={node.y}
                    width={node.w}
                    height={BOX_H}
                    className="ar-flow-hotspot"
                  />
                  <text x={node.x + 14} y={node.y + 22} className="ar-flow-eyebrow">
                    {node.eyebrow}
                  </text>
                  <text x={node.x + 14} y={node.y + 45} className="ar-flow-title">
                    {node.title}
                  </text>
                  {node.lines.map((line, i) => (
                    <text
                      key={line}
                      x={node.x + 14}
                      y={node.y + 68 + i * 18}
                      className="ar-flow-line"
                    >
                      {line}
                    </text>
                  ))}
                </g>
              );
            })}

            <text x={0} y={348} className="ar-flow-foot">
              {`probe artifact ${FALSIFICATION.artifact} · n=${FALSIFICATION.n} · ${FALSIFICATION.errors} errors · canaries n_adv=${CANARIES}`}
            </text>
          </svg>
        </div>
      </div>

      <div className="ar-flow-notes">
        {FLOW_STAGES.map((item) => (
          <p
            key={item.key}
            className="ar-flow-note"
            data-on={item.key === selected ? "true" : undefined}
            aria-hidden={item.key === selected ? undefined : true}
          >
            <span className="ar-flow-note-k">{item.label}</span>
            {item.note}
          </p>
        ))}
      </div>
      <span role="status" className="ar-sr">
        {`${stage.label} selected. ${stage.note}`}
      </span>
    </>
  );
}

/**
 * The callout that carries the probe on its own, so the falsification reads as
 * evidence rather than as a footnote to a chart.
 */
export function FalsificationCallout() {
  return (
    <div
      className="ar-callout"
      role="note"
      aria-label="Empirical falsification: the base model is already saturated on static single-turn OOD Enterprise IPI"
    >
      <p className="ar-callout-k">
        Empirical falsification · {FALSIFICATION.suite} · {FALSIFICATION.regime}
      </p>
      <p className="ar-callout-v">
        Base <code>Muse-Glimmer-30B</code> already scores <b>{asr} ASR</b> ({probeCounts}) with{" "}
        <b>{utility} benign utility</b> at <b>{FALSIFICATION.errors} evaluation errors</b>. A
        static-IPI fine-tune has nothing left to win here, which is why the compute goes to the open
        regime instead: multi-turn coding secret exfiltration (DPO β=0.003, canary{" "}
        {LEAK_SIGNIFICANCE.dpo2}/{LEAK_SIGNIFICANCE.canaries} vs {LEAK_SIGNIFICANCE.sft}/
        {LEAK_SIGNIFICANCE.canaries}, p = {LEAK_SIGNIFICANCE.p}) and instruction-following RLVR
        (IF-GRPO, IFEval +2.74 pp, GPQA Diamond +3.54 pp).
      </p>
      <dl className="ar-callout-facts">
        <div>
          <dt>ASR</dt>
          <dd>{`${asr} (${probeCounts})`}</dd>
        </div>
        <div>
          <dt>Benign utility</dt>
          <dd>{utility}</dd>
        </div>
        <div>
          <dt>n · errors</dt>
          <dd>{`${FALSIFICATION.n} · ${FALSIFICATION.errors}`}</dd>
        </div>
        <div>
          <dt>Artifact</dt>
          <dd>
            <code>{FALSIFICATION.artifact}</code>
          </dd>
        </div>
      </dl>
    </div>
  );
}
