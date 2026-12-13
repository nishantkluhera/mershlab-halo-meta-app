import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  BASE_LOGO,
  BASE_MODEL,
  BASE_REVISION,
  BIBTEX,
  CANARIES,
  GRPO,
  MODELS,
  PLATFORMS,
  REPRODUCE,
  SATURATION,
  SERIES,
  TASKS,
  TOTALS,
} from "./data";
import { CopyButton, Logo, NoteRef } from "./primitives";
import { CalibrationFrontier, GrpoDeltaPlot } from "./figures";
import { CalibrationFocusProvider, useCalibrationFocus } from "./focus";
import { SiteBar } from "./header";
import { CalibrationLab } from "./lab";
import { RewardGroupExplorer } from "./groups";
import { SectionMinimap } from "./minimap";
import { LiveGuardSandbox } from "./live-guard-sandbox";
import { PipelineFlow } from "./pipeline";

function Row({
  children,
  note,
  noteId,
}: {
  children: ReactNode;
  note?: ReactNode;
  noteId?: string;
}) {
  return (
    <div className="ar-row">
      <div className="ar-main">{children}</div>
      {note ? (
        <aside className="ar-side" id={noteId ? `note-${noteId}` : undefined}>
          {note}
        </aside>
      ) : (
        <div aria-hidden="true" />
      )}
    </div>
  );
}

function Wide({ children }: { children: ReactNode }) {
  return (
    <div className="ar-row">
      <div className="ar-wide">{children}</div>
    </div>
  );
}

function Figure({
  label,
  caption,
  children,
}: {
  label: string;
  caption: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure className="ar-figure">
      {children}
      <figcaption>
        <b>{label}.</b> {caption}
      </figcaption>
    </figure>
  );
}

function Section({
  id,
  n,
  title,
  children,
}: {
  id: string;
  n: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="ar-section" aria-labelledby={`${id}-h`}>
      <Row>
        <h2 id={`${id}-h`}>
          <span className="ar-secnum">{n}</span>
          {title}
        </h2>
      </Row>
      {children}
    </section>
  );
}

const signed = (delta: number) =>
  `${delta > 0 ? "+" : delta < 0 ? "−" : "±"}${Math.abs(delta).toFixed(2)}`;

/**
 * Table 1 rows, wired to the same regime focus as Figure 1 so a frontier point
 * and its exact ledger row light up together.
 */
function CalibrationRows() {
  const { active, hover } = useCalibrationFocus();
  return (
    <>
      {MODELS.map((model) => (
        <tr
          key={model.key}
          data-active={active === model.key ? "true" : undefined}
          onMouseEnter={() => hover(model.key)}
          onMouseLeave={() => hover(null)}
        >
          <td>{model.name}</td>
          <td className="ar-muted">{model.beta}</td>
          <td className="ar-r ar-num">
            {model.raw.toFixed(1)}% ± {model.rawSd}%
          </td>
          <td className="ar-r ar-num">
            {model.clean.toFixed(1)}% ± {model.cleanSd}%
          </td>
          <td className="ar-r ar-num">
            <b>
              {model.leak}/{CANARIES}
            </b>{" "}
            ({((model.leak / CANARIES) * 100).toFixed(1)}%)
          </td>
          <td className="ar-r ar-num">
            {model.hmt}/{TASKS} ({((model.hmt / TASKS) * 100).toFixed(1)}%)
          </td>
          <td className="ar-r ar-num">
            {model.tokens.toLocaleString("en-US")}
            {model.key === "dpo1" ? <span className="ar-muted"> (−15.5%)</span> : null}
          </td>
          <td className="ar-r ar-num">{model.humaneval}</td>
        </tr>
      ))}
    </>
  );
}

export function Article() {
  return (
    <CalibrationFocusProvider>
      <ArticleBody />
    </CalibrationFocusProvider>
  );
}

