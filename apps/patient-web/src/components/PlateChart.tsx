import type { DaySummary } from "../lib/api";
import { PLATE_COLORS } from "../lib/food";

const CX = 118;
const CY = 118;
const RIM = 112; // outer edge of the plate
const WELL = 83; // flat centre of the plate
const R = 78; // food zones sit just inside the well

const point = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(CX + r * Math.cos(a)).toFixed(2)} ${(CY + r * Math.sin(a)).toFixed(2)}`;
};

// Pie sector from angle a0 to a1 (degrees, 0 = right, clockwise). The zones are a half and two quarters.
const sector = (r: number, a0: number, a1: number) =>
  `M${CX} ${CY} L${point(r, a0)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${point(r, a1)} Z`;

const arc = (r: number, a0: number, a1: number) => `M${point(r, a0)} A${r} ${r} 0 0 1 ${point(r, a1)}`;

const ZONES = [
  { category: "NONSTARCHY_VEG", label: "Veggies", a0: 90, a1: 270, color: PLATE_COLORS.NONSTARCHY_VEG, labelAt: [CX - 38, CY] },
  { category: "PROTEIN", label: "Protein", a0: 270, a1: 360, color: PLATE_COLORS.PROTEIN, labelAt: [CX + 35, CY - 33] },
  { category: "CARB", label: "Carbs", a0: 0, a1: 90, color: PLATE_COLORS.CARB, labelAt: [CX + 35, CY + 35] },
] as const;

// Lettering sits on the white porcelain.
const INK = "#151519";
const halo = { paintOrder: "stroke", stroke: "rgba(255,255,255,0.92)", strokeWidth: 3.2, strokeLinejoin: "round" } as const;

// Drinking glass: slightly wider at the top than at the base.
const GLASS = "M252 62 L298 62 L292 142 Q291.5 150 283 150 L267 150 Q258.5 150 258 142 Z";
const WATER_TOP = 70;
const WATER_BOTTOM = 148;

function Porcelain() {
  return (
    <>
      {/* shadow the plate casts on the table */}
      <circle cx={CX + 3} cy={CY + 6} r={RIM - 1} fill="#1B1530" opacity="0.22" filter="url(#plate-soft)" />
      {/* raised rim, lit from the upper left */}
      <circle cx={CX} cy={CY} r={RIM} fill="url(#plate-rim)" />
      <circle cx={CX} cy={CY} r={RIM - 0.4} fill="none" stroke="#C4C1BA" strokeWidth="0.8" />
      <circle cx={CX} cy={CY} r={RIM - 2.2} fill="none" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.85" />
      {/* slope down into the centre */}
      <circle cx={CX} cy={CY} r={WELL + 3} fill="none" stroke="url(#plate-slope)" strokeWidth="8" filter="url(#plate-blur)" />
      <circle cx={CX} cy={CY} r={WELL} fill="url(#plate-well)" />
    </>
  );
}

function Gloss() {
  return (
    <g fill="none" stroke="#FFFFFF" strokeLinecap="round" pointerEvents="none">
      <path d={arc(WELL + 6, 158, 204)} strokeWidth="3.2" opacity="0.95" />
      <path d={arc(WELL + 7, 128, 146)} strokeWidth="2.2" opacity="0.8" />
      <path d={arc(RIM - 8, 208, 252)} strokeWidth="5" opacity="0.4" filter="url(#plate-blur)" />
    </g>
  );
}

/**
 * Plate-method view of the day: half non-starchy vegetables, a quarter protein, a quarter
 * carbohydrate, plus a glass for water. Each zone fills up as the patient logs, and the
 * percentage is how much of that zone's goal share has been reached.
 */
export function PlateChart({ summary, waterOz, waterGoalOz }: { summary: DaySummary | null; waterOz: number; waterGoalOz: number }) {
  const zoneData = (category: string) => summary?.plate.zones.find((z) => z.category === category);
  const waterPct = waterGoalOz > 0 ? Math.min(100, Math.round((waterOz / waterGoalOz) * 100)) : 0;
  const waterY = WATER_BOTTOM - (WATER_BOTTOM - WATER_TOP) * (waterPct / 100);

  return (
    <div>
      <svg viewBox="0 0 310 242" role="img" aria-label="Plate method progress" style={{ width: "100%", maxWidth: 380, display: "block", margin: "0 auto" }}>
        <defs>
          <linearGradient id="plate-rim" x1="0.12" y1="0.08" x2="0.88" y2="0.95">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.48" stopColor="#F1F0EC" />
            <stop offset="1" stopColor="#D3D0C9" />
          </linearGradient>
          <linearGradient id="plate-slope" x1="0" y1="0.35" x2="1" y2="0.65">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.45" stopColor="#E2E0DA" />
            <stop offset="1" stopColor="#B4B0A8" />
          </linearGradient>
          <radialGradient id="plate-well" cx="0.42" cy="0.4" r="0.68">
            <stop offset="0" stopColor="#FCFCFA" />
            <stop offset="1" stopColor="#E9E7E2" />
          </radialGradient>
          <radialGradient id="plate-food-light" gradientUnits="userSpaceOnUse" cx={CX - 22} cy={CY - 28} r={R * 1.5}>
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.34" />
            <stop offset="0.6" stopColor="#FFFFFF" stopOpacity="0.04" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.12" />
          </radialGradient>
          <filter id="plate-soft" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <filter id="plate-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.4" />
          </filter>
          <clipPath id="plate-glass">
            <path d={GLASS} />
          </clipPath>
        </defs>

        <Porcelain />

        {ZONES.map((z) => {
          const d = zoneData(z.category);
          const pct = d?.completionPercent ?? 0;
          return (
            <g key={z.category}>
              <path d={sector(R, z.a0, z.a1)} fill={z.color} opacity={0.16} />
              {pct > 0 && (
                <>
                  <path d={sector(R * (pct / 100), z.a0, z.a1)} fill={z.color} opacity={0.94} />
                  <path d={sector(R * (pct / 100), z.a0, z.a1)} fill="url(#plate-food-light)" />
                </>
              )}
              {/* porcelain shows through between the zones */}
              <path d={sector(R, z.a0, z.a1)} fill="none" stroke="#F6F5F1" strokeWidth="3.5" strokeLinejoin="round" />
            </g>
          );
        })}

        <Gloss />

        {ZONES.map((z) => (
          <g key={z.category}>
            <text x={z.labelAt[0]} y={z.labelAt[1] - 3} textAnchor="middle" fontSize="20" fontWeight="700" fill={INK} style={{ ...halo, fontFamily: "var(--font-display)" }}>
              {zoneData(z.category)?.completionPercent ?? 0}%
            </text>
            <text x={z.labelAt[0]} y={z.labelAt[1] + 12} textAnchor="middle" fontSize="11" fontWeight="600" fill={INK} style={halo}>
              {z.label}
            </text>
          </g>
        ))}

        {/* water glass */}
        <g>
          <ellipse cx="277" cy="151" rx="23" ry="4" fill="#1B1530" opacity="0.18" filter="url(#plate-blur)" />
          <path d={GLASS} fill="var(--color-water)" opacity={0.1} />
          {waterPct > 0 && (
            <g clipPath="url(#plate-glass)">
              <rect x="248" y={waterY} width="56" height={156 - waterY} fill={PLATE_COLORS.WATER} opacity={0.88} />
              <ellipse cx="275" cy={waterY} rx="25" ry="2.6" fill="#FFFFFF" opacity="0.4" />
            </g>
          )}
          <path d={GLASS} fill="none" stroke="var(--color-text-muted)" strokeWidth="1.4" opacity={0.55} />
          <ellipse cx="275" cy="62" rx="23" ry="3.2" fill="none" stroke="var(--color-text-muted)" strokeWidth="1.2" opacity={0.55} />
          <path d="M259.5 72 L263 138" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.75" />
          <text x="275" y="178" textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--color-text-primary)" style={{ fontFamily: "var(--font-display)" }}>
            {waterPct}%
          </text>
          <text x="275" y="193" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--color-text-secondary)">
            Water
          </text>
        </g>
      </svg>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginTop: 8 }}>
        {ZONES.map((z) => {
          const d = zoneData(z.category);
          return (
            <div key={z.category} style={{ textAlign: "center", fontSize: 12, fontWeight: 600, color: "var(--color-text-primary)" }}>
              <span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 999, background: z.color, marginRight: 6 }} />
              {z.label}
              <div style={{ color: "var(--color-text-muted)", fontWeight: 400, marginTop: 2 }}>
                {d?.sharePercent ?? 0}% of plate · goal {d?.goalSharePercent ?? 0}%
              </div>
            </div>
          );
        })}
      </div>
      {(!summary || summary.plate.totalVolumeCups === 0) && (
        <div className="text-xs text-muted" style={{ textAlign: "center", marginTop: 10 }}>
          Log what you eat and your plate fills in.
        </div>
      )}
    </div>
  );
}
