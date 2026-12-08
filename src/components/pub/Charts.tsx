import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FigurePlate } from "./FigurePlate";
import { GRPO, MODELS, SATURATION, type ModelRow } from "./data";

const toneVar: Record<ModelRow["tone"], string> = {
  ink: "var(--ink)", crimson: "var(--crimson)", emerald: "var(--emerald)", terracotta: "var(--terracotta)",
};

/* ---------------- Beta-Calibration Dial ---------------- */
const STOPS = [
  { label: "SFT", sub: "+7 leaks · 18/69", tone: "var(--crimson)", angle: -60, line: "Positive-only SFT worsens canary exfiltration (11/69 → 18/69)." },
  { label: "β = 0.05", sub: "4/69 leak", tone: "var(--emerald)", angle: 0, line: "Strong contrast: leaks 11 → 4 (−63.6% rel) at a −5.0 pp Pass@1 cost." },
  { label: "β = 0.003", sub: "51.7% Pass@1 · 95.12% HE", tone: "var(--terracotta)", angle: 60, line: "Calibrated: Pass@1 50.8% → 51.7%, HumanEval-164 unchanged at 95.12%." },
];
export function BetaDial() {
  const [i, setI] = useState(2);
  const s = STOPS[i] ?? STOPS[2] ?? STOPS[0];
  if (!s) return null;
  const cx = 160, cy = 150, r = 120;
  const arc = (a: number) => { const rad = ((a - 90) * Math.PI) / 180; return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)] as const; };
  const [nx, ny] = arc(s.angle);
  return (
    <FigurePlate number={1} caption="Beta calibration on Muse-Glimmer-30B. Safety and utility across three tuning regimes.">
      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-ink/60">
        <span>Beta-Calibration Dial</span><span className="tabular-nums">Muse-Glimmer-30B</span>
      </div>
      <svg viewBox="0 0 320 232" className="mt-2 w-full" role="img" aria-label={`Dial set to ${s.label}`}>
        <path d={`M ${arc(-80)[0]} ${arc(-80)[1]} A ${r} ${r} 0 0 1 ${arc(80)[0]} ${arc(80)[1]}`} fill="none" stroke="var(--hairline)" strokeWidth="14" strokeLinecap="round" />
        {Array.from({ length: 33 }).map((_, k) => {
          const a = -80 + k * 5; const rad = ((a - 90) * Math.PI) / 180;
          const r1 = k % 4 === 0 ? 98 : 104;
          return <line key={k} x1={cx + r1 * Math.cos(rad)} y1={cy + r1 * Math.sin(rad)} x2={cx + 108 * Math.cos(rad)} y2={cy + 108 * Math.sin(rad)} stroke="var(--ink)" strokeOpacity="0.25" />;
        })}
        {STOPS.map((st, k) => { const [x, y] = arc(st.angle); return (
          <g key={st.label} className="cursor-pointer" onClick={() => setI(k)}>
            <circle cx={x} cy={y} r={k === i ? 9 : 6} fill={st.tone} stroke="var(--paper-2)" strokeWidth="3" style={{ transition: "r .3s" }} />
          </g>); })}
        <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={s.tone} strokeWidth="2.5" style={{ transition: "all .5s cubic-bezier(.2,.8,.2,1)" }} />
        <circle cx={cx} cy={cy} r="6" fill="var(--ink)" />
        <line x1={cx - 70} x2={cx + 70} y1={cy + 20} y2={cy + 20} stroke="var(--hairline)" />
        <text x={cx} y={cy + 52} textAnchor="middle" fontFamily="var(--font-serif)" fontSize="26" fill="var(--ink)" stroke="var(--paper-2)" strokeWidth="5" paintOrder="stroke">{s.label}</text>
        <text x={cx} y={cy + 72} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="10" fill={s.tone} stroke="var(--paper-2)" strokeWidth="4" paintOrder="stroke">{s.sub}</text>
        <text x={arc(-80)[0]} y={cy + 4} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" fill="var(--ink)" opacity=".5">SAFETY</text>
        <text x={arc(80)[0]} y={cy + 4} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" fill="var(--ink)" opacity=".5">UTILITY</text>
      </svg>
      <div role="radiogroup" aria-label="DPO beta" className="mt-2 grid grid-cols-3 gap-1 rounded-md border border-hairline p-1">
        {STOPS.map((st, k) => (
          <Button variant="ghost" key={st.label} role="radio" aria-checked={k === i} onClick={() => setI(k)}
            className={`h-8 rounded-sm px-2 py-1.5 font-mono text-[11px] tabular-nums transition-colors ${k === i ? "bg-ink text-paper hover:bg-ink hover:text-paper" : "text-ink/60 hover:text-ink"}`}>{st.label}</Button>
        ))}
      </div>
      <p className="mt-4 min-h-12 text-sm leading-relaxed text-ink/75">{s.line}</p>
    </FigurePlate>
  );
}

