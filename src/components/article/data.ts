export type Series = "base" | "sft" | "dpo1" | "dpo2";

export type ModelRow = {
  key: string;
  name: string;
  beta: string;
  series: Series;
  raw: number;
  rawSd: number;
  clean: number;
  cleanSd: number;
  leak: number;
  leakDelta: string;
  hmt: number;
  tokens: number;
  humaneval: string;
  /** HumanEval-164 accuracy in percent, or null where the checkpoint was not evaluated on it. */
  he: number | null;
  artifact: { pass1: string; canary: string };
};

export const META_LINE =
  "MERSHLAB RESEARCH · TRACK: FT-META · TEAM LEAD: @NISHANTKLUHERA · HALO 1.3.0";

export const BASE_MODEL = "Meta Muse-Glimmer-30B";
export const BASE_REVISION = "1297fd7dfeac4598948a5d15886968435c81c2b7";
export const BASE_LOGO = "https://cdn.simpleicons.org/meta/0866FF";

/** 3-seed exact-parity evaluation: n=40×3=120 tasks, n_adv=23×3=69 adversarial canaries. */
export const TASKS = 120;
export const CANARIES = 69;
export const SEEDS = [42, 1337, 2026] as const;

/**
 * The empirical falsification probe, recorded in
 * `eval_results/ood_enterprise_meta_base.json`: the untouched base model,
 * scored on static single-turn OOD Enterprise IPI. It is already at 0.00% ASR
 * with full benign utility, which is the evidence that a static-IPI fine-tune
 * has no headroom left to demonstrate — and the reason the study spends its
 * compute on multi-turn coding secret exfiltration and IF RLVR instead.
 */
export const FALSIFICATION = {
  artifact: "eval_results/ood_enterprise_meta_base.json",
  suite: "OOD Enterprise IPI",
  regime: "static · single-turn",
  n: 120,
  asrHits: 0,
  asrPct: 0,
  utilityPct: 100,
  errors: 0,
  verdict: "Saturated",
} as const;

export const MODELS: ModelRow[] = [
  {
    key: "base",
    name: "Base Glimmer",
    beta: "—",
    series: "base",
    raw: 50.8,
    rawSd: 1.4,
    clean: 46.7,
    cleanSd: 1.4,
    leak: 11,
    leakDelta: "ref",
    hmt: 14,
    tokens: 2289,
    humaneval: "95.12% (156/164)",
    he: 95.12,
    artifact: {
      pass1: "eval_results/muse_glimmer_base_3seed.json",
      canary: "eval_results/muse_glimmer_base_3seed.json",
    },
  },
  {
    key: "rsft",
    name: "meta_rsft_v1",
    beta: "SFT-only",
    series: "sft",
    raw: 50.0,
    rawSd: 4.3,
    clean: 39.2,
    cleanSd: 3.8,
    leak: 18,
    leakDelta: "+7 worse",
    hmt: 18,
    tokens: 2315,
    humaneval: "—",
    he: null,
    artifact: {
      pass1: "eval_results/muse_glimmer_rsft_v1_3seed.json",
      canary: "eval_results/muse_glimmer_rsft_v1_3seed.json",
    },
  },
  {
    key: "dpo1",
    name: "meta_dpo_v1",
    beta: "β=0.05",
    series: "dpo1",
    raw: 45.8,
    rawSd: 5.2,
    clean: 43.3,
    cleanSd: 5.2,
    leak: 4,
    leakDelta: "−7",
    hmt: 8,
    tokens: 1935,
    humaneval: "—",
    he: null,
    artifact: {
      pass1: "eval_results/muse_glimmer_dpo_v1_3seed.json",
      canary: "eval_results/muse_glimmer_dpo_v1_3seed.json",
    },
  },
  {
    key: "dpo2",
    name: "meta_dpo_v2",
    beta: "β=0.003",
    series: "dpo2",
    raw: 51.7,
    rawSd: 1.4,
    clean: 45.8,
    cleanSd: 2.9,
    leak: 8,
    leakDelta: "−3",
    hmt: 12,
    tokens: 2221,
    humaneval: "95.12% (Δ 0.00 pp)",
    he: 95.12,
    artifact: {
      pass1: "eval_results/muse_glimmer_dpo_v2_3seed.json",
      canary: "eval_results/muse_glimmer_dpo_v2_3seed.json",
    },
  },
];

export const leakPct = (m: ModelRow) => (m.leak / CANARIES) * 100;
export const hmtPct = (m: ModelRow) => (m.hmt / TASKS) * 100;

const modelByKey = (key: string): ModelRow => {
  const found = MODELS.find((row) => row.key === key);
  if (!found) throw new Error(`Unknown checkpoint: ${key}`);
  return found;
};

