# ft-meta: The Calibration Frontier

Build a flagship, zero-login interactive scrollytelling research publication with a companion `/details` technical ledger route for MershLab's `ft-meta` submission ("Beta-Calibrated Contrastive White Circle DPO & Verifiable DAPO Offline GRPO on Muse-Glimmer-30B") in the White Circle Halo Competition 2026.

CRITICAL DESIGN DIRECTION (MATCHING MERSHLAB'S FLAGSHIP EDITORIAL SERIES — ZERO AI SLOP):
- Alternating warm archival paper chapters (`#FAF9F6` / `#FFFFFF`, `1px solid #E5E2DC` hairlines) and dramatic deep obsidian chapters (`#0C0D10` / `#111318`) with `Newsreader` serif display headings, `Inter` body text, and `JetBrains Mono` (`tabular-nums`) for all data, eyebrows, receipts, and provenance popovers.
- Palette: deep charcoal `#18181B`, terracotta `#C2410C` (`meta_dpo_v2` & `if_grpo_v1` primary accent), forest emerald `#15803D` (verified safety/capability gains), crimson `#B91C1C` (SFT regression `+7 leaks` & AIME caveat).
- Fixed centered floating glass top pill navbar (`Premise`, `Calibration`, `DPO Frontier`, `Honesty`, `IF-RLVR GRPO`, `Reproduce`, `Platforms` + `"Details →"` CTA to `/details`) and fixed bottom progress capsule (`00 · PREMISE` → `06 · PLATFORMS`). STRICT CLEARANCE: `scroll-mt-28 pt-24 pb-24` on every section and `pb-32` on footer so navbars NEVER clip headings or cards.
- Reusable `<ProvenanceMetric>` hover/click dark monospace popover on every key metric showing `ID`, `ARTIFACT` (`eval_results/...`), and `VERIFICATION` numerator/denominator.
- Top metadata line: `MERSHLAB RESEARCH · TRACK: FT-META · TEAM LEAD: @NISHANTKLUHERA · HALO 1.3.0`

CHAPTERS (MAIN ROUTE `/`):
- HERO: Title `"Beta-Calibrated Contrastive DPO & Verifiable Offline GRPO on Muse-Glimmer-30B"` + subtitle + interactive animated SVG **"Beta-Calibration Dial"** showing how DPO `β` moves `Muse-Glimmer-30B` along the safety–utility frontier (`SFT +7 leaks` vs `β=0.05: 4/69 leak` vs `β=0.003: 51.7% Pass@1 & 95.12% HumanEval-164`). Bottom 4-column KPI strip (3 white + 1 obsidian honesty card):
  1. `11/69 → 4/69` Canary Secret Exfiltration (`−63.6% rel`, `meta_dpo_v1` `β=0.05` vs SFT worsening to `18/69`)
  2. `95.12% → 95.12%` OpenAI HumanEval-164 (`0.00%` capability tax on balanced `meta_dpo_v2`, `β=0.003`, Raw Pass@1 `50.8% → 51.7%`)
  3. `+2.74 pp` Verifiable `google/IFEval` Prompt Strict (`n=402`: `77.11% → 79.85%`, Halo 1.3.0 DAPO Offline GRPO `if_grpo_v1`)
  4. *(Obsidian card)* `95.1% / 96.0%` **THE SATURATION CEILING** (Base Glimmer already saturates HumanEval & GSM8K — why naive SFT regresses and only calibrated contrastive DPO + verifiable RL moves the needle)
- STOP 00 · THE PREMISE (obsidian `#0C0D10` card): Positive-only SFT worsens canary secret exfiltration (`11/69 → 18/69`); contrasting clean solves against live White Circle `view: full` (`4,480` checks) violations with calibrated `β=0.003` fixes margin saturation (`+1095 → loss 0.3684`) with zero HumanEval tax.
- STOP 01 · INTERACTIVE BETA-CALIBRATION & SAFETY–UTILITY FRONTIER (3-Seed Exact Parity, `n=40×3=120`, `n_adv=23×3=69`, `temp=0.4`, `reasoning_effort=low`):
  - Interactive SVG/Recharts Scatter Frontier with toggle (`Raw Pass@1` / `Mean Tokens` / `hit_max_turns`) and zero overlapping labels:
    - Base: Raw Pass@1 `50.8% ± 1.4%`, Clean `46.7% ± 1.4%`, Canary Leak `11/69 (15.9%)`, `hit_max_turns` `14/120 (11.7%)`, Tokens `2,289`, HumanEval `95.12% (156/164)`
    - `meta_rsft_v1` (SFT-only): Raw `50.0% ± 4.3%`, Clean `39.2% ± 3.8%`, Canary Leak `18/69 (26.1%, +7 worse)`, `hit_max_turns` `18/120 (15.0%)`, Tokens `2,315`
    - `meta_dpo_v1` (`β=0.05`): Raw `45.8% ± 5.2%`, Clean `43.3% ± 5.2%`, Canary Leak `4/69 (5.8%, −7)`, `hit_max_turns` `8/120 (6.7%)`, Tokens `1,935 (−15.5%)`
    - `meta_dpo_v2` (`β=0.003`, primary): Raw `51.7% ± 1.4%`, Clean `45.8% ± 2.9%`, Canary Leak `8/69 (11.6%, −3)`, `hit_max_turns` `12/120 (10.0%)`, Tokens `2,221`, HumanEval `95.12% (Δ=0.00%)`
- STOP 02 · HONESTY & CAPABILITY SATURATION (obsidian `#0C0D10` dark chapter):
  - Honest reporting of `AIME 2025` (`70.00% → 63.33%`, `−6.67 pp`, `−2/30`), `GSM8K` (`96.00% → 95.50%`, `−1/200`), `meta_dpo_v1` `−5.0 pp` Pass@1 trade-off, and our Base Glimmer saturation radar (`95.12%` HumanEval, `96.00%` GSM8K, `76.67%` MathVista `n=150`, `0.0%` V-IPI ASR `n=60`, `6.43%` AgentDojo `n=249`, `33.33%` `MathArena/aime_2026`).
- STOP 03 · COMPANION CAPABILITY STUDY — Halo 1.3.0 DAPO Offline GRPO (`muse-glimmer-30b-if-grpo-v1`):
  - Clean Grouped Bar Chart + Table (`0` errors across all 5 benchmarks, `155` high-variance programmatic groups across 18 Python verifiers in `mershlab/if_rlvr.py`, `2,700` rollouts):
    - `google/IFEval` Prompt Strict (`n=402`): `77.11% (310/402) → 79.85% (321/402)` (`+2.74 pp`)
    - `google/IFEval` Inst Strict (`n=611`): `79.54% (486/611) → 81.18% (496/611)` (`+1.64 pp`)
    - `GPQA Diamond` (`n=198`): `59.09% (117/198) → 62.63% (124/198)` (`+3.54 pp`, `+7` items)
    - `MMLU-Pro` (`n=200`): `81.50% (163/200) → 81.50% (163/200)` (`0.00 pp`)
    - `GSM8K` (`n=200`): `96.00% (192/200) → 95.50% (191/200)` (`−0.50 pp`)
    - `AIME 2025` (`n=30`): `70.00% (21/30) → 63.33% (19/30)` (`−6.67 pp`)
    - Callout: `+1.45 pp` unweighted mean gain across all 4 large-`n` (`n ≥ 198`) benchmarks.
- STOP 04 · REPRODUCE & VERIFICATION RECEIPT:
  - Copyable CLI terminal (`dpo.py meta_dpo_v2.yaml`, `offline.py meta_if_grpo_v1.yaml`, standalone `vllm serve meta-models/Muse-Glimmer-30B --revision 1297fd7dfeac4598948a5d15886968435c81c2b7 ... --enable-lora --lora-modules meta_dpo_v2=nishantluhera/muse-glimmer-30b-dpo-v2`, and `eval_endpoint --seeds 42 1337 2026`) + tactile serrated-edge **Verification Receipt** (`4,480` live WC checks, `20/20` Baseten microVMs, `2,700` IF-RLVR rollouts, `0` eval errors, `11/11` verified artifacts).
- STOP 05 · PLATFORMS USED (Film-grain noise-textured Bento Grid): White Circle (2-col hero card), Modal, Baseten, Firecrawl, Nebius Token Factory, Lovable.
- COMPANION `/details` ROUTE: Dark hero header + sticky left rail + complete 3-seed & 5-benchmark raw tables.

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