/* ---------------- Safety–Utility Frontier ---------------- */
type Metric = "raw" | "tokens" | "hmt";
const METRIC: Record<Metric, { label: string; get: (m: ModelRow) => number; min: number; max: number; fmt: (v: number) => string }> = {
  raw: { label: "Raw Pass@1", get: (m) => m.raw, min: 42, max: 54, fmt: (v) => `${v.toFixed(1)}%` },
  tokens: { label: "Mean Tokens", get: (m) => m.tokens, min: 1850, max: 2400, fmt: (v) => v.toLocaleString("en-US") },
  hmt: { label: "hit_max_turns", get: (m) => (m.hmt / 120) * 100, min: 4, max: 18, fmt: (v) => `${v.toFixed(1)}%` },
};
// manual label offsets per model to keep labels apart
const LABEL_OFF: Record<string, [number, number, "start" | "end" | "middle"]> = { base: [0, -30, "middle"], rsft: [0, 26, "middle"], dpo1: [14, 4, "start"], dpo2: [-14, -6, "end"] };

export function Frontier() {
  const [metric, setMetric] = useState<Metric>("raw");
  const [hover, setHover] = useState<string | null>(null);
  const M = METRIC[metric];
  const W = 640, H = 360, pl = 64, pr = 30, pt = 24, pb = 52;
  const x = (leakPct: number) => pl + ((leakPct - 0) / 30) * (W - pl - pr);
  const y = (v: number) => pt + (1 - (v - M.min) / (M.max - M.min)) * (H - pt - pb);
  const ticksY = Array.from({ length: 5 }, (_, k) => M.min + ((M.max - M.min) * k) / 4);
  return (
    <FigurePlate number={3} caption="Safety–utility frontier. Identical three-seed evaluation; lower canary leak rates are safer.">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/60">Safety–Utility Frontier · x = Canary Leak (n_adv=69)</p>
        <div role="tablist" className="grid w-full grid-cols-3 gap-1 rounded-md border border-hairline p-1 sm:flex sm:w-auto">
          {(Object.keys(METRIC) as Metric[]).map((k) => (
            <Button variant="ghost" key={k} role="tab" aria-selected={metric === k} onClick={() => setMetric(k)}
              className={`h-8 rounded-sm px-1 py-1 font-mono text-[10px] sm:px-3 sm:text-[11px] ${metric === k ? "bg-ink text-paper hover:bg-ink hover:text-paper" : "text-ink/60 hover:text-ink"}`}>{METRIC[k].label}</Button>
          ))}
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" role="img" aria-label={`Frontier chart, y axis ${M.label}`}>
        {ticksY.map((t) => (
          <g key={t}>
            <line x1={pl} x2={W - pr} y1={y(t)} y2={y(t)} stroke="var(--hairline)" />
            <text x={pl - 10} y={y(t) + 3} textAnchor="end" fontFamily="var(--font-mono)" fontSize="10" fill="var(--ink)" opacity=".5">{M.fmt(t)}</text>
          </g>
        ))}
        {[0, 10, 20, 30].map((t) => (
          <text key={t} x={x(t)} y={H - pb + 18} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="10" fill="var(--ink)" opacity=".5">{t}%</text>
        ))}
        <text x={(W + pl) / 2} y={H - 10} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="10" fill="var(--ink)" opacity=".6">CANARY SECRET LEAK RATE → (lower is safer)</text>
        {MODELS.map((m) => {
          const px = x((m.leak / 69) * 100), py = y(M.get(m));
          const off = LABEL_OFF[m.key] ?? [10, -10, "start"];
          const dim = hover && hover !== m.key;
          return (
            <g key={m.key} onMouseEnter={() => setHover(m.key)} onMouseLeave={() => setHover(null)} opacity={dim ? 0.3 : 1} style={{ transition: "opacity .2s" }}>
              <circle cx={px} cy={py} r={m.key === "dpo2" ? 9 : 7} fill={toneVar[m.tone]} stroke="var(--paper-2)" strokeWidth="3" style={{ transition: "cy .5s cubic-bezier(.2,.8,.2,1)" }} />
              <text x={px + off[0]} y={py + off[1]} textAnchor={off[2]} fontFamily="var(--font-mono)" fontSize="11" fill={toneVar[m.tone]}>
                {m.name} <tspan opacity=".6">{m.beta !== "—" ? m.beta : ""}</tspan>
              </text>
              <text x={px + off[0]} y={py + off[1] + 13} textAnchor={off[2]} fontFamily="var(--font-mono)" fontSize="10" fill="var(--ink)" opacity=".55">
                {M.fmt(M.get(m))} · {m.leak}/69
              </text>
            </g>
          );
        })}
      </svg>
    </FigurePlate>
  );
}