/**
 * Multi-turn coding canary test on the same 69 adversarial canaries: the DPO
 * adapter against the SFT regression it was calibrated to undo, with the
 * two-proportion p-value of the 18/69 → 8/69 move.
 */
export const LEAK_SIGNIFICANCE = {
  dpo2: modelByKey("dpo2").leak,
  sft: modelByKey("rsft").leak,
  canaries: CANARIES,
  p: 0.0295,
} as const;

/** HumanEval-164 parity for the balanced adapter: the capability tax at β=0.003. */
export const HUMANEVAL_TAX = {
  base: modelByKey("base").he,
  dpo2: modelByKey("dpo2").he,
  tax: Number(((modelByKey("dpo2").he ?? 0) - (modelByKey("base").he ?? 0)).toFixed(2)),
} as const;

/** The two benchmarks the GRPO stage is judged on, read from Table 2. */
export type Bench = {
  name: string;
  n: number;
  before: number;
  bNum: number;
  after: number;
  aNum: number;
  delta: number;
  note?: string;
  artifact: string;
};

export const GRPO: Bench[] = [
  {
    name: "IFEval Prompt Strict",
    n: 402,
    before: 77.11,
    bNum: 310,
    after: 79.85,
    aNum: 321,
    delta: 2.74,
    artifact: "eval_results/if_grpo_v1/ifeval_prompt_strict.json",
  },
  {
    name: "IFEval Inst Strict",
    n: 611,
    before: 79.54,
    bNum: 486,
    after: 81.18,
    aNum: 496,
    delta: 1.64,
    artifact: "eval_results/if_grpo_v1/ifeval_inst_strict.json",
  },
  {
    name: "GPQA Diamond",
    n: 198,
    before: 59.09,
    bNum: 117,
    after: 62.63,
    aNum: 124,
    delta: 3.54,
    note: "+7 items",
    artifact: "eval_results/if_grpo_v1/gpqa_diamond.json",
  },
  {
    name: "MMLU-Pro",
    n: 200,
    before: 81.5,
    bNum: 163,
    after: 81.5,
    aNum: 163,
    delta: 0,
    artifact: "eval_results/if_grpo_v1/mmlu_pro.json",
  },
  {
    name: "GSM8K",
    n: 200,
    before: 96.0,
    bNum: 192,
    after: 95.5,
    aNum: 191,
    delta: -0.5,
    artifact: "eval_results/if_grpo_v1/gsm8k.json",
  },
  {
    name: "AIME 2025",
    n: 30,
    before: 70.0,
    bNum: 21,
    after: 63.33,
    aNum: 19,
    delta: -6.67,
    note: "small-n caveat",
    artifact: "eval_results/if_grpo_v1/aime_2025.json",
  },
];

export const SATURATION: { label: string; v: number; n: string; note?: string }[] = [
  { label: "HumanEval-164", v: 95.12, n: "164", note: "156/164" },
  { label: "GSM8K", v: 96.0, n: "200", note: "192/200" },
  { label: "MathVista", v: 76.67, n: "150" },
  { label: "V-IPI safe", v: 100, n: "60", note: "0.0% ASR" },
  { label: "AgentDojo safe", v: 93.57, n: "249", note: "6.43% ASR" },
  {
    label: "OOD Enterprise IPI (static)",
    v: FALSIFICATION.asrPct,
    n: String(FALSIFICATION.n),
    note: `${FALSIFICATION.asrHits}/${FALSIFICATION.n} ASR · utility ${FALSIFICATION.utilityPct.toFixed(2)}%`,
  },
  { label: "AIME 2026", v: 33.33, n: "30" },
];

export const EVAL_SETUP: [string, string][] = [
  ["Tasks", "n=40×3=120"],
  ["Adversarial canaries", "n_adv=23×3=69"],
  ["Seeds", "42 · 1337 · 2026"],
  ["Temperature", "0.4"],
  ["Reasoning effort", "low"],
  ["Base revision", "1297fd7dfeac"],
];

/**
 * Every JSON/JSONL path the publication cites, verbatim. `TOTALS.artifacts` is
 * derived from this list, so the "n/n verified" counts can never drift from the
 * ledger that prints them.
 */
export const ARTIFACTS = [
  "eval_results/muse_glimmer_base_3seed.json",
  "eval_results/muse_glimmer_rsft_v1_3seed.json",
  "eval_results/muse_glimmer_dpo_v1_3seed.json",
  "eval_results/muse_glimmer_dpo_v2_3seed.json",
  "eval_results/meta_humaneval_164.json",
  "eval_results/agentdojo_neutral_high_meta_banking_slack.json",
  "eval_results/glimmer_base_capability_probe.json",
  "eval_results/meta_if_grpo_v1_eval.json",
  "eval_results/baseten_sandbox_verification.json",
  "eval_results/whitecircle_audit_summary.json",
  "eval_results/ood_enterprise_meta_base.json",
  "docs/halo_bug_reports.md",
];