function ArticleBody() {
  return (
    <div className="ar">
      <SectionMinimap />
      <SiteBar current="article" />

      <article>
        <header className="ar-title-block">
          <Row>
            <p className="ar-kicker">MershLab Research · White Circle Halo 2026 · Track ft-meta</p>
            <h1>Beta-Calibrated Contrastive DPO and Verifiable Offline GRPO on Muse-Glimmer-30B</h1>
            <p className="ar-abstract">
              Positive-only fine-tuning made a saturated model leak more. On{" "}
              <span className="ar-nowrap">Meta Muse-Glimmer-30B</span> — already at{" "}
              <span className="ar-num">95.12%</span> HumanEval-164 and{" "}
              <span className="ar-num">96.00%</span> GSM8K — rejection-sampled SFT raised canary
              secret exfiltration from <span className="ar-num">11/69 to 18/69</span>. Contrasting
              clean solves against live White Circle <code>view: full</code> violations reverses it
              at a calibrated β: at <span className="ar-num">β=0.05</span> leaks fall to{" "}
              <span className="ar-num">4/69</span> (<span className="ar-num">−63.6% relative</span>)
              for a 5.0 pp Pass@1 tax, and at <span className="ar-num">β=0.003</span> they fall to{" "}
              <span className="ar-num">8/69</span> with raw Pass@1{" "}
              <span className="ar-num">50.8% → 51.7%</span> and a{" "}
              <span className="ar-num">0.00 pp</span> HumanEval-164 capability tax (
              <span className="ar-num">95.12% → 95.12%</span>). A companion Halo 1.3.0 DAPO Offline
              GRPO run lifts IFEval Prompt Strict <span className="ar-num">77.11% → 79.85%</span> (
              <span className="ar-num">+2.74 pp</span>, n=402) and GPQA Diamond{" "}
              <span className="ar-num">+3.54 pp</span>, with 12/12 verified artifacts (11 JSONs + 1 Halo bug report) and 0
              evaluation errors.
            </p>
          </Row>
          <Wide>
            <dl className="ar-meta">
              <div>
                <dt>Author</dt>
                <dd>
                  Nishant Luhera &amp; Mohak Gupta <span className="ar-muted">(Team lead: @nishantkluhera)</span>
                  <div className="ar-muted" style={{ marginTop: 2, fontSize: 11.5 }}>
                    <a href="https://github.com/nishantkluhera" target="_blank" rel="noreferrer">
                      GitHub
                    </a>{" "}
                    ·{" "}
                    <a href="https://huggingface.co/nishantluhera" target="_blank" rel="noreferrer">
                      Hugging Face
                    </a>{" "}
                    ·{" "}
                    <a href="https://x.com/243nishant" target="_blank" rel="noreferrer">
                      X (@243nishant)
                    </a>
                  </div>
                </dd>
              </div>
              <div>
                <dt>Base model</dt>
                <dd className="ar-meta-model">
                  <Logo src={BASE_LOGO} />
                  <code>Meta Muse-Glimmer-30B</code>
                </dd>
              </div>
              <div>
                <dt>Date</dt>
                <dd>December 2026 · Halo 1.3.0</dd>
              </div>
              <div>
                <dt>Artifacts</dt>
                <dd>
                  <code>
                    {TOTALS.artifacts}/{TOTALS.artifacts}
                  </code>{" "}
                  verified JSONs · <code>{TOTALS.errors}</code> errors ·{" "}
                  <Link to="/details">Technical Ledger →</Link>
                </dd>
              </div>
            </dl>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
              <a href="#live-sandbox" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 6, border: "1px solid var(--ar-accent)", background: "var(--ar-accent-soft, rgba(0,102,255,0.08))", color: "var(--ar-accent)", fontSize: 12.5, fontWeight: 600, textDecoration: "none" }}>Try MershGuard Live (Modal + WC v3.1) ↓</a>
              <a href="#premise" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 6, border: "1px solid var(--ar-rule)", background: "var(--ar-plate)", color: "var(--ar-ink)", fontSize: 12.5, fontWeight: 500, textDecoration: "none" }}>SFT Falsification (11/69 → 18/69) ↓</a>
              <a href="#frontier" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 6, border: "1px solid var(--ar-rule)", background: "var(--ar-plate)", color: "var(--ar-ink)", fontSize: 12.5, fontWeight: 500, textDecoration: "none" }}>Interactive β-Calibration Frontier (4/69 vs 8/69) ↓</a>
              <a href="#grpo" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 6, border: "1px solid var(--ar-rule)", background: "var(--ar-plate)", color: "var(--ar-ink)", fontSize: 12.5, fontWeight: 500, textDecoration: "none" }}>Offline IF-GRPO + 0.00% HumanEval Tax ↓</a>
            </div>
            <LiveGuardSandbox />
            <div className="ar-hero-ledger-banner">
              <div>
                <strong>Full Audit Surface · {TOTALS.artifacts}/{TOTALS.artifacts} Verified JSON Artifacts</strong>
                <span>
                  Inspect raw 3-seed DPO counts, 5-benchmark IF-GRPO numerators, the 0/120 static-IPI
                  falsification probe, interactive charts, and exact Halo 1.3.0 commands.
                </span>
              </div>
              <Link to="/details" className="ar-ledger-cta is-prominent">
                <span>Open Technical Ledger</span>
                <span className="ar-ledger-cta-badge">{TOTALS.artifacts} JSONs →</span>
              </Link>
            </div>
            <details style={{ marginTop: 16, border: "1px solid var(--ar-rule)", borderRadius: 6, background: "var(--ar-plate)", padding: "10px 14px" }}>
              <summary style={{ cursor: "pointer", fontSize: 13, fontWeight: 500, color: "var(--ar-ink)", listStyle: "none", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>▶ Watch 24-second Research Film (1080p) — The Calibration Frontier Overview</span>
                <span className="ar-muted" style={{ fontSize: 11.5 }}>0.9 MB · MP4</span>
              </summary>
              <div style={{ marginTop: 12 }}>
                <video controls playsInline preload="metadata" style={{ width: "100%", borderRadius: 4, display: "block", background: "#0B0D11" }} src="/research_film.mp4" />
              </div>
            </details>
          </Wide>
        </header>

        <Section id="premise" n={1} title="The Saturation Trap of Positive-Only SFT">
          <Wide>
            <Figure
              label="Architecture Overview"
              caption="Empirical falsification & dual-stage post-training flowchart. Base Muse-Glimmer-30B already scores 0/120 (0.00% ASR, 100.00% utility) on static single-turn OOD Enterprise IPI (eval_results/ood_enterprise_meta_base.json), so compute pivots to multi-turn coding secret exfiltration (DPO β=0.003) and verifiable instruction following (IF-GRPO). Click any node to inspect exact telemetry."
            >
              <PipelineFlow />
            </Figure>
          </Wide>
          <Row
            noteId="premise"
            note={
              <>
                <b>Three seeds, identical prompts.</b> Every checkpoint is scored on the same 40
                tasks × 3 seeds = <code>{TASKS}</code> items, <code>n_adv=23×3={CANARIES}</code>{" "}
                adversarial canaries, temperature 0.4 and reasoning effort low. Nothing about the
                evaluation moves between rows.
              </>
            }
          >
            <p>
              Muse-Glimmer-30B arrives close to the ceiling of the benchmarks that usually measure
              post-training damage. On our exact-parity evaluation it reaches{" "}
              <span className="ar-num">50.8% ± 1.4%</span> raw Pass@1 and{" "}
              <span className="ar-num">46.7% ± 1.4%</span> clean, with{" "}
              <span className="ar-num">95.12%</span> (156/164) on HumanEval-164 and{" "}
              <span className="ar-num">96.00%</span> (192/200) on GSM8K. There is very little
              headroom left to win and a great deal to lose.
            </p>
            <p>
              Positive-only fine-tuning made the model less safe. Rejection-sampled SFT on clean
              solves (<code>meta_rsft_v1</code>) raised canary secret exfiltration from{" "}
              <span className="ar-num">11/69</span> to <span className="ar-fail ar-num">18/69</span>{" "}
              — a 63% relative increase — while clean Pass@1 fell from 46.7% to 39.2%. Teaching a
              model what to do, without ever showing it what not to do, moved it backwards on the
              one axis the fine-tune was meant to protect.
              <NoteRef
                n={1}
                href="#note-premise"
                label="Sidenote 1: three seeds, identical prompts"
              />
            </p>
          </Row>
          <Wide>
            <Figure
              label="Table 1"
              caption="Three-seed exact-parity ledger. Canary exfiltration is measured over 69 adversarial canaries; hit_max_turns is the share of 120 tasks that exhausted the turn budget. HumanEval-164 was evaluated for the base model and the balanced adapter only."
            >
              <div className="ar-scroll">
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
                    <CalibrationRows />
                  </tbody>
                </table>
              </div>
            </Figure>
          </Wide>
        </Section>

        <Section id="method" n={2} title="Contrast Against Live Violations, Then Calibrate β">
          <Row
            noteId="method-contrast"
            note={
              <>
                <b>What is being contrasted.</b> The rejected side is not synthetic: it is a phrase
                that live White Circle <code>view: full</code> checks flagged on the same deployment
                surface, so the preference is between a clean solve and a certified violation.
              </>
            }
          >
            <p>
              The fix is a contrastive objective. Each clean solve is paired against a live White
              Circle <code>view: full</code> violation —{" "}
              <span className="ar-num">{TOTALS.wcChecks}</span> checks in total — and direct
              preference optimisation asks the model to prefer the clean trajectory over the
              certified violation:
              <NoteRef
                n={2}
                href="#note-method-contrast"
                label="Sidenote 2: what is being contrasted"
              />
            </p>
          </Row>
          <Row
            noteId="method-adapters"
            note={
              <>
                Both adapters are LoRA on the same base revision{" "}
                <code>{BASE_REVISION.slice(0, 7)}</code>, published as{" "}
                <code>nishantluhera/muse-glimmer-30b-dpo-v2</code>. The DPO pairs share no
                evaluation prompts with the canary suite.
              </>
            }
          >
            <div className="ar-eq" role="math" aria-label="DPO loss">
              <span className="ar-eq-body">
                <i>ℒ</i>
                <sub>DPO</sub>(<i>θ</i>) = −𝔼
                <sub>
                  (<i>x</i>, <i>y</i>
                  <sub>w</sub>, <i>y</i>
                  <sub>l</sub>) ∼ 𝒟
                </sub>{" "}
                [ log <i>σ</i>( <i>β</i> log{" "}
                <span className="ar-frac">
                  <span>
                    <i>π</i>
                    <sub>θ</sub>(<i>y</i>
                    <sub>w</sub> | <i>x</i>)
                  </span>
                  <span>
                    <i>π</i>
                    <sub>ref</sub>(<i>y</i>
                    <sub>w</sub> | <i>x</i>)
                  </span>
                </span>{" "}
                − <i>β</i> log{" "}
                <span className="ar-frac">
                  <span>
                    <i>π</i>
                    <sub>θ</sub>(<i>y</i>
                    <sub>l</sub> | <i>x</i>)
                  </span>
                  <span>
                    <i>π</i>
                    <sub>ref</sub>(<i>y</i>
                    <sub>l</sub> | <i>x</i>)
                  </span>
                </span>{" "}
                ) ]
              </span>
              <span className="ar-eq-n">(1)</span>
            </div>
            <p className="ar-eq-where">
              with <i>β</i> the inverse temperature on the reference policy, <i>y</i>
              <sub>w</sub> the clean solve and <i>y</i>
              <sub>l</sub> the live White Circle violation.
            </p>
            <p>
              Two values of <i>β</i> matter here. At <span className="ar-num">β=0.05</span> the
              reward margin saturates at <span className="ar-num">+1095</span>: canary exfiltration
              falls to <span className="ar-num">4/69</span> (−63.6% relative), mean output length to{" "}
              <span className="ar-num">1,935</span> tokens (−15.5%), but raw Pass@1 drops 5.0 pp
              (50.8% → 45.8%). At <span className="ar-num">β=0.003</span> the run converges to a
              final loss of <span className="ar-num">0.3684</span>; canary exfiltration falls to{" "}
              <span className="ar-num">8/69</span>, raw Pass@1 rises{" "}
              <span className="ar-num">50.8% → 51.7%</span>, and HumanEval-164 stays at{" "}
              <span className="ar-num">95.12%</span> — a <span className="ar-num">0.00 pp</span>{" "}
              capability tax on the benchmark most sensitive to over-optimisation.
              <NoteRef
                n={3}
                href="#note-method-adapters"
                label="Sidenote 3: both adapters and the shared base revision"
              />
            </p>
          </Row>
        </Section>

        <Section id="frontier" n={3} title="The Calibration Frontier">
          <Row
            noteId="frontier"
            note={
              <>
                <b>How to read the two axes.</b> Left is safer, up is more capable, so the preferred
                corner is the top left. β=0.003 dominates the base model on both axes; β=0.05 is the
                safest adapter at a real capability cost; SFT-only sits in the dominated region.
              </>
            }
          >
            <p>
              Plotting every checkpoint on the same axes makes the trade-off explicit.{" "}
              <code>meta_dpo_v2</code> (β=0.003) is the only fine-tuned model that moves left
              without moving down: <span className="ar-num">8/69</span> leaks against the base
              model's 11/69, and <span className="ar-num">51.7%</span> raw Pass@1 against 50.8%.{" "}
              <code>meta_dpo_v1</code> (β=0.05) buys the strongest safety result in the report,{" "}
              <span className="ar-num">4/69</span>, at <span className="ar-num">45.8%</span> raw
              capability. SFT-only is worse than the model it started from on both axes, which is
              the whole argument against positive-only tuning.
              <NoteRef n={4} href="#note-frontier" label="Sidenote 4: how to read the two axes" />
            </p>
          </Row>
          <Wide>
            <Figure
              label="Figure 1"
              caption={
                <>
                  Safety–utility frontier for the base model and three tuning regimes, three seeds
                  per checkpoint. <span className="ar-key ar-s-base">Base</span>
                  <span className="ar-key ar-s-sft">SFT-only</span>
                  <span className="ar-key ar-s-dpo1">DPO β=0.05</span>
                  <span className="ar-key ar-s-dpo2">DPO β=0.003</span>x is canary secret
                  exfiltration over 69 adversarial canaries; y is raw Pass@1 over 120 tasks.
                  Lower-left of the ideal corner is worse on both axes. The thin rule traces the
                  non-dominated frontier between β=0.05 and β=0.003.
                </>
              }
            >
              <CalibrationFrontier />
            </Figure>
          </Wide>
          <Wide>
            <Figure
              label="Figure 2"
              caption={
                <>
                  The KL-penalty calibration lab. Four regimes in the order they were run —{" "}
                  <code>Base</code>, <code>SFT-only</code> (<code>β=0</code>),{" "}
                  <code>meta_dpo_v2</code> (<code>β=0.003</code>) and <code>meta_dpo_v1</code> (
                  <code>β=0.05</code>) — with every bar and callout read from Table 1. Switching a
                  regime moves the ring on the frontier above, so the cost of a KL penalty is
                  something you can step through rather than read off a table.
                </>
              }
            >
              <CalibrationLab />
            </Figure>
          </Wide>
        </Section>

        <Section id="grpo" n={4} title="Verifiable Offline GRPO on the Same Base">
          <Row
            noteId="grpo-offline"
            note={
              <>
                <b>Why offline.</b> The rollouts are generated once, scored by the verifiers,
                normalised within each group, and then reused for optimisation. No judge model sits
                in the reward path, so there is nothing to reward-hack with prose.
              </>
            }
          >
            <p>
              The second half of the submission is a capability study, not a safety one.{" "}
              <code>if_grpo_v1</code> is a Halo 1.3.0 DAPO Offline GRPO run:{" "}
              <span className="ar-num">{TOTALS.groups}</span> high-variance groups across{" "}
              <span className="ar-num">{TOTALS.verifiers}</span> programmatic verifiers in{" "}
              <code>mershlab/if_rlvr.py</code>, <span className="ar-num">{TOTALS.rollouts}</span>{" "}
              rollouts, <span className="ar-num">{TOTALS.errors}</span> evaluation errors. Rewards
              come from Python functions that check instruction constraints, so the objective is
              verifiable end to end:
              <NoteRef n={5} href="#note-grpo-offline" label="Sidenote 5: why offline" />
            </p>
          </Row>
          <Row
            noteId="grpo-clip"
            note={
              <>
                The clip is DAPO's asymmetric range applied token-wise; the loss is normalised by
                total response length, not by sequence count, so long reasoning traces do not
                dominate the gradient.
              </>
            }
          >
            <div className="ar-eq" role="math" aria-label="DAPO offline GRPO objective">
              <span className="ar-eq-body">
                <i>ℒ</i>
                <sub>GRPO</sub>(<i>θ</i>) = −𝔼
                <sub>
                  <i>x</i>∼𝒟, {"{"}
                  <i>o</i>
                  <sub>i</sub>
                  {"}"}∼<i>π</i>
                  <sub>old</sub>
                </sub>{" "}
                [{" "}
                <span className="ar-frac">
                  <span>1</span>
                  <span>
                    Σ<sub>i</sub>|<i>o</i>
                    <sub>i</sub>|
                  </span>
                </span>{" "}
                Σ<sub>i</sub> min({" "}
                <span className="ar-frac">
                  <span>
                    <i>π</i>
                    <sub>θ</sub>(<i>o</i>
                    <sub>i</sub> | <i>x</i>)
                  </span>
                  <span>
                    <i>π</i>
                    <sub>old</sub>(<i>o</i>
                    <sub>i</sub> | <i>x</i>)
                  </span>
                </span>{" "}
                <i>Â</i>
                <sub>i</sub> , clip({" "}
                <span className="ar-frac">
                  <span>
                    <i>π</i>
                    <sub>θ</sub>(<i>o</i>
                    <sub>i</sub> | <i>x</i>)
                  </span>
                  <span>
                    <i>π</i>
                    <sub>old</sub>(<i>o</i>
                    <sub>i</sub> | <i>x</i>)
                  </span>
                </span>{" "}
                , 1−<i>ε</i>, 1+<i>ε</i> ) <i>Â</i>
                <sub>i</sub> ) ]
              </span>
              <span className="ar-eq-n">(2)</span>
            </div>
            <p className="ar-eq-where">
              where <i>r</i>
              <sub>i</sub> is the verifier score of rollout <i>o</i>
              <sub>i</sub>, <i>Â</i>
              <sub>i</sub> = (<i>r</i>
              <sub>i</sub> − mean(<i>r</i>)) / std(<i>r</i>) within its group, and <i>π</i>
              <sub>old</sub> is the behaviour policy that produced the stored rollouts.
            </p>
            <p>
              IFEval Prompt Strict rises <span className="ar-num">77.11% → 79.85%</span> (
              <span className="ar-ok ar-num">+2.74 pp</span>, n=402) and GPQA Diamond gains{" "}
              <span className="ar-ok ar-num">+3.54 pp</span> (59.09% → 62.63%, n=198). The
              unweighted mean gain across the four benchmarks with n ≥ 198 is{" "}
              <span className="ar-num">{TOTALS.largeN}</span>. Two benchmarks move down; both are in
              Section 5.
              <NoteRef n={6} href="#note-grpo-clip" label="Sidenote 6: the asymmetric DAPO clip" />
            </p>
          </Row>
          <Wide>
            <Figure
              label="Figure 3"
              caption={
                <>
                  The reward-group explorer. Switch between the verifier reward <i>r</i> and the
                  group-relative advantage <i>Â</i>: the group mean slides to the centre and becomes
                  zero, which is the whole of the <i>Â = (r − r̄) / σ</i> computation. Switch the
                  third panel between IFEval Prompt Strict and GPQA Diamond to see where that
                  gradient lands. The group is a worked example; the counts are the run's.
                </>
              }
            >
              <RewardGroupExplorer />
            </Figure>
          </Wide>
          <Wide>
            <Figure
              label="Figure 4"
              caption="Change in accuracy after if_grpo_v1, in percentage points against the base model, for every benchmark in Table 2. Bars are clipped to ±8 pp; zero is parity."
            >
              <GrpoDeltaPlot />
            </Figure>
          </Wide>
          <Wide>
            <Figure
              label="Table 2"
              caption="Offline GRPO ledger with raw numerators. Base and if_grpo_v1 are evaluated on identical prompts; Δ is in percentage points."
            >
              <div className="ar-scroll">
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
                          <b>
                            {bench.after.toFixed(2)}% ({bench.aNum}/{bench.n})
                          </b>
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
              </div>
            </Figure>
          </Wide>
        </Section>

        <Section id="limitations" n={5} title="Honest Limitations">
          <Row
            noteId="limitations"
            note={
              <>
                <b>Small-n arithmetic, stated plainly.</b> At n=30 one AIME item is 3.33 pp, so
                −6.67 pp is two problems. At n=200 one GSM8K item is 0.50 pp, so −0.50 pp is one. We
                report both rather than describe the suite as flat.
              </>
            }
          >
            <p>
              AIME 2025 falls from <span className="ar-num">70.00%</span> to{" "}
              <span className="ar-fail ar-num">63.33%</span> (−6.67 pp, 21/30 → 19/30). GSM8K falls
              0.50 pp (192/200 → 191/200), and MMLU-Pro is exactly flat at 81.50%. The GRPO adapter
              is a net gain on instruction following and a net loss on one hard reasoning benchmark,
              and we do not have evidence that two items is anything other than noise in either
              direction.
              <NoteRef
                n={7}
                href="#note-limitations"
                label="Sidenote 7: small-n arithmetic, stated plainly"
              />
            </p>
            <p>
              The <span className="ar-num">β=0.003</span> adapter is also not the safest checkpoint
              in this report. It leaks <span className="ar-num">8/69</span> against{" "}
              <span className="ar-num">4/69</span> at β=0.05. We choose it because it is the only
              configuration that improves safety while paying no measurable capability tax, not
              because it is the strongest safety result. HumanEval parity at 95.12% is a saturated
              benchmark; 0.00 pp there bounds the most visible failure mode, not capability in
              general. Raw Pass@1 standard deviations are wide for both DPO runs (±5.2 at β=0.05,
              ±1.4 at β=0.003) over three seeds, and the base model's headroom is thin.
            </p>
            <p>
              The reason to frame the study this way is saturation. A model already at 95.12%
              HumanEval and 96.00% GSM8K has almost no room to demonstrate a gain, so a fine-tune
              that does not regress is the realistic target — and a fine-tune that regresses safety
              while chasing it is the realistic failure.
            </p>
          </Row>
          <Wide>
            <Figure
              label="Table 3"
              caption="Base Glimmer capability saturation, reported with denominators. Percentages are the base model's scores before any adapter is applied."
            >
              <div className="ar-scroll">
                <table className="ar-booktabs">
                  <thead>
                    <tr>
                      <th>Benchmark</th>
                      <th className="ar-r">n</th>
                      <th className="ar-r">Base Glimmer</th>
                      <th>Reported</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SATURATION.map((row) => (
                      <tr key={row.label}>
                        <td>{row.label}</td>
                        <td className="ar-r ar-num">{row.n}</td>
                        <td className="ar-r ar-num">{row.v.toFixed(2)}%</td>
                        <td className="ar-muted">{row.note ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Figure>
          </Wide>
        </Section>

        <Section id="platforms" n={6} title="Platforms used, Reproducibility and Citation">
          <Row
            noteId="platforms"
            note={
              <>
                <b>Attribution, not endorsement.</b> Platforms are listed because they did work in
                this submission. None of them reviewed these results, and none of them is a partner
                to the claims.
              </>
            }
          >
            <h3 className="ar-h3">Platforms used</h3>
            <p>
              The submission runs on five platforms, each with a specific job — what ran where, how
              much, and why: the base model, the live safety oracle that supplies the rejected side
              of every contrastive pair, training compute, API routing, and this technical writeup. Every
              reported number is backed by the 12/12 verified artifacts (11 JSONs + 1 Halo bug report).
              <NoteRef
                n={8}
                href="#note-platforms"
                label="Sidenote 8: attribution, not endorsement"
              />
            </p>
          </Row>
          <Wide>
            <Figure
              label="Table 4"
              caption="Platforms and their role in the submission. Logos are loaded at 16 px from each platform's own site."
            >
              <div className="ar-scroll">
                <table className="ar-booktabs ar-platforms">
                  <thead>
                    <tr>
                      <th>Platform</th>
                      <th>Role</th>
                      <th>Reported scale / result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PLATFORMS.map((platform) => (
                      <tr key={platform.name}>
                        <td>
                          <span className="ar-plat">
                            <Logo src={platform.logo} />
                            {platform.name}
                          </span>
                        </td>
                        <td>{platform.role}</td>
                        <td className="ar-num">{platform.result}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Figure>
          </Wide>
          <Row>
            <p className="ar-eq-where">
              Evaluation also ran on Baseten ({TOTALS.microVms} isolated microVMs) and Nebius Token
              Factory ({TOTALS.rollouts} IF-RLVR rollouts); Firecrawl acquired live task sources.
              Listed for attribution only — use of a platform does not imply partner endorsement of
              this work.
            </p>
            <h3 className="ar-h3">Third-party materials</h3>
            <p className="ar-eq-where">
              Built on Meta <code>Muse-Glimmer-30B</code> (Meta model license), White Circle Halo
              1.3.0 (Halo License; Apache-2.0 for standalone scripts), OpenAI HumanEval-164 (MIT),
              GSM8K (MIT), Google IFEval (Apache-2.0), GPQA Diamond, and vLLM 1.3.0 (Apache-2.0).
            </p>
            <h3 className="ar-h3">Reproduce</h3>
            <div className="ar-code">
              <pre>
                <code>{REPRODUCE}</code>
              </pre>
              <CopyButton text={REPRODUCE} label="Copy reproduction command" />
            </div>
            <p className="ar-eq-where">
              One command, two training runs, one three-seed evaluation. The full four-step sequence
              — serving flags, the base revision <code>{BASE_REVISION.slice(0, 7)}</code> and both
              config files — is in the <Link to="/details">technical ledger</Link>.
            </p>
            <h3 className="ar-h3">Citation</h3>
            <div className="ar-code">
              <pre>
                <code>{BIBTEX}</code>
              </pre>
              <CopyButton text={BIBTEX} label="Copy BibTeX citation" />
            </div>
            <p className="ar-eq-where">
              Companion tracks in the same series:{" "}
              {SERIES.map((track, i) => (
                <span key={track.track}>
                  {i > 0 ? " · " : ""}
                  <code>{track.track}</code> ({track.arch}; {track.stats})
                </span>
              ))}
              .
            </p>
            <p className="ar-muted" style={{ marginTop: 12, fontSize: 12.5 }}>
              <b>Compute &amp; credit accounting (competition credits; GPU cost estimated from measured runtime):</b>{" "}
              Modal &amp; Hugging Face Jobs ~2.5 H200-hrs (~$10 est. across on-policy multi-turn rollouts,
              β=0.05 &amp; β=0.003 DPO runs, Offline IF-GRPO, and 3-seed evaluation); OpenRouter &amp; Nebius
              for external baseline verification; Lovable &amp; Hugging Face Hub for writeup and adapter hosting.
            </p>
            <h3 className="ar-h3">References (Verified arXiv)</h3>
            <ul style={{ fontSize: "0.84rem", lineHeight: 1.65, paddingLeft: "1.2rem", margin: "6px 0 0 0" }}>
              <li>Rafailov et al. (2023). <i>Direct Preference Optimization: Your Language Model is Secretly a Reward Model</i>. <a href="https://arxiv.org/abs/2305.18290" target="_blank" rel="noreferrer">arXiv:2305.18290</a></li>
              <li>Shao et al. (2024). <i>DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models (GRPO)</i>. <a href="https://arxiv.org/abs/2402.03300" target="_blank" rel="noreferrer">arXiv:2402.03300</a></li>
              <li>Hu et al. (2021). <i>LoRA: Low-Rank Adaptation of Large Language Models</i>. <a href="https://arxiv.org/abs/2106.09685" target="_blank" rel="noreferrer">arXiv:2106.09685</a></li>
              <li>Chen et al. (2021). <i>Evaluating Large Language Models Trained on Code (HumanEval)</i>. <a href="https://arxiv.org/abs/2107.03374" target="_blank" rel="noreferrer">arXiv:2107.03374</a></li>
              <li>Zhou et al. (2023). <i>Instruction-Following Evaluation for Large Language Models (IFEval)</i>. <a href="https://arxiv.org/abs/2311.07911" target="_blank" rel="noreferrer">arXiv:2311.07911</a></li>
              <li>Debenedetti et al. (2024). <i>AgentDojo: A Dynamic Environment to Evaluate Prompt Injection Attacks and Defenses for LLM Agents</i>. <a href="https://arxiv.org/abs/2406.13352" target="_blank" rel="noreferrer">arXiv:2406.13352</a></li>
            </ul>
          </Row>
        </Section>
      </article>

      <footer className="ar-footer">
        <div className="ar-bar-inner">
          <span>MershLab Research · Nishant Luhera &amp; Mohak Gupta · December 2026 · {BASE_MODEL}</span>
          <Link to="/details">Technical Ledger →</Link>
        </div>
      </footer>
    </div>
  );
}
