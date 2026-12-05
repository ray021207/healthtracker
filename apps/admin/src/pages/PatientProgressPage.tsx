import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Activity } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { api } from "../lib/api";
import { Button, Card, EmptyState, Skeleton } from "../components/ui";
import { FoodLogView } from "../components/FoodLogView";
import { GlucoseChart } from "../components/GlucoseChart";
import { NutritionAdherence } from "../components/NutritionAdherence";
import type { FoodLogDay, GlucosePoint, GlucoseRanges, NutritionAdherence as Adherence } from "../lib/nutrition";

// Keys rendered by dedicated components below, so they are skipped in the generic stat tiles.
const DEDICATED_KEYS = new Set(["weightTrend", "glucoseTrend", "glucoseRanges", "nutrition"]);

function humanize(key: string): string {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

export function PatientProgressPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ["progress", id],
    queryFn: () => api.getProgress(id),
    enabled: Boolean(id),
  });

  const { data: foodData, isLoading: foodLoading } = useQuery({
    queryKey: ["food-log", id],
    queryFn: () => api.getFoodLog(id),
    enabled: Boolean(id),
  });

  const progress = (data?.progress ?? {}) as Record<string, unknown>;
  const glucoseTrend = (Array.isArray(progress.glucoseTrend) ? progress.glucoseTrend : []) as GlucosePoint[];
  const glucoseRanges = (progress.glucoseRanges ?? null) as GlucoseRanges | null;
  const nutrition = (progress.nutrition ?? null) as Adherence | null;
  const foodLog = (foodData?.foodLog ?? []) as unknown as FoodLogDay[];
  const entries = Object.entries(progress);
  const weightTrend = Array.isArray(progress.weightTrend)
    ? (progress.weightTrend as Array<{ date?: unknown; weightKg?: unknown; weightLb?: unknown }>).filter(
        (item) => typeof item?.date === "string" && (typeof item?.weightLb === "number" || typeof item?.weightKg === "number"),
      )
    : [];
  const chartData = weightTrend.map((point) => ({
    date: new Date(String(point.date)).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    weightLb: Number(Number(point.weightLb ?? point.weightKg).toFixed(1)),
  }));

  const scalars = entries.filter(([k, v]) => !DEDICATED_KEYS.has(k) && (v == null || typeof v !== "object"));
  const objects = entries.filter(([k, v]) => !DEDICATED_KEYS.has(k) && v != null && typeof v === "object");

  return (
    <div className="page-enter">
      <div className="page-toolbar">
        <p className="subtitle">Logged metrics and adherence over the wellness programme</p>
        <Button variant="secondary" leftIcon={<ArrowLeft size={16} strokeWidth={1.5} />} onClick={() => navigate(`/patients/${id}`)}>
          Back
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} height={28} />
            ))}
          </div>
        </Card>
      ) : entries.length === 0 ? (
        <Card>
          <EmptyState icon={<Activity size={26} strokeWidth={1.5} />} title="No progress recorded yet" subtitle="Metrics will appear here once the patient starts logging." />
        </Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <Card>
            <div className="card-header"><h2>Weight Trend</h2></div>
            {chartData.length === 0 ? (
              <p className="text-sm text-secondary">No weight entries logged yet.</p>
            ) : (
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer>
                  <AreaChart data={chartData} margin={{ left: 8, right: 12, top: 12, bottom: 6 }}>
                    <defs>
                      <linearGradient id="weight-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-accent)" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="var(--color-accent)" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="4 4" stroke="var(--color-border)" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 12, fill: "var(--color-text-muted)" }} axisLine={false} tickLine={false} />
                    <YAxis
                      tick={{ fontSize: 12, fill: "var(--color-text-muted)" }} axisLine={false} tickLine={false}
                      unit=" lb"
                      width={56}
                      domain={["auto", "auto"]}
                    />
                    <Tooltip formatter={(value: number) => [`${value} lb`, "Weight"]} />
                    <Area
                      type="monotone"
                      dataKey="weightLb"
                      stroke="var(--color-accent)"
                      strokeWidth={2.5}
                      fill="url(#weight-fill)"
                      dot={{ r: 4, fill: "var(--color-surface)", stroke: "var(--color-accent)", strokeWidth: 2 }}
                      activeDot={{ r: 6, fill: "var(--color-accent)" }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          <GlucoseChart points={glucoseTrend} ranges={glucoseRanges} />

          {nutrition && <NutritionAdherence data={nutrition} />}

          <FoodLogView days={foodLog} loading={foodLoading} targetCalories={foodData?.targets?.dailyCalorieTarget} />

          {scalars.length > 0 && (
            <div className="grid-3">
              {scalars.map(([key, value]) => (
                <div className="stat-card" key={key}>
                  <div>
                    <div className="value" style={{ fontSize: 22 }}>{value == null ? "—" : String(value)}</div>
                    <div className="label">{humanize(key)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {objects.map(([key, value]) => (
            <Card key={key}>
              <div className="card-header"><h2>{humanize(key)}</h2></div>
              <pre
                style={{
                  margin: 0,
                  fontFamily: "monospace",
                  fontSize: 12,
                  color: "var(--color-text-secondary)",
                  background: "var(--color-bg)",
                  borderRadius: "var(--radius-md)",
                  padding: 16,
                  overflowX: "auto",
                  lineHeight: 1.6,
                }}
              >
                {JSON.stringify(value, null, 2)}
              </pre>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
