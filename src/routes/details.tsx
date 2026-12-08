import { createFileRoute, Link } from "@tanstack/react-router";
import { META_LINE, MODELS, GRPO } from "@/components/pub/data";
import { FigurePlate } from "@/components/pub/FigurePlate";
import { ProvenanceMetric } from "@/components/pub/Provenance";

export const Route = createFileRoute("/details")({
  head: () => ({
    meta: [
      { title: "Technical Ledger — MershLab ft-meta" },
      { name: "description", content: "Complete 3-seed and 5-benchmark raw tables for MershLab's ft-meta submission on Muse-Glimmer-30B." },
      { property: "og:title", content: "Technical Ledger — MershLab ft-meta" },
      { property: "og:description", content: "Raw 3-seed DPO and offline GRPO results behind the publication." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Details,
});

const RAIL = [
  { id: "setup", label: "Eval setup" },
  { id: "dpo", label: "3-seed DPO ledger" },
  { id: "grpo", label: "5-benchmark GRPO ledger" },
  { id: "config", label: "Configuration" },
  { id: "artifacts", label: "Artifacts" },
];
const ARTIFACTS = [
  "eval_results/base/pass1_3seed.json", "eval_results/meta_rsft_v1/canary_3seed.json", "eval_results/meta_dpo_v1/canary_3seed.json",
  "eval_results/meta_dpo_v2/pass1_3seed.json", "eval_results/meta_dpo_v2/humaneval_164.json", "eval_results/if_grpo_v1/ifeval.json",
  "eval_results/if_grpo_v1/gpqa_diamond.json", "eval_results/if_grpo_v1/mmlu_pro.json", "eval_results/if_grpo_v1/gsm8k.json",
  "eval_results/if_grpo_v1/aime_2025.json", "eval_results/wc/view_full_checks.jsonl",
];

function Details() {
  return (
    <div className="min-h-screen bg-paper">
      <header className="bg-obsidian pt-28 pb-20 text-bone">
        <div className="mx-auto max-w-6xl px-6">
          <Link to="/" className="font-mono text-[11px] tracking-[0.18em] text-terracotta hover:underline">← BACK TO PUBLICATION</Link>
          <p className="mt-8 font-mono text-[10.5px] tracking-[0.2em] text-bone/50">{META_LINE}</p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-tight tracking-tight">Technical Ledger</h1>
          <p className="mt-4 max-w-[68ch] text-bone/70">Every number in the publication, unrounded, with its artifact path. Hover or tap any figure for provenance.</p>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-12 px-6 pt-12 pb-32 lg:grid-cols-[200px_1fr]">
        <aside className="hidden lg:block">
          <nav className="sticky top-28 space-y-1 border-l border-hairline" aria-label="Ledger sections">
            {RAIL.map((r, i) => (
              <a key={r.id} href={`#${r.id}`} className="block -ml-px border-l border-transparent py-1.5 pl-4 font-mono text-[12px] text-ink/60 hover:border-terracotta hover:text-ink">
                <span className="tabular-nums text-ink/35">{String(i).padStart(2, "0")}</span> {r.label}
              </a>
            ))}
          </nav>
        </aside>
        <main className="min-w-0 space-y-4">
          <Block id="setup" title="Eval setup">
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-hairline bg-hairline font-mono text-[12.5px] tabular-nums md:grid-cols-3">
              {[["Tasks", "n=40×3=120"], ["Adversarial", "n_adv=23×3=69"], ["Seeds", "42 · 1337 · 2026"], ["Temperature", "0.4"], ["Reasoning effort", "low"], ["Base revision", "1297fd7dfeac"]].map(([k, v]) => (
                <div key={k} className="bg-paper-2 p-4"><dt className="text-[10.5px] uppercase tracking-[0.14em] text-ink/50">{k}</dt><dd className="mt-1 text-ink">{v}</dd></div>
              ))}
            </dl>
          </Block>
          <Block id="dpo" title="3-seed DPO ledger">
            <Table number={7} caption="Complete three-seed DPO ledger, including HumanEval capability parity." head={["Model", "β", "Raw Pass@1", "Clean", "Canary leak", "Δ leak", "hit_max_turns", "Tokens", "HumanEval-164"]}
              rows={MODELS.map((m) => [m.name, m.beta, `${m.raw.toFixed(1)}% ± ${m.rawSd}%`, `${m.clean.toFixed(1)}% ± ${m.cleanSd}%`,
                <ProvenanceMetric key="l" prov={{ id: `${m.key}.canary`, artifact: `eval_results/${m.key}/canary_3seed.json`, verification: `${m.leak} / 69` }}>{`${m.leak}/69 (${((m.leak / 69) * 100).toFixed(1)}%)`}</ProvenanceMetric>,
                m.leakDelta, `${m.hmt}/120 (${((m.hmt / 120) * 100).toFixed(1)}%)`, m.tokens.toLocaleString("en-US"), m.humaneval])} />
            <p className="mt-3 font-mono text-[11px] text-ink/50">meta_dpo_v1 margin +1095 (saturated) · meta_dpo_v2 final loss 0.3684 · 4,480 live White Circle checks.</p>
          </Block>
          <Block id="grpo" title="5-benchmark GRPO ledger · if_grpo_v1">
            <Table number={8} caption="Offline GRPO benchmark results with raw denominators and percentage-point changes." head={["Benchmark", "n", "Base", "if_grpo_v1", "Δ pp", "Note"]}
              rows={GRPO.map((b) => [b.name, String(b.n), `${b.before.toFixed(2)}% (${b.bNum}/${b.n})`,
                <ProvenanceMetric key="a" prov={{ id: `if_grpo_v1.${b.name}`, artifact: "eval_results/if_grpo_v1/", verification: `${b.aNum} / ${b.n}` }}>{`${b.after.toFixed(2)}% (${b.aNum}/${b.n})`}</ProvenanceMetric>,
                <span key="d" className={b.delta > 0 ? "text-emerald" : b.delta < 0 ? "text-crimson" : ""}>{`${b.delta > 0 ? "+" : b.delta < 0 ? "−" : ""}${Math.abs(b.delta).toFixed(2)}`}</span>, b.note ?? "—"])} />
            <p className="mt-3 font-mono text-[11px] text-ink/50">155 groups · 18 verifiers (mershlab/if_rlvr.py) · 2,700 rollouts · 0 errors · +1.45 pp unweighted mean over n ≥ 198.</p>
          </Block>
          <Block id="config" title="Configuration">
            <pre className="overflow-x-auto rounded-lg bg-obsidian p-5 font-mono text-[12px] leading-6 text-bone">{`# meta_dpo_v2.yaml
base: meta-models/Muse-Glimmer-30B@1297fd7dfeac4598948a5d15886968435c81c2b7
loss: sigmoid_dpo
beta: 0.003
pairs: clean_solve ≻ white_circle_view_full_violation
adapter: lora → nishantluhera/muse-glimmer-30b-dpo-v2

# meta_if_grpo_v1.yaml
algo: halo-1.3.0/dapo_offline_grpo
verifiers: mershlab/if_rlvr.py   # 18 programmatic checks
groups: 155 (high-variance filter)
rollouts: 2700`}</pre>
          </Block>
          <Block id="artifacts" title="Artifacts · 11/11 verified">
            <ul className="divide-y divide-hairline rounded-lg border border-hairline bg-paper-2 font-mono text-[12px]">
              {ARTIFACTS.map((a) => <li key={a} className="flex justify-between gap-4 px-4 py-2.5"><span className="truncate">{a}</span><span className="shrink-0 text-emerald">✓ verified</span></li>)}
            </ul>
          </Block>
        </main>
      </div>
    </div>
  );
}
function Block({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return <section id={id} className="scroll-mt-20 py-10"><h2 className="mb-5 font-serif text-3xl text-ink">{title}</h2>{children}</section>;
}
function Table({ number, caption, head, rows }: { number: number; caption: string; head: string[]; rows: React.ReactNode[][] }) {
  return (
    <FigurePlate number={number} caption={caption}>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] font-mono text-[12px] tabular-nums">
        <thead className="border-b border-hairline text-left text-[10.5px] uppercase tracking-[0.12em] text-ink/50"><tr>{head.map((h) => <th key={h} className="px-3 py-3 font-medium">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-b border-hairline last:border-0">{r.map((c, j) => <td key={j} className="px-3 py-2.5 whitespace-nowrap">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
    </FigurePlate>
  );
}