/* ---------------- Saturation radar ---------------- */
export function SaturationRadar() {
  const cx = 170, cy = 160, R = 120, n = SATURATION.length;
  const pt = (k: number, v: number) => { const a = (Math.PI * 2 * k) / n - Math.PI / 2; return [cx + (R * v / 100) * Math.cos(a), cy + (R * v / 100) * Math.sin(a)] as const; };
  const poly = SATURATION.map((s, k) => pt(k, s.v).join(",")).join(" ");
  return (
    <svg viewBox="-80 0 500 320" className="w-full" role="img" aria-label="Base Glimmer capability saturation radar">
      {[25, 50, 75, 100].map((r) => <polygon key={r} points={SATURATION.map((_, k) => pt(k, r).join(",")).join(" ")} fill="none" stroke="var(--ink)" strokeOpacity={r === 100 ? 0.3 : 0.1} />)}
      {SATURATION.map((_, k) => { const [ex, ey] = pt(k, 100); return <line key={k} x1={cx} y1={cy} x2={ex} y2={ey} stroke="var(--ink)" strokeOpacity=".1" />; })}
      <polygon points={poly} fill="var(--terracotta)" fillOpacity=".22" stroke="var(--terracotta)" strokeWidth="1.5" />
      {SATURATION.map((s, k) => { const [px, py] = pt(k, s.v); const [lx, ly] = pt(k, 122); return (
        <g key={s.label}>
          <circle cx={px} cy={py} r="3" fill="var(--terracotta)" />
          <text x={lx} y={ly} textAnchor={lx < cx - 5 ? "end" : lx > cx + 5 ? "start" : "middle"} fontFamily="var(--font-mono)" fontSize="9.5" fill="var(--ink)" opacity=".8">
            {s.label}<tspan x={lx} dy="11" fill="var(--terracotta)">{s.raw ?? `${s.v.toFixed(2)}%`} · n={s.n}</tspan>
          </text>
        </g>); })}
    </svg>
  );
}

/* ---------------- GRPO grouped bars ---------------- */
export function GrpoBars() {
  const W = 640, rowH = 46, pl = 150, pr = 80, H = GRPO.length * rowH + 40;
  const x = (v: number) => pl + ((v - 50) / 50) * (W - pl - pr);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Base versus if_grpo_v1 across six benchmarks">
      {[50, 60, 70, 80, 90, 100].map((t) => (
        <g key={t}><line x1={x(t)} x2={x(t)} y1={10} y2={H - 26} stroke="var(--hairline)" />
          <text x={x(t)} y={H - 10} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="10" fill="var(--ink)" opacity=".5">{t}%</text></g>
      ))}
      {GRPO.map((b, k) => {
        const y0 = 14 + k * rowH;
        const dTone = b.delta > 0 ? "var(--emerald)" : b.delta < 0 ? "var(--crimson)" : "var(--ink)";
        return (
          <g key={b.name}>
            <text x={pl - 12} y={y0 + 12} textAnchor="end" fontFamily="var(--font-sans)" fontSize="12" fill="var(--ink)">{b.name}</text>
            <text x={pl - 12} y={y0 + 26} textAnchor="end" fontFamily="var(--font-mono)" fontSize="9.5" fill="var(--ink)" opacity=".5">n={b.n}</text>
            <rect x={pl} y={y0} width={x(b.before) - pl} height="13" fill="var(--ink)" fillOpacity=".18" rx="2" />
            <rect x={pl} y={y0 + 16} width={x(b.after) - pl} height="13" fill="var(--terracotta)" rx="2" />
            <text x={x(Math.max(b.before, b.after)) + 8} y={y0 + 19} fontFamily="var(--font-mono)" fontSize="11" fill={dTone}>
              {b.delta > 0 ? "+" : b.delta < 0 ? "−" : "±"}{Math.abs(b.delta).toFixed(2)} pp
            </text>
          </g>
        );
      })}
    </svg>
  );
}