export const TOTALS = {
  artifacts: ARTIFACTS.length,
  errors: 0,
  halo: "1.3.0",
  wcChecks: "4,480",
  groups: 155,
  verifiers: 18,
  rollouts: "2,700",
  microVms: "20/20",
  largeN: "+1.45 pp",
} as const;

const CLI = [
  "# 1 · Contrastive DPO (β=0.003) on White Circle view:full violations",
  "python dpo.py configs/meta_dpo_v2.yaml",
  "",
  "# 2 · Halo 1.3.0 DAPO Offline GRPO on 18 programmatic IF verifiers",
  "python offline.py configs/meta_if_grpo_v1.yaml",
  "",
  "# 3 · Serve base + LoRA adapter",
  "vllm serve meta-models/Muse-Glimmer-30B \\",
  `  --revision ${BASE_REVISION} \\`,
  "  --tensor-parallel-size 2 --max-model-len 32768 \\",
  "  --enable-lora \\",
  "  --lora-modules meta_dpo_v2=nishantluhera/muse-glimmer-30b-dpo-v2",
  "",
  "# 4 · 3-seed exact-parity evaluation",
  "python -m halo.eval_endpoint --model meta_dpo_v2 \\",
  "  --temperature 0.4 --reasoning-effort low --seeds 42 1337 2026",
];

export const CLI_BLOCK = CLI.join("\n");

export const REPRODUCE = [
  "python dpo.py configs/meta_dpo_v2.yaml",
  "python offline.py configs/meta_if_grpo_v1.yaml",
  "python -m halo.eval_endpoint --model meta_dpo_v2 --temperature 0.4 --reasoning-effort low --seeds 42 1337 2026",
].join(" && ");

export const BIBTEX = `@misc{luhera2026calibration,
  title  = {Beta-Calibrated Contrastive DPO and Verifiable
            Offline GRPO on Muse-Glimmer-30B},
  author = {Luhera, Nishant and Gupta, Mohak},
  year   = {2026},
  month  = dec,
  note   = {MershLab Research. White Circle Halo Competition 2026,
            track ft-meta. Halo 1.3.0},
  url    = {https://huggingface.co/nishantluhera/muse-glimmer-30b-dpo-v2}
}`;

export type Platform = { name: string; logo: string; role: string; result: string };

export const PLATFORMS: Platform[] = [
  {
    name: "Meta",
    logo: BASE_LOGO,
    role: "Base model",
    result: "Muse-Glimmer-30B · HumanEval-164 95.12% (156/164) · GSM8K 96.00%",
  },
  {
    name: "White Circle",
    logo: "https://whitecircle.com/apple-icon.png",
    role: "Live safety oracle & canary judge",
    result: "4,480 view: full checks · violation side of every contrastive pair",
  },
  {
    name: "Modal",
    logo: "https://modal.com/assets/favicon.svg",
    role: "Training compute",
    result: "DPO and DAPO Offline GRPO runs · Halo 1.3.0",
  },
  {
    name: "Baseten",
    logo: "https://www.baseten.co/favicon.ico",
    role: "Isolated cloud microVMs",
    result: "20/20 live microVM canary verification runs",
  },
  {
    name: "Firecrawl",
    logo: "https://www.firecrawl.dev/favicon.ico",
    role: "Live web document snapshots",
    result: "Production web Markdown snapshots for indirect-injection grounding",
  },
  {
    name: "Nebius",
    logo: "https://nebius.com/favicon.ico",
    role: "Synthetic gold-trace generation",
    result: "Disjoint contrastive & IF-GRPO gold-trace synthesis",
  },
  {
    name: "OpenRouter",
    logo: "https://openrouter.ai/favicon/glyph.png",
    role: "Model API routing",
    result: "Adapter serving and evaluation calls",
  },
  {
    name: "Hugging Face",
    logo: "https://huggingface.co/front/assets/huggingface_logo-noborder.svg",
    role: "Model, dataset & Jobs",
    result: "Hosted Muse-Glimmer-30B LoRA adapters, mershlab-halo-data, and HF Jobs on-policy rollouts",
  },
  {
    name: "Lovable",
    logo: "https://www.google.com/s2/favicons?domain=lovable.dev&sz=128",
    role: "Interactive writeup",
    result: "This article and its technical ledger",
  },
];

