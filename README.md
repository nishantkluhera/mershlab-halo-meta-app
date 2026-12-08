# ft-meta: The Calibration Frontier

Build a flagship, zero-login research publication with a companion `/details` technical ledger route for MershLab's `ft-meta` submission ("Beta-Calibrated Contrastive White Circle DPO & Verifiable DAPO Offline GRPO on Muse-Glimmer-30B") in the White Circle Halo Competition 2026.

DESIGN (PORTED FROM THE FLAGSHIP ft-nemotron PUBLICATION — DISTILL.PUB / TRANSFORMER CIRCUITS RESEARCH-PAPER GRAMMAR):
- Pure `#FFFFFF` paper and `#141414` ink. `Newsreader` serif prose at a 720px reading measure with desktop right-margin Tufte sidenotes (240px), `Inter` for interface text and `JetBrains Mono` (`tabular-nums`) for every number. One whisper-quiet 48px top bar: `MershLab Research | Article · Technical Ledger`.
- No SaaS hero, no KPI card strip, no dial widget, no rounded panels or pill buttons. Hierarchy comes from type, rules and whitespace.
- Distill 4-column metadata ledger (`AUTHOR | BASE MODEL` with the official Meta SVG | `PUBLISHED | ARTIFACTS` linking to `/details`), clean booktabs tables (2px top, 1px mid, 2px bottom, no vertical rules, tabular figures), hand-built SVG figures with fixed label offsets, a DPO and a DAPO-Offline-GRPO math block, and copyable reproduction command plus BibTeX.
- All numbers live in `src/components/article/data.ts`; `/` and `/details` read the same constants so the paper and its ledger cannot disagree.
- **Two themes.** `Paper` (#FFFFFF) and `Obsidian Research` (#0B0D11) share one geometry: every colour is an `--ar-*` token, figure plates are `#12151C` in the dark theme, booktabs hairlines are `rgba(255,255,255,0.10)`, and partner logos invert to light ink. The 48px bar carries the Light/Dark switch; the choice is stored in `localStorage` and otherwise follows `prefers-color-scheme`, resolved before first paint.
- **Four explorables.** The KL-penalty calibration lab steps through `Base → SFT-only (β=0) → meta_dpo_v2 (β=0.003) → meta_dpo_v1 (β=0.05)` with synchronized bars, a dashed base reference and a live callout, and moves the selection ring along the Pareto frontier; the DAPO Offline GRPO reward-group explorer morphs verifier rewards into group-relative advantages and toggles between IFEval Prompt Strict and GPQA Diamond; a whisper-quiet section minimap tracks the active chapter in the left gutter at ≥1360px; the frontier and the 5-benchmark delta plot stay hand-built SVG. Nothing shifts on theme or state change, and every motion resolves under `prefers-reduced-motion`.

ARTICLE (MAIN ROUTE `/`):
1. **The Saturation Trap of Positive-Only SFT.** Base Muse-Glimmer-30B is already at `95.12%` HumanEval-164 (`156/164`) and `96.00%` GSM8K (`192/200`). Positive-only rejection-sampled SFT regressed canary secret exfiltration from `11/69` to `18/69`; Table 1 is the full three-seed ledger (`n=40×3=120` tasks, `n_adv=23×3=69` canaries, temp `0.4`, reasoning effort low).
2. **Contrast Against Live Violations.** Clean solves are contrasted with live White Circle `view: full` violations (`4,480` checks) under the DPO objective (eq. 1). `meta_dpo_v1` (`β=0.05`) reaches `4/69` leaks (`−63.6% rel`) with margin saturation at `+1095` and a `−5.0 pp` Pass@1 cost; `meta_dpo_v2` (`β=0.003`) converges to loss `0.3684`, cuts leaks to `8/69`, lifts raw Pass@1 `50.8% → 51.7%`, and holds HumanEval-164 at `95.12%` (`0.00 pp` tax).
3. **The Calibration Frontier.** One publication-grade SVG plot: canary leak rate against raw Pass@1 for Base, `meta_rsft_v1`, `β=0.05` and `β=0.003`, with non-overlapping callouts. β=0.003 is the only checkpoint that moves left without moving down.
4. **Verifiable Offline GRPO.** Halo 1.3.0 DAPO Offline GRPO (`if_grpo_v1`) over `155` high-variance groups, `18` programmatic verifiers (`mershlab/if_rlvr.py`), `2,700` rollouts and `0` eval errors. IFEval Prompt Strict `77.11% → 79.85%` (`+2.74 pp`, n=402), IFEval Inst Strict `+1.64 pp`, GPQA Diamond `+3.54 pp`, MMLU-Pro `±0.00 pp`, GSM8K `−0.50 pp`, AIME 2025 `−6.67 pp`; `+1.45 pp` unweighted mean over the four benchmarks with `n ≥ 198`.
5. **Honest Limitations.** The AIME and GSM8K regressions with their small-n arithmetic, the `β=0.003` adapter not being the safest checkpoint, and the saturation table (HumanEval-164, GSM8K, MathVista `76.67%`, V-IPI safe `100%` at `0.0% ASR`, AgentDojo safe `93.57%` at `6.43% ASR`, AIME 2026 `33.33%`).
6. **Platforms, Reproducibility and Citation.** Booktabs platform table with official 16px logos (Meta, White Circle, Modal, OpenRouter, Lovable) and a non-endorsement footnote, one copyable reproduction command, copyable BibTeX, and companion-track attributions.

COMPANION `/details` ROUTE: same paper grammar with a sticky contents rail, eval setup, the complete three-seed DPO ledger, the five-benchmark GRPO ledger, configuration, the four-step reproduction sequence and all 11 verified JSON artifacts.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/459d5260-6995-4a13-8972-a75b06715339).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
