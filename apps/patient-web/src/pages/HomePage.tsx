import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Flame, Target, Sunrise, Sun, Moon, Droplet, ArrowRight, Sprout, Dumbbell } from "lucide-react";

import { useAuth } from "../lib/auth";
import { api, type DietDay, type ExerciseDay } from "../lib/api";
import { Badge, Card, Skeleton } from "../components/ui";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function WeekStrip() {
  const today = new Date();
  const todayIdx = today.getDay();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - todayIdx + i);
    return { label: DAYS[i], date: d.getDate(), isToday: i === todayIdx };
  });
  return (
    <div className="week-strip">
      {days.map((d, i) => (
        <div key={i} className={d.isToday ? "day-pill today" : "day-pill"}>
          <span className="dow">{d.label}</span>
          <span className="date">{d.date}</span>
        </div>
      ))}
    </div>
  );
}

function MetricCard({ icon, value, label, onClick, tone }: { icon: React.ReactNode; value: string; label: string; onClick: () => void; tone?: "flame" }) {
  return (
    <button onClick={onClick} className="card" style={{ flex: 1, cursor: "pointer", textAlign: "left", font: "inherit" }}>
      <div className={tone ? `icon-tile ${tone}` : "icon-tile"} style={{ marginBottom: 14 }}>{icon}</div>
      <div className="num" style={{ fontSize: 28, fontWeight: 600, lineHeight: 1.1 }}>{value}</div>
      <div className="text-xs text-muted mt-2">{label}</div>
    </button>
  );
}

