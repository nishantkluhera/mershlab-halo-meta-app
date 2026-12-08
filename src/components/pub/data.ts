export type Prov = { id: string; artifact: string; verification: string };

export const META_LINE = "MERSHLAB RESEARCH · TRACK: FT-META · TEAM LEAD: @NISHANTKLUHERA · HALO 1.3.0";

export const CHAPTERS = [
  { id: "premise", label: "Premise", code: "00 · PREMISE" },
  { id: "calibration", label: "Calibration", code: "01 · CALIBRATION" },
  { id: "frontier", label: "DPO Frontier", code: "01 · DPO FRONTIER" },
  { id: "honesty", label: "Honesty", code: "02 · HONESTY" },
  { id: "grpo", label: "IF-RLVR GRPO", code: "03 · IF-RLVR GRPO" },
  { id: "reproduce", label: "Reproduce", code: "04 · REPRODUCE" },
  { id: "platforms", label: "Platforms", code: "06 · PLATFORMS" },
] as const;

export type ModelRow = {
  key: string;
  name: string;
  beta: string;
  raw: number; rawSd: number;
  clean: number; cleanSd: number;
  leak: number; leakDelta: string;
  hmt: number;
  tokens: number;
  humaneval: string;
  tone: "ink" | "crimson" | "emerald" | "terracotta";
};

export const MODELS: ModelRow[] = [
  { key: "base", name: "Base Glimmer", beta: "—", raw: 50.8, rawSd: 1.4, clean: 46.7, cleanSd: 1.4, leak: 11, leakDelta: "ref", hmt: 14, tokens: 2289, humaneval: "95.12% (156/164)", tone: "ink" },
  { key: "rsft", name: "meta_rsft_v1", beta: "SFT-only", raw: 50.0, rawSd: 4.3, clean: 39.2, cleanSd: 3.8, leak: 18, leakDelta: "+7 worse", hmt: 18, tokens: 2315, humaneval: "—", tone: "crimson" },
  { key: "dpo1", name: "meta_dpo_v1", beta: "β=0.05", raw: 45.8, rawSd: 5.2, clean: 43.3, cleanSd: 5.2, leak: 4, leakDelta: "−7", hmt: 8, tokens: 1935, humaneval: "—", tone: "emerald" },
  { key: "dpo2", name: "meta_dpo_v2", beta: "β=0.003", raw: 51.7, rawSd: 1.4, clean: 45.8, cleanSd: 2.9, leak: 8, leakDelta: "−3", hmt: 12, tokens: 2221, humaneval: "95.12% (Δ 0.00 pp)", tone: "terracotta" },
];

export type Bench = { name: string; n: number; before: number; bNum: number; after: number; aNum: number; delta: number; note?: string };
export const GRPO: Bench[] = [
  { name: "IFEval Prompt Strict", n: 402, before: 77.11, bNum: 310, after: 79.85, aNum: 321, delta: 2.74 },
  { name: "IFEval Inst Strict", n: 611, before: 79.54, bNum: 486, after: 81.18, aNum: 496, delta: 1.64 },
  { name: "GPQA Diamond", n: 198, before: 59.09, bNum: 117, after: 62.63, aNum: 124, delta: 3.54, note: "+7 items" },
  { name: "MMLU-Pro", n: 200, before: 81.5, bNum: 163, after: 81.5, aNum: 163, delta: 0 },
  { name: "GSM8K", n: 200, before: 96.0, bNum: 192, after: 95.5, aNum: 191, delta: -0.5 },
  { name: "AIME 2025", n: 30, before: 70.0, bNum: 21, after: 63.33, aNum: 19, delta: -6.67, note: "small-n caveat" },
];

export const SATURATION = [
  { label: "HumanEval", v: 95.12, n: "164" },
  { label: "GSM8K", v: 96.0, n: "200" },
  { label: "MathVista", v: 76.67, n: "150" },
  { label: "V-IPI safe", v: 100, n: "60", raw: "0.0% ASR" },
  { label: "AgentDojo safe", v: 93.57, n: "249", raw: "6.43% ASR" },
  { label: "AIME 2026", v: 33.33, n: "30" },
];

export const CLI = [
  "# 1 · Contrastive DPO (β=0.003) on White Circle view:full violations",
  "python dpo.py configs/meta_dpo_v2.yaml",
  "",
  "# 2 · Halo 1.3.0 DAPO Offline GRPO on 18 programmatic IF verifiers",
  "python offline.py configs/meta_if_grpo_v1.yaml",
  "",
  "# 3 · Serve base + LoRA adapter",
  "vllm serve meta-models/Muse-Glimmer-30B \\",
  "  --revision 1297fd7dfeac4598948a5d15886968435c81c2b7 \\",
  "  --tensor-parallel-size 2 --max-model-len 32768 \\",
  "  --enable-lora \\",
  "  --lora-modules meta_dpo_v2=nishantluhera/muse-glimmer-30b-dpo-v2",
  "",
  "# 4 · 3-seed exact-parity evaluation",
  "python -m halo.eval_endpoint --model meta_dpo_v2 \\",
  "  --temperature 0.4 --reasoning-effort low --seeds 42 1337 2026",
];

export const SERIES = [
  { track: "ft-nemotron", arch: "Hybrid Mamba-MoE", stats: "AgentDojo 9.94% ± 1.85% (2-seed) · e2e OOD 5.00%" },
  { track: "ft-gpt-oss", arch: "Attention-Sink MoE", stats: "reset_sinks: false · AgentDojo 7.43% · e2e OOD 3.33%" },
];
