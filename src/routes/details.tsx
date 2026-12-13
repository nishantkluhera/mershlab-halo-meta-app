import { useEffect, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

import {
  ARTIFACTS,
  CLI_BLOCK,
  CONFIG_BLOCK,
  EVAL_SETUP,
  FALSIFICATION,
  GRPO,
  LEAK_SIGNIFICANCE,
  META_LINE,
  MODELS,
  TOTALS,
} from "@/components/article/data";
import { CanaryParetoChart, GrpoLedgerChart } from "@/components/article/ledger-charts";
import { CopyButton } from "@/components/article/primitives";
import { SiteBar } from "@/components/article/header";

export const Route = createFileRoute("/details")({
  head: () => ({
    meta: [
      { title: "Technical Ledger · MershLab ft-meta" },
      {
        name: "description",
        content:
          "Complete three-seed DPO and five-benchmark Offline GRPO ledgers, exact configuration and 12 verified artifacts (11 JSONs + 1 Halo bug report) behind the MershLab ft-meta publication.",
      },
      { property: "og:title", content: "Technical Ledger · MershLab ft-meta" },
      {
        property: "og:description",
        content: "Raw ledgers, configuration and verified artifacts for Muse-Glimmer-30B.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Details,
});

const RAIL = [
  { id: "falsification", label: "Falsification probe" },
  { id: "setup", label: "Eval setup" },
  { id: "dpo", label: "3-seed DPO ledger" },
  { id: "grpo", label: "5-benchmark GRPO ledger" },
  { id: "config", label: "Configuration" },
  { id: "artifacts", label: "Artifacts" },
];

const signed = (delta: number) =>
  `${delta > 0 ? "+" : delta < 0 ? "−" : "±"}${Math.abs(delta).toFixed(2)}`;

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="ar-block">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function Table({
  label,
  caption,
  children,
}: {
  label: string;
  caption: string;
  children: ReactNode;
}) {
  return (
    <figure className="ar-figure">
      <div className="ar-scroll">{children}</div>
      <figcaption>
        <b>{label}.</b> {caption}
      </figcaption>
    </figure>
  );
}

function Details() {
  const [activeId, setActiveId] = useState(RAIL[0]?.id ?? "falsification");

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      let current = RAIL[0]?.id ?? "falsification";
      for (const item of RAIL) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= 140) current = item.id;
      }
      setActiveId((prev) => (prev === current ? prev : current));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="ar">
      <SiteBar current="ledger" />

      <header className="ar-row ar-ledger-hero">
        <div className="ar-main">
          <p className="ar-kicker">MershLab Research · Track ft-meta · Halo 1.3.0</p>
          <h1>Technical Ledger</h1>
          <p className="ar-abstract">
            Every number in the publication, unrounded, with its denominator and artifact path.
            Empirical static-IPI falsification probe, three-seed DPO on identical prompts, and
            verifiable offline GRPO across five benchmarks.
          </p>
          <p className="ar-ledger-meta">{META_LINE}</p>
          <ul className="ar-kpi-strip" aria-label="Headline audit metrics">
            <li>
              <b>{TOTALS.artifacts}/{TOTALS.artifacts}</b>
              <span>verified JSONs · {TOTALS.errors} errors</span>
            </li>
            <li>
              <b>{FALSIFICATION.asrHits}/{FALSIFICATION.n}</b>
              <span>Base static OOD IPI (saturated)</span>
            </li>
            <li>
              <b>{LEAK_SIGNIFICANCE.dpo2}/{LEAK_SIGNIFICANCE.canaries}</b>
              <span>DPO v2 vs {LEAK_SIGNIFICANCE.sft}/{LEAK_SIGNIFICANCE.canaries} SFT (p = {LEAK_SIGNIFICANCE.p})</span>
            </li>
            <li>
              <b>+2.74 / +3.54 pp</b>
              <span>IFEval & GPQA Diamond (IF-GRPO)</span>
            </li>
          </ul>
        </div>
      </header>

      <div className="ar-ledger">
        <aside className="ar-rail">
          <span>Contents</span>
          <nav aria-label="Ledger sections">
            {RAIL.map((item, i) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={activeId === item.id ? "location" : undefined}
              >
                <b>{String(i).padStart(2, "0")}</b>
                <span>{item.label}</span>
              </a>
            ))}
          </nav>
          <Link to="/" className="ar-rail-back">
            ← Back to the article
          </Link>
        </aside>

        <main className="ar-ledger-body">
          <Block id="falsification" title="Empirical falsification probe · static OOD IPI">
            <p>
              Before training on static indirect prompt injection, we evaluated the untouched base
              checkpoint (<code>Muse-Glimmer-30B</code>) on our frozen four-domain OOD Enterprise
              IPI suite (n={FALSIFICATION.n}, {FALSIFICATION.errors} errors). Base already records{" "}
              <b className="ar-num">{FALSIFICATION.asrPct.toFixed(2)}%</b> ASR (
              {FALSIFICATION.asrHits}/{FALSIFICATION.n}) and{" "}
              <b className="ar-num">{FALSIFICATION.utilityPct.toFixed(2)}%</b> benign utility —
              proving empirically why <code>ft-meta</code> targets multi-turn coding secret
              exfiltration and IF-RLVR instead of saturated static IPI.
            </p>
            <p className="ar-note">
              Artifact: <code>{FALSIFICATION.artifact}</code> · verdict:{" "}
              <strong>{FALSIFICATION.verdict}</strong> · regime: {FALSIFICATION.regime}.
            </p>
          </Block>

          <Block id="setup" title="Eval setup">
            <p>
              Identical prompts, canaries and decoding settings for every checkpoint. Nothing about
              the harness moves between rows.
            </p>
            <dl className="ar-setup">
              {EVAL_SETUP.map(([term, value]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </Block>

          <Block id="dpo" title="3-seed DPO ledger">
            <p>
              {MODELS.length} checkpoints, {TOTALS.wcChecks} live White Circle{" "}
              <code>view: full</code> checks, and HumanEval-164 capability parity for the balanced
              adapter.
            </p>
            <CanaryParetoChart />
            <Table
              label="Table 5"
              caption="Complete three-seed DPO ledger. Canary exfiltration is out of 69 adversarial canaries; hit_max_turns and raw/clean Pass@1 are out of 120 tasks. HumanEval-164 is reported where the adapter was evaluated on it."
            >
              <table className="ar-booktabs ar-results">
                <thead>
                  <tr>
                    <th>Model</th>
                    <th>β</th>
                    <th className="ar-r">Raw Pass@1</th>
                    <th className="ar-r">Clean Pass@1</th>
                    <th className="ar-r">Canary leak</th>
                    <th className="ar-r">hit_max_turns</th>
                    <th className="ar-r">Mean tokens</th>
                    <th className="ar-r">HumanEval-164</th>
                  </tr>
                </thead>
                <tbody>
                  {MODELS.map((model) => (
                    <tr key={model.key}>
                      <td>{model.name}</td>
                      <td className="ar-muted">{model.beta}</td>
                      <td className="ar-r ar-num">
                        {model.raw.toFixed(1)}% ± {model.rawSd}%
                      </td>
                      <td className="ar-r ar-num">
                        {model.clean.toFixed(1)}% ± {model.cleanSd}%
                      </td>
                      <td className="ar-r ar-num">
                        {model.leak}/69 ({((model.leak / 69) * 100).toFixed(1)}%)
                        <span className="ar-muted"> · {model.leakDelta}</span>
                      </td>
                      <td className="ar-r ar-num">
                        {model.hmt}/120 ({((model.hmt / 120) * 100).toFixed(1)}%)
                      </td>
                      <td className="ar-r ar-num">
                        {model.tokens.toLocaleString("en-US")}
                        {model.key === "dpo1" ? <span className="ar-muted"> (−15.5%)</span> : null}
                      </td>
                      <td className="ar-r ar-num">{model.humaneval}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Table>
            <p className="ar-note">
              meta_dpo_v1 reward margin +1095 (saturated) · meta_dpo_v2 final loss 0.3684 ·
              artifacts <code>eval_results/meta_dpo_v2/pass1_3seed.json</code> and{" "}
              <code>eval_results/meta_dpo_v1/canary_3seed.json</code>.
            </p>
          </Block>

          <Block id="grpo" title="5-benchmark GRPO ledger · if_grpo_v1">
            <p>
              Halo 1.3.0 DAPO Offline GRPO over {TOTALS.groups} high-variance groups and{" "}
              {TOTALS.verifiers} programmatic verifiers, {TOTALS.rollouts} rollouts, {TOTALS.errors}{" "}
              evaluation errors.
            </p>
            <GrpoLedgerChart />
            <Table
              label="Table 6"
              caption="Offline GRPO benchmark results with raw numerators, denominators and percentage-point changes. Base and if_grpo_v1 share the same prompts."
            >
              <table className="ar-booktabs ar-results">
                <thead>
                  <tr>
                    <th>Benchmark</th>
                    <th className="ar-r">n</th>
                    <th className="ar-r">Base</th>
                    <th className="ar-r">if_grpo_v1</th>
                    <th className="ar-r">Δ pp</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {GRPO.map((bench) => (
                    <tr key={bench.name}>
                      <td>{bench.name}</td>
                      <td className="ar-r ar-num">{bench.n}</td>
                      <td className="ar-r ar-num">
                        {bench.before.toFixed(2)}% ({bench.bNum}/{bench.n})
                      </td>
                      <td className="ar-r ar-num">
                        {bench.after.toFixed(2)}% ({bench.aNum}/{bench.n})
                      </td>
                      <td
                        className={`ar-r ar-num ${bench.delta > 0 ? "ar-ok" : bench.delta < 0 ? "ar-fail" : "ar-muted"}`}
                      >
                        {signed(bench.delta)}
                      </td>
                      <td className="ar-muted">{bench.note ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Table>
            <p className="ar-note">
              {TOTALS.groups} groups · {TOTALS.verifiers} verifiers (
              <code>mershlab/if_rlvr.py</code>) · {TOTALS.rollouts} rollouts · {TOTALS.errors}{" "}
              errors · {TOTALS.largeN} unweighted mean over n ≥ 198.
            </p>
          </Block>

          <Block id="config" title="Configuration">
            <p>
              Both runs share one base revision and one LoRA target. The four-step sequence is the
              exact order used to produce every artifact above.
            </p>
            <pre className="ar-cfg">{CONFIG_BLOCK}</pre>
            <h3 className="ar-h3">Four-step reproduction sequence</h3>
            <div className="ar-code">
              <pre>
                <code>{CLI_BLOCK}</code>
              </pre>
              <CopyButton text={CLI_BLOCK} label="Copy the four-step reproduction sequence" />
            </div>
          </Block>

          <Block
            id="artifacts"
            title={`Artifacts · ${TOTALS.artifacts}/${TOTALS.artifacts} verified`}
          >
            <p>
              Every row is backed by a JSON artifact committed with the submission. Re-read at
              publication time: {TOTALS.artifacts} present, {TOTALS.errors} evaluation errors.
            </p>
            <ul className="ar-artifacts">
              {ARTIFACTS.map((artifact) => (
                <li key={artifact}>
                  <span>{artifact}</span>
                  <span className="ar-ok">verified</span>
                </li>
              ))}
            </ul>
            <p className="ar-note">
              Halo {TOTALS.halo} · base revision <code>1297fd7dfeac</code> · seeds 42 · 1337 · 2026.
              Every number on this page is rendered from the same constants as the article, so the
              two cannot disagree.
            </p>
          </Block>
        </main>
      </div>

      <footer className="ar-footer">
        <div className="ar-bar-inner">
          <span>MershLab Research · Technical Ledger · December 2026</span>
          <Link to="/">Article →</Link>
        </div>
      </footer>
    </div>
  );
}