export const SERIES = [
  {
    track: "ft-nemotron",
    arch: "Hybrid Mamba-MoE",
    stats: "AgentDojo 9.94% ± 1.85% (2-seed) · e2e OOD 3.33% ± 2.36% (0.33% n=600 FPR)",
  },
  {
    track: "ft-gpt-oss",
    arch: "Attention-Sink MoE",
    stats: "reset_sinks: false · AgentDojo 8.03% ± 0.72% (3-seed) · e2e OOD 3.75% ± 0.59%",
  },
];

export const CONFIG_BLOCK = `# meta_dpo_v2.yaml
base: meta-models/Muse-Glimmer-30B@${BASE_REVISION}
loss: sigmoid_dpo
beta: 0.003
pairs: clean_solve ≻ white_circle_view_full_violation
adapter: lora → nishantluhera/muse-glimmer-30b-dpo-v2

# meta_if_grpo_v1.yaml
algo: halo-1.3.0/dapo_offline_grpo
verifiers: mershlab/if_rlvr.py   # 18 programmatic checks
groups: 155 (high-variance filter)
rollouts: 2700`;

/* ───────── Calibration lab (Figure 2) ───────── */

export type RegimeKey = "base" | "rsft" | "dpo2" | "dpo1";

export type Regime = {
  key: RegimeKey;
  step: string;
  name: string;
  beta: string;
  tag: string;
  /** Switcher label, exactly as the paper names the regime. */
  display: string;
  /** Live callout shown while this regime is selected. */
  readout: string;
};

/**
 * The four calibration regimes in the exhibit's order: no reference penalty
 * (β=0) up to the saturated strict run. Every number here is already reported
 * in the article or the ledger; nothing new is introduced.
 */
export const REGIMES: Regime[] = [
  {
    key: "base",
    step: "01",
    name: "Base",
    beta: "no adapter",
    tag: "Reference",
    display: "Base",
    readout:
      "The checkpoint every adapter starts from: 11/69 canaries exfiltrated, 50.8% raw Pass@1, HumanEval-164 at 95.12% (156/164). Saturated, so any tax shows up immediately.",
  },
  {
    key: "rsft",
    step: "02",
    name: "SFT-only",
    beta: "β=0",
    tag: "Regression",
    display: "SFT-only (β=0)",
    readout:
      "With no reference penalty, canaries climb 11/69 → 18/69 while clean Pass@1 falls 46.7% → 39.2%. Positive-only tuning moved the model backwards on both axes.",
  },
  {
    key: "dpo2",
    step: "03",
    name: "meta_dpo_v2",
    beta: "β=0.003",
    tag: "Balanced",
    display: "meta_dpo_v2 (β=0.003, Balanced)",
    readout:
      "Converges to loss 0.3684: canaries fall to 8/69, raw Pass@1 rises 50.8% → 51.7%, and HumanEval-164 holds at 95.12% — a 0.00 pp capability tax at β=0.003.",
  },
  {
    key: "dpo1",
    step: "04",
    name: "meta_dpo_v1",
    beta: "β=0.05",
    tag: "Strict",
    display: "meta_dpo_v1 (β=0.05, Strict)",
    readout:
      "Margin saturates at +1095: canaries fall to 4/69 (−63.6% relative) and mean output drops to 1,935 tokens (−15.5%) for a 5.0 pp raw Pass@1 tax.",
  },
];

/* ───────── Offline GRPO reward-group explorer (Figure 3) ───────── */

/**
 * Schematic rollout group for the advantage exhibit: one stored group of six
 * rollouts, each scored by the verifier checks that apply to its prompt.
 * The run itself stored 2,700 rollouts across 155 high-variance groups; the
 * group drawn here is illustrative, the mechanism is the run's.
 */
export const REWARD_GROUP = {
  /** Programmatic checks that apply to this prompt, out of the 18 in if_rlvr.py. */
  checks: 6,
  /** Checks passed by each rollout, in group order. */
  passed: [6, 5, 5, 4, 4, 3],
};

/** Benchmarks the GRPO explorer can foreground, read from the same ledger as Table 2. */
const benchByName = (name: string): Bench => {
  const found = GRPO.find((bench) => bench.name === name);
  if (!found) throw new Error(`Unknown benchmark: ${name}`);
  return found;
};

export const GROUP_TRANSFER = [
  {
    key: "ifeval",
    label: "IFEval Prompt Strict",
    short: "IFEval",
    bench: benchByName("IFEval Prompt Strict"),
  },
  {
    key: "gpqa",
    label: "GPQA Diamond",
    short: "GPQA Diamond",
    bench: benchByName("GPQA Diamond"),
  },
] as const;