export default function HomePage() {
  const { user, accessToken } = useAuth();
  const navigate = useNavigate();
  const [todayData, setTodayData] = useState<{ dayNumber: number; dietDay: DietDay | null; exerciseDay: ExerciseDay | null } | null>(null);
  const [progress, setProgress] = useState<{ adherencePercent: number; currentStreakDays: number; totalLoggedDays: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [careTeam, setCareTeam] = useState<{ notes: string; calories: number; protein: number; carbs: number; fat: number } | null>(null);

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  })();

  useEffect(() => {
    if (!accessToken) {
      setLoading(false);
      return;
    }
    Promise.all([
      api.getTodayPlan(accessToken).then((d) => d && setTodayData(d)),
      api.getProgress(accessToken).then((r) => r && setProgress(r.progress)),
      api.getHealthProfile(accessToken).then((r) => {
        const hp = r?.healthProfile;
        if (!hp) return;
        setCareTeam({
          notes: typeof hp.clinicianNotes === "string" ? hp.clinicianNotes : "",
          calories: Math.round(Number(hp.dailyCalorieTarget) || 0),
          protein: Math.round(Number(hp.dailyProteinG) || 0),
          carbs: Math.round(Number(hp.dailyCarbsG) || 0),
          fat: Math.round(Number(hp.dailyFatG) || 0),
        });
      }),
    ]).finally(() => setLoading(false));
  }, [accessToken]);

  const dietDay = todayData?.dietDay;
  const exerciseDay = todayData?.exerciseDay;
  const dayNum = todayData?.dayNumber ?? 1;

  return (
    <div className="page-pad">
      <div className="screen-title flex items-start justify-between gap-4 flex-wrap mb-4">
        <div>
          <div style={{ fontSize: 15, fontWeight: 500 }}>{greeting}</div>
          <h1 style={{ fontSize: 32, marginTop: 2 }}>{user?.firstName ?? "Welcome"}</h1>
          {progress && (
            <div className="text-sm sub mt-2">
              Day {dayNum} of 90 · {Math.round(progress.adherencePercent)}% adherence
            </div>
          )}
        </div>
      </div>

      <WeekStrip />

      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} height={100} radius={16} />
          ))}
        </div>
      ) : (
        <>
          {progress && (
            <div className="flex gap-3 mb-4">
              <MetricCard tone="flame" icon={<Flame size={20} strokeWidth={1.75} />} value={`${progress.currentStreakDays}d`} label="Current streak" onClick={() => navigate("/track")} />
              <MetricCard icon={<Target size={20} strokeWidth={1.5} />} value={`${Math.round(progress.adherencePercent)}%`} label="Adherence" onClick={() => navigate("/progress")} />
            </div>
          )}

          {careTeam && (careTeam.notes || careTeam.calories > 0) && (
            <Card className="mb-4">
              <div className="section-label" style={{ marginBottom: 8 }}>From your care team</div>
              {careTeam.calories > 0 && (
                <div style={{ fontSize: 14, marginBottom: careTeam.notes ? 10 : 0 }}>
                  <strong>Your daily targets:</strong> {careTeam.calories} kcal · {careTeam.carbs} g carbs · {careTeam.protein} g protein · {careTeam.fat} g fat
                </div>
              )}
              {careTeam.notes && <div style={{ fontSize: 14, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{careTeam.notes}</div>}
            </Card>
          )}

          {dietDay ? (
            <Card className="mb-4" onClick={() => navigate("/plan")} style={{ cursor: "pointer" }}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="section-label" style={{ marginBottom: 4 }}>Today's Nutrition · Day {dayNum}</div>
                  <div className="num" style={{ fontSize: 34, fontWeight: 600 }}>
                    {dietDay.totalCalories ?? "—"} <span className="text-sm text-secondary font-medium">kcal</span>
                  </div>
                </div>
                <Badge variant="primary">Day {dayNum}</Badge>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {dietDay.meals?.breakfast?.name && (
                  <div className="flex items-center gap-2 text-sm text-secondary">
                    <Sunrise size={15} strokeWidth={1.5} style={{ color: "var(--color-primary)" }} /> {dietDay.meals.breakfast.name}
                  </div>
                )}
                {dietDay.meals?.lunch?.name && (
                  <div className="flex items-center gap-2 text-sm text-secondary">
                    <Sun size={15} strokeWidth={1.5} style={{ color: "var(--color-primary)" }} /> {dietDay.meals.lunch.name}
                  </div>
                )}
                {dietDay.meals?.dinner?.name && (
                  <div className="flex items-center gap-2 text-sm text-secondary">
                    <Moon size={15} strokeWidth={1.5} style={{ color: "var(--color-primary)" }} /> {dietDay.meals.dinner.name}
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between mt-3" style={{ paddingTop: 14, borderTop: "1px solid var(--color-border)" }}>
                <span className="flex items-center gap-2 text-xs text-muted">
                  <Droplet size={14} strokeWidth={1.5} /> {dietDay.hydrationLitres ?? 2.5}L hydration target
                </span>
                <span className="flex items-center gap-1 text-xs font-semibold" style={{ color: "var(--color-primary)" }}>
                  View plan <ArrowRight size={14} strokeWidth={1.5} />
                </span>
              </div>
            </Card>
          ) : (
            <Card className="mb-4" onClick={() => navigate("/profile")} style={{ cursor: "pointer", textAlign: "center", padding: 28 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  margin: "0 auto 12px",
                  borderRadius: "var(--radius-lg)",
                  background: "var(--color-primary-subtle)",
                  color: "var(--color-primary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Sprout size={26} strokeWidth={1.5} />
              </div>
              <div className="font-semibold" style={{ color: "var(--color-text-primary)", fontSize: 16 }}>No plan generated yet</div>
              <div className="text-sm text-secondary mt-2">Generate your 90-day plan from your profile</div>
            </Card>
          )}

          {exerciseDay && (
            <Card className="mb-4">
              <div className="section-label" style={{ marginBottom: 10 }}>Today's Workout</div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2" style={{ fontSize: 20, fontWeight: 600, color: "var(--color-text-primary)" }}>
                    <Dumbbell size={18} strokeWidth={1.5} style={{ color: "var(--color-primary)" }} />
                    {exerciseDay.isRestDay ? "Rest Day" : `${exerciseDay.totalDurationMinutes ?? "—"} min`}
                  </div>
                  {!exerciseDay.isRestDay && exerciseDay.totalCaloriesBurned && (
                    <div className="text-sm text-secondary mt-2">~{exerciseDay.totalCaloriesBurned} kcal burn</div>
                  )}
                </div>
                {exerciseDay.phase && <Badge variant="primary">{exerciseDay.phase}</Badge>}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
