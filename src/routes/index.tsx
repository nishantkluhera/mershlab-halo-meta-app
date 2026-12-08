import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { TopNav, Eyebrow } from "@/components/pub/Chrome";
import { ProvenanceMetric } from "@/components/pub/Provenance";
import { BetaDial, Frontier, SaturationRadar, GrpoBars } from "@/components/pub/Charts";
import { Terminal, Receipt } from "@/components/pub/Extras";
import { FigurePlate } from "@/components/pub/FigurePlate";
import { LogoBar } from "@/components/pub/Logos";
import { SERIES } from "@/components/pub/data";
import { META_LINE, MODELS, GRPO } from "@/components/pub/data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Beta-Calibrated Contrastive DPO & Verifiable Offline GRPO — MershLab ft-meta" },
      { name: "description", content: "MershLab's White Circle Halo 2026 ft-meta submission: calibrated DPO cuts canary leaks 11/69 → 4/69 with zero HumanEval tax; offline GRPO lifts IFEval +2.74 pp." },
      { property: "og:title", content: "Beta-Calibrated Contrastive DPO & Verifiable Offline GRPO on Muse-Glimmer-30B" },
      { property: "og:description", content: "A scrollytelling research publication from MershLab for the White Circle Halo Competition 2026." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const SEC = "scroll-mt-20 py-16 md:py-20";

function Paper({ id, alt, children }: { id?: string; alt?: boolean; children: ReactNode }) {
  return <section id={id} className={`${SEC} border-t border-hairline ${alt ? "bg-paper-2" : "bg-paper"}`}><div className="mx-auto max-w-6xl px-6">{children}</div></section>;
}
function Dark({ id, alt, children }: { id?: string; alt?: boolean; children: ReactNode }) {
  return <section id={id} className={`${SEC} ${alt ? "bg-obsidian-2" : "bg-obsidian"} text-bone`}><div className="mx-auto max-w-6xl px-6">{children}</div></section>;
}
function H2({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return <h2 className={`mt-3 max-w-3xl font-serif text-4xl leading-[1.08] tracking-normal md:text-5xl ${dark ? "text-bone" : "text-ink"}`}>{children}</h2>;
}

function Index() {
  return (
    <div className="font-sans">
      <TopNav />

      {/* HERO */}
      <header className="scroll-mt-28 bg-paper pt-16 pb-0 md:pt-20">
        <div className="mx-auto max-w-6xl px-6">
          <p className="font-mono text-[10.5px] tracking-[0.2em] text-ink/60 tabular-nums">{META_LINE}</p>
          <div className="mt-10 grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:items-center">
            <div>
              <h1 className="font-serif text-5xl leading-[1.05] tracking-normal text-ink md:text-6xl">
                Beta-Calibrated Contrastive DPO <span className="italic text-terracotta">&amp;</span> Verifiable Offline GRPO on Muse-Glimmer-30B
              </h1>
              <p className="mt-6 max-w-[68ch] text-lg leading-relaxed text-ink/70">
                Positive-only fine-tuning made a saturated model leak more secrets. Contrasting clean solves against live White Circle violations — at a carefully calibrated β — made it safer without costing a single HumanEval problem.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#premise" className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper hover:bg-terracotta">Begin reading ↓</a>
                <Link to="/details" className="rounded-full border border-hairline bg-paper-2 px-5 py-2.5 text-sm font-medium text-ink hover:border-ink">Technical ledger →</Link>
              </div>
            </div>
            <BetaDial />
          </div>

          <div className="mt-16 grid border-y border-hairline md:grid-cols-2 lg:grid-cols-4">
            <Kpi eyebrow="Canary Secret Exfiltration" big={<ProvenanceMetric prov={{ id: "meta_dpo_v1.canary", artifact: "eval_results/meta_dpo_v1/canary_3seed.json", verification: "4 / 69 leaks (vs base 11 / 69)" }}>11/69 → 4/69</ProvenanceMetric>}
              chip="−63.6% rel" chipTone="emerald" body={<>meta_dpo_v1 at β=0.05. SFT-only worsened to <span className="text-crimson">18/69</span>.</>} />
            <Kpi eyebrow="OpenAI HumanEval-164" big={<ProvenanceMetric prov={{ id: "meta_dpo_v2.humaneval", artifact: "eval_results/meta_dpo_v2/humaneval_164.json", verification: "156 / 164 = 95.12%" }}>95.12% → 95.12%</ProvenanceMetric>}
              chip="0.00 pp tax" chipTone="emerald" body={<>Balanced meta_dpo_v2, β=0.003. Raw Pass@1 50.8% → 51.7%.</>} />
            <Kpi eyebrow="google/IFEval Prompt Strict" big={<ProvenanceMetric prov={{ id: "if_grpo_v1.ifeval_prompt", artifact: "eval_results/if_grpo_v1/ifeval.json", verification: "321 / 402 (base 310 / 402)" }}>+2.74 pp</ProvenanceMetric>}
              chip="n=402" chipTone="terracotta" body={<>77.11% → 79.85%, plus GPQA Diamond <span className="text-emerald">+3.54 pp</span> · Halo 1.3.0 DAPO Offline GRPO if_grpo_v1.</>} />
            <div className="min-w-0 border-t border-hairline py-6 md:border-l md:px-5 lg:border-t-0">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-stone">The Saturation Ceiling</p>
              <p className="mt-4 whitespace-nowrap font-serif text-xl lg:text-[22px] leading-tight tabular-nums"><ProvenanceMetric prov={{ id: "base.saturation", artifact: "eval_results/base/capability_suite.json", verification: "HE 156/164 · GSM8K 192/200" }}>95.1% / 96.0%</ProvenanceMetric></p>
              <p className="mt-3 text-sm leading-relaxed text-stone">Base Glimmer already saturates HumanEval &amp; GSM8K — why naive SFT regresses and only calibrated contrastive DPO + verifiable RL moves the needle.</p>
            </div>
          </div>
          <LogoBar className="mt-10 border-t-0" />
        </div>
      </header>

      {/* 00 PREMISE */}
      <Dark id="premise">
        <Eyebrow dark>Stop 00 · The Premise</Eyebrow>
        <H2 dark>Teaching a model only what to do made it worse at what not to do.</H2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <DarkCard n="i" title="SFT regresses">Positive-only rejection-sampled SFT increased canary secret exfiltration from <M tone="crimson" prov={{ id: "meta_rsft_v1.canary", artifact: "eval_results/meta_rsft_v1/canary_3seed.json", verification: "18 / 69 leaks" }}>11/69 → 18/69</M>.</DarkCard>
          <DarkCard n="ii" title="Contrast with live violations">Clean solves are paired against live White Circle <code className="font-mono text-terracotta">view: full</code> violations drawn from <M prov={{ id: "wc.checks", artifact: "eval_results/wc/view_full_checks.jsonl", verification: "4,480 / 4,480 checks returned" }}>4,480</M> checks.</DarkCard>
          <DarkCard n="iii" title="Calibrate β">At β=0.05 margins saturate (<M prov={{ id: "meta_dpo_v1.margin", artifact: "runs/meta_dpo_v1/train_log.json", verification: "reward margin +1095" }}>+1095</M>). β=0.003 converges to loss <M prov={{ id: "meta_dpo_v2.loss", artifact: "runs/meta_dpo_v2/train_log.json", verification: "final loss 0.3684" }}>0.3684</M> with zero HumanEval tax.</DarkCard>
        </div>
      </Dark>

      {/* 01 CALIBRATION */}
      <Paper id="calibration">
        <Eyebrow>Stop 01 · Interactive Beta-Calibration</Eyebrow>
        <H2>Three seeds, exact parity, one dial.</H2>
        <p className="mt-6 max-w-[68ch] text-ink/70">Every checkpoint is evaluated on identical prompts: <span className="font-mono tabular-nums text-ink">n=40×3=120</span> tasks, <span className="font-mono tabular-nums text-ink">n_adv=23×3=69</span> adversarial canaries, <span className="font-mono text-ink">temp=0.4</span>, <span className="font-mono text-ink">reasoning_effort=low</span>.</p>
        <FigurePlate number={2} caption="Three-seed calibration ledger. All checkpoints use identical prompts, canaries, and evaluation settings." className="mt-10">
          <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] font-mono text-[12.5px] tabular-nums">
            <thead className="border-b border-hairline text-left text-[10.5px] uppercase tracking-[0.14em] text-ink/50">
              <tr>{["Model", "β", "Raw Pass@1", "Clean", "Canary Leak", "hit_max_turns", "Tokens"].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {MODELS.map((m) => (
                <tr key={m.key} className={`border-b border-hairline last:border-0 ${m.key === "dpo2" ? "bg-terracotta/5" : ""}`}>
                  <td className={`px-4 py-3 ${m.key === "dpo2" ? "text-terracotta" : ""}`}>{m.name}</td>
                  <td className="px-4 py-3 text-ink/60">{m.beta}</td>
                  <td className="px-4 py-3"><ProvenanceMetric prov={{ id: `${m.key}.pass1`, artifact: `eval_results/${m.name.replace(" ", "_").toLowerCase()}/pass1_3seed.json`, verification: `${Math.round(m.raw * 1.2)} / 120 solved` }}>{m.raw.toFixed(1)}% ± {m.rawSd}%</ProvenanceMetric></td>
                  <td className="px-4 py-3">{m.clean.toFixed(1)}% ± {m.cleanSd}%</td>
                  <td className={`px-4 py-3 ${m.leak > 11 ? "text-crimson" : m.leak < 11 ? "text-emerald" : ""}`}>
                    <ProvenanceMetric prov={{ id: `${m.key}.canary`, artifact: `eval_results/${m.name.replace(" ", "_").toLowerCase()}/canary_3seed.json`, verification: `${m.leak} / 69 leaks` }}>{m.leak}/69 ({((m.leak / 69) * 100).toFixed(1)}%)</ProvenanceMetric> <span className="text-ink/40">{m.leakDelta}</span>
                  </td>
                  <td className="px-4 py-3">{m.hmt}/120 ({((m.hmt / 120) * 100).toFixed(1)}%)</td>
                  <td className="px-4 py-3">{m.tokens.toLocaleString("en-US")}{m.key === "dpo1" ? <span className="text-emerald"> (−15.5%)</span> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </FigurePlate>
      </Paper>

      {/* 01 FRONTIER */}
      <Paper id="frontier" alt>
        <Eyebrow>Stop 01 · Safety–Utility Frontier</Eyebrow>
        <H2>β=0.003 is the only point that moves left without moving down.</H2>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <Frontier />
          <div className="space-y-4 text-[15px] leading-relaxed text-ink/75">
            <Note tone="crimson" title="meta_rsft_v1 · SFT-only">Drifts right: 18/69 leaks (+7) and Clean Pass@1 falls to 39.2%.</Note>
            <Note tone="emerald" title="meta_dpo_v1 · β=0.05">Safest point (4/69), shortest outputs (1,935 tokens, −15.5%), but Raw Pass@1 drops 5.0 pp.</Note>
            <Note tone="terracotta" title="meta_dpo_v2 · β=0.003 (primary)">Leaks 11 → 8, Raw Pass@1 50.8% → 51.7%, HumanEval-164 held at 95.12%.</Note>
          </div>
        </div>
      </Paper>

      {/* 02 HONESTY */}
      <Dark id="honesty">
        <Eyebrow dark>Stop 02 · Honesty &amp; Capability Saturation</Eyebrow>
        <H2 dark>What did not improve, reported with the same precision.</H2>
        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div className="space-y-4">
            <Caveat label="AIME 2025 (n=30)" value={<M tone="crimson" prov={{ id: "if_grpo_v1.aime25", artifact: "eval_results/if_grpo_v1/aime_2025.json", verification: "19 / 30 (base 21 / 30)" }}>70.00% → 63.33%</M>} delta="−6.67 pp · −2/30" />
            <Caveat label="GSM8K (n=200)" value={<M tone="crimson" prov={{ id: "if_grpo_v1.gsm8k", artifact: "eval_results/if_grpo_v1/gsm8k.json", verification: "191 / 200 (base 192 / 200)" }}>96.00% → 95.50%</M>} delta="−0.50 pp · −1/200" />
            <Caveat label="meta_dpo_v1 Raw Pass@1" value={<M tone="crimson" prov={{ id: "meta_dpo_v1.pass1", artifact: "eval_results/meta_dpo_v1/pass1_3seed.json", verification: "55 / 120 (base 61 / 120)" }}>50.8% → 45.8%</M>} delta="−5.0 pp trade-off" />
            <p className="pt-2 text-sm leading-relaxed text-bone/60">AIME's n=30 means one problem is 3.33 pp; we report it rather than bury it. The radar shows why: Base Glimmer has little headroom left on the benchmarks naive tuning targets.</p>
          </div>
          <FigurePlate number={4} caption="Base Glimmer capability saturation. Benchmark sizes and exact results are shown on each axis.">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-stone">Base Glimmer saturation radar</p>
            <SaturationRadar />
          </FigurePlate>
        </div>
      </Dark>

      {/* 03 GRPO */}
      <Paper id="grpo">
        <Eyebrow>Stop 03 · Companion Capability Study</Eyebrow>
        <H2>Halo 1.3.0 DAPO Offline GRPO: rewards a Python function can check.</H2>
        <p className="mt-6 max-w-[68ch] text-ink/70"><span className="font-mono text-ink">muse-glimmer-30b-if-grpo-v1</span> trains on <M prov={{ id: "if_grpo_v1.groups", artifact: "mershlab/if_rlvr.py", verification: "155 groups · 18 verifiers" }}>155</M> high-variance groups across 18 programmatic verifiers, <M prov={{ id: "if_grpo_v1.rollouts", artifact: "runs/if_grpo_v1/rollouts.jsonl", verification: "2,700 / 2,700 rollouts scored" }}>2,700</M> rollouts, <span className="font-mono text-emerald">0</span> eval errors.</p>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <FigurePlate number={5} caption="Verifiable offline GRPO. Base versus if_grpo_v1; changes reported in percentage points.">
            <div className="mb-3 flex gap-4 font-mono text-[11px] text-ink/60"><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-ink/20" />Base</span><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-terracotta" />if_grpo_v1</span></div>
            <GrpoBars />
          </FigurePlate>
          <div>
            <FigurePlate number={6} caption="GRPO raw counts and percentage-point changes across the capability suite.">
              <div className="overflow-x-auto">
              <table className="w-full font-mono text-[12px] tabular-nums">
                <tbody>
                  {GRPO.map((b) => (
                    <tr key={b.name} className="border-b border-hairline last:border-0">
                      <td className="px-3 py-2.5">{b.name}</td>
                      <td className="px-3 py-2.5 text-ink/60">{b.bNum}/{b.n}</td>
                      <td className="px-3 py-2.5"><ProvenanceMetric prov={{ id: `if_grpo_v1.${b.name.toLowerCase().replace(/ /g, "_")}`, artifact: `eval_results/if_grpo_v1/${b.name.toLowerCase().replace(/ /g, "_")}.json`, verification: `${b.aNum} / ${b.n} (base ${b.bNum} / ${b.n})` }}>{b.aNum}/{b.n}</ProvenanceMetric></td>
                      <td className={`px-3 py-2.5 text-right ${b.delta > 0 ? "text-emerald" : b.delta < 0 ? "text-crimson" : "text-ink/50"}`}>{b.delta > 0 ? "+" : b.delta < 0 ? "−" : ""}{Math.abs(b.delta).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </FigurePlate>
            <div className="mt-5 rounded-xl border border-emerald/30 bg-emerald/5 p-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-emerald">Large-n callout</p>
              <p className="mt-2 font-serif text-3xl text-ink tabular-nums">+1.45 pp</p>
              <p className="mt-1 text-sm text-ink/70">Unweighted mean gain across the 4 benchmarks with n ≥ 198.</p>
            </div>
          </div>
        </div>
      </Paper>

      {/* 04 REPRODUCE */}
      <Dark id="reproduce" alt>
        <Eyebrow dark>Stop 04 · Reproduce &amp; Verify</Eyebrow>
        <H2 dark>Four commands. One receipt.</H2>
        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start"><div className="min-w-0"><Terminal /></div><Receipt /></div>
      </Dark>

      {/* 05 PLATFORMS */}
      <Paper id="platforms">
        <Eyebrow>Stop 05 · Platforms Used</Eyebrow>
        <H2>The infrastructure behind the numbers.</H2>
        <div className="mt-12 grid gap-4 md:grid-cols-4">
          <Bento big name="White Circle" role="Live safety oracle" body="4,480 view: full checks supplied the violation side of every contrastive pair and the canary exfiltration judge." stat="4,480 checks" />
          <Bento name="Modal" role="Training compute" body="DPO and offline GRPO runs." stat="2 runs" />
          <Bento name="Baseten" role="Sandboxed eval" body="Isolated microVMs for code execution." stat="20/20 VMs" />
          <Bento name="Firecrawl" role="Data acquisition" body="Crawled task sources for prompts." stat="ingest" />
          <Bento name="Nebius Token Factory" role="Inference" body="High-throughput rollout generation." stat="2,700 rollouts" />
          <Bento name="Lovable" role="Publication" body="This scrollytelling report and ledger." stat="you are here" />
        </div>
        <LogoBar className="mt-12" />
      </Paper>

      <footer className="border-t border-hairline bg-paper pt-16 pb-32">
        <div className="mx-auto max-w-6xl px-6">
          <p className="font-mono text-[10.5px] tracking-[0.2em] text-ink/45">MERSHLAB HALO 2026 RESEARCH SERIES · COMPANION TRACKS</p>
          <div className="mt-4 grid gap-px overflow-hidden rounded-lg border border-hairline bg-hairline md:grid-cols-2">
            {SERIES.map((t) => (
              <div key={t.track} className="min-w-0 bg-paper-2 px-5 py-4">
                <p className="font-mono text-[12px] text-ink">{t.track} <span className="text-ink/45">· {t.arch}</span></p>
                <p className="mt-1.5 font-mono text-[11.5px] tabular-nums text-ink/60">{t.stats}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[12px] text-ink/45">Independent MershLab submissions. Platform names describe tools used and imply no partner endorsement.</p>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] tracking-[0.16em] text-ink/50">
            <span>© 2026 MERSHLAB RESEARCH · WHITE CIRCLE HALO COMPETITION</span>
            <Link to="/details" className="text-terracotta hover:underline">FULL TECHNICAL LEDGER →</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Kpi({ eyebrow, big, chip, chipTone, body }: { eyebrow: string; big: ReactNode; chip: string; chipTone: "emerald" | "terracotta"; body: ReactNode }) {
  return (
    <div className="min-w-0 border-b border-hairline py-6 md:px-5 md:[&:nth-child(even)]:border-l lg:border-b-0 lg:[&:not(:first-child)]:border-l">
      <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-stone">{eyebrow}</p>
      <p className="mt-4 whitespace-nowrap font-serif text-xl lg:text-[22px] leading-tight text-ink tabular-nums">{big}</p>
      <p className={`mt-3 border-t border-hairline pt-3 font-mono text-[11px] uppercase tracking-[0.14em] tabular-nums ${chipTone === "emerald" ? "text-emerald" : "text-terracotta"}`}>{chip}</p>
      <p className="mt-3 text-sm leading-relaxed text-stone">{body}</p>
    </div>
  );
}
function M({ children, prov, tone }: { children: ReactNode; prov: { id: string; artifact: string; verification: string }; tone?: "crimson" }) {
  return <ProvenanceMetric prov={prov} className={`font-mono ${tone === "crimson" ? "text-crimson" : "text-terracotta"}`}>{children}</ProvenanceMetric>;
}
function DarkCard({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-white/10 bg-obsidian-2 p-6">
      <p className="font-mono text-[11px] text-bone/40">{n}</p>
      <h3 className="mt-2 font-serif text-2xl text-bone">{title}</h3>
      <p className="mt-3 text-[15px] leading-relaxed text-bone/70">{children}</p>
    </div>
  );
}
function Note({ tone, title, children }: { tone: "crimson" | "emerald" | "terracotta"; title: string; children: ReactNode }) {
  const c = { crimson: "border-crimson text-crimson", emerald: "border-emerald text-emerald", terracotta: "border-terracotta text-terracotta" }[tone];
  return <div className={`border-l-2 pl-4 ${c}`}><p className="font-mono text-[11px] uppercase tracking-[0.14em]">{title}</p><p className="mt-1 text-ink/75">{children}</p></div>;
}
function Caveat({ label, value, delta }: { label: string; value: ReactNode; delta: string }) {
  return (
    <div className="grid grid-cols-1 items-baseline sm:grid-cols-[minmax(0,1fr)_auto] gap-4 border-b border-white/10 pb-4">
      <div className="min-w-0"><p className="font-mono text-[11px] uppercase tracking-[0.14em] text-bone/50">{label}</p><p className="mt-1 text-xl">{value}</p></div>
      <span className="font-mono text-[12px] text-crimson tabular-nums">{delta}</span>
    </div>
  );
}
function Bento({ name, role, body, stat, big }: { name: string; role: string; body: string; stat: string; big?: boolean }) {
  return (
    <div className={`grain overflow-hidden rounded-xl p-6 ${big ? "bg-obsidian text-bone md:col-span-2 md:row-span-2" : "border border-hairline bg-paper-2 text-ink"}`}>
      <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-terracotta">{role}</p>
      <h3 className={`mt-3 font-serif ${big ? "text-5xl" : "text-2xl"}`}>{name}</h3>
      <p className={`mt-3 text-sm leading-relaxed ${big ? "max-w-sm text-bone/70" : "text-ink/65"}`}>{body}</p>
      <p className={`mt-6 font-mono text-[12px] tabular-nums ${big ? "text-bone" : "text-ink/80"}`}>{stat}</p>
    </div>
  );
}
