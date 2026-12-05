import type { DaySummary } from "../lib/api";

// Open 270° arc: starts bottom-left and sweeps clockwise to bottom-right.
const SWEEP = 270;
const START = 135;

function Arc({ size, stroke, pct, color }: { size: number; stroke: number; pct: number; color: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const length = c * (SWEEP / 360);
  const ring = { cx: size / 2, cy: size / 2, r, fill: "none", strokeWidth: stroke, strokeLinecap: "round" as const, transform: `rotate(${START} ${size / 2} ${size / 2})` };
  return (
    <>
      <circle {...ring} stroke="var(--color-track)" strokeDasharray={`${length} ${c}`} />
      {pct > 0 && <circle {...ring} stroke={color} strokeDasharray={`${length * pct} ${c}`} style={{ transition: "stroke-dasharray 0.5s ease" }} />}
    </>
  );
}

function Gauge({ value, target }: { value: number; target: number }) {
  const size = 220;
  const stroke = 18;
  const r = (size - stroke) / 2;
  const pct = target > 0 ? Math.min(1, value / target) : 0;
  const angle = ((START + SWEEP * pct) * Math.PI) / 180;
  const knob = { x: size / 2 + r * Math.cos(angle), y: size / 2 + r * Math.sin(angle) };
  return (
    <svg className="gauge" viewBox={`0 0 ${size} ${size - 24}`} role="img" aria-label={`${value} of ${target} calories`}>
      <Arc size={size} stroke={stroke} pct={pct} color="var(--color-ink)" />
      {target > 0 && <circle cx={knob.x} cy={knob.y} r={12} fill="var(--color-surface)" stroke="var(--color-ink)" strokeWidth={8} />}
      <text x="50%" y="108" textAnchor="middle" fontSize="40" fontWeight="600" letterSpacing="-1" fill="var(--color-text-primary)" style={{ fontFamily: "var(--font-display)" }}>
        {value}
      </text>
      <text x="50%" y="136" textAnchor="middle" fontSize="14" fill="var(--color-text-muted)">
        {target > 0 ? `of ${target} kcal` : "kcal"}
      </text>
    </svg>
  );
}

function MacroTile({ tone, label, grams, target }: { tone: "carbs" | "protein" | "fat"; label: string; grams: number; target: number | undefined }) {
  const pct = target ? Math.min(1, grams / target) : 0;
  return (
    <div className={`macro-tile ${tone}`}>
      <div className="value">
        {Math.round(grams)}
        {target ? ` / ${Math.round(target)}` : ""} g
      </div>
      <div className="name">{label}</div>
      <svg width="46" height="40" viewBox="0 0 46 46" aria-hidden>
        <Arc size={46} stroke={6} pct={pct} color="var(--tile-arc)" />
      </svg>
    </div>
  );
}

export function NutritionSummary({ summary }: { summary: DaySummary | null }) {
  const totals = summary?.totals ?? { calories: 0, carbsG: 0, proteinG: 0, fatG: 0 };
  const targets = summary?.targets ?? null;
  const remaining = targets ? targets.dailyCalorieTarget - totals.calories : null;

  return (
    <div className="card mb-4">
      <Gauge value={totals.calories} target={targets?.dailyCalorieTarget ?? 0} />
      <div className="macro-grid">
        <MacroTile tone="carbs" label="Carbs" grams={totals.carbsG} target={targets?.dailyCarbsG} />
        <MacroTile tone="protein" label="Protein" grams={totals.proteinG} target={targets?.dailyProteinG} />
        <MacroTile tone="fat" label="Fat" grams={totals.fatG} target={targets?.dailyFatG} />
      </div>
      <div className="text-xs text-muted" style={{ marginTop: 14, textAlign: "center" }}>
        {targets
          ? remaining !== null && remaining >= 0
            ? `${remaining} kcal left today · targets set by your care team`
            : `${Math.abs(remaining ?? 0)} kcal over today's target`
          : "Your care team hasn't set daily targets yet."}
      </div>
    </div>
  );
}
