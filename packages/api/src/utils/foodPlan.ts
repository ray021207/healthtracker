// Arithmetic for diet plans. Claude chooses the foods, portions and values; this adds them up, nudges
// portions toward the clinician's targets and reports days that are still off. No food knowledge here.

export const MEAL_SLOTS = ["breakfast", "morningSnack", "lunch", "afternoonSnack", "dinner"] as const;
export type MealSlot = (typeof MEAL_SLOTS)[number];

/** One food in a meal. Nutrition values are for one `portion`. */
export interface PlanItem {
  food: string;
  portion: string;
  servings: number;
  kcal: number;
  carbsG: number;
  fiberG: number;
  proteinG: number;
  fatG: number;
  gi: number | null;
}
export interface PlanMeal {
  name: string;
  items: PlanItem[];
}
export interface PlanDay {
  meals: Partial<Record<MealSlot, PlanMeal>>;
  hydrationLitres?: number;
  dailyNote?: string;
}

export interface DietMeal {
  name: string;
  description: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  giIndex?: number;
}
export interface DietDayOut {
  totalCalories: number;
  totalProteinG: number;
  totalCarbsG: number;
  totalFatG: number;
  meals: Partial<Record<MealSlot, DietMeal>>;
  hydrationLitres?: number;
  dailyNote?: string;
}

export interface FoodTargets {
  dailyCalorieTarget: number;
  dailyProteinG: number;
  dailyCarbsG: number;
  dailyFatG: number;
}

export const CALORIE_TOLERANCE = 0.05; // aim: a day within 5% of the target
export const CALORIE_LIMIT = 0.1; // a plan with a day further off than this is never saved
export const CARB_TOLERANCE = 0.2; // carbs: 20% (at least 15 g) either side of the target
export const PROTEIN_MINIMUM = 0.8; // protein: at least 80% of the target
// ---------------------------------------------------------------------------------------------
// Numbers
// ---------------------------------------------------------------------------------------------

export function servingLabel(n: number): string {
  const whole = Math.floor(n);
  const half = n - whole >= 0.5;
  if (whole === 0) return half ? "½" : "0";
  return half ? `${whole}½` : String(whole);
}

const FRACTIONS: Record<string, number> = { "¼": 1 / 4, "⅓": 1 / 3, "½": 1 / 2, "⅔": 2 / 3, "¾": 3 / 4 };

function amountLabel(n: number): string | null {
  const whole = Math.floor(n + 0.001);
  const rest = n - whole;
  if (rest < 0.01) return String(whole);
  const mark = Object.keys(FRACTIONS).find((k) => Math.abs((FRACTIONS[k] as number) - rest) < 0.01);
  return mark ? `${whole || ""}${mark}` : null;
}

/** "1½ servings of ½ cup" as a patient would measure it: "¾ cup". Falls back to "2½ × 1/3 cup". */
export function portionLabel(serving: string, servings: number): string {
  if (servings === 1) return serving;
  const plain = `${servingLabel(servings)} × ${serving}`;
  const m = /^(\d+\/\d+|\d*[¼⅓½⅔¾]|\d+)(?![\d.])\s*(.*)$/.exec(serving);
  if (!m) return plain;
  const [, amount = "", rest = ""] = m;
  const [top, bottom] = amount.split("/").map(Number);
  const mark = FRACTIONS[amount.slice(-1)];
  const value = amount.includes("/") ? (top as number) / (bottom as number) : mark === undefined ? Number(amount) : Number(amount.slice(0, -1) || 0) + mark;
  const total = amountLabel(value * servings);
  // Weights in brackets and ranges belong to one serving, so they are not carried over.
  const unit = rest.replace(/\s*\([^)]*\)/g, "").trim();
  if (!total || /\d/.test(unit)) return plain;
  const plural = value * servings > 1 ? unit.replace(/^(cup|slice|piece)\b/, "$1s") : unit;
  return `${total} ${plural}`.trim();
}

/** Calories from the macros (4 per gram of carbohydrate and protein, 9 of fat, 2 of fiber), so the two always agree. */
export const kcalFromMacros = (f: Pick<PlanItem, "carbsG" | "fiberG" | "proteinG" | "fatG">) =>
  Math.round(4 * Math.max(0, f.carbsG - f.fiberG) + 2 * f.fiberG + 4 * f.proteinG + 9 * f.fatG);

type Totals = Pick<PlanItem, "kcal" | "carbsG" | "fiberG" | "proteinG" | "fatG">;

const plus = (t: Totals, item: PlanItem, servings: number): Totals => ({
  kcal: t.kcal + item.kcal * servings,
  carbsG: t.carbsG + item.carbsG * servings,
  fiberG: t.fiberG + item.fiberG * servings,
  proteinG: t.proteinG + item.proteinG * servings,
  fatG: t.fatG + item.fatG * servings,
});
const sumItems = (items: readonly PlanItem[]) => items.reduce((t, i) => plus(t, i, i.servings), { kcal: 0, carbsG: 0, fiberG: 0, proteinG: 0, fatG: 0 } as Totals);

const dayItems = (day: PlanDay) => MEAL_SLOTS.flatMap((s) => day.meals[s]?.items ?? []);
export const dayTotals = (day: PlanDay) => sumItems(dayItems(day));

/** Meal GI: the GI of each food weighted by the carbohydrate it brings. Null when nothing in the meal has one. */
export function mealGi(items: readonly PlanItem[]): number | null {
  let carbs = 0;
  let weighted = 0;
  for (const i of items) {
    if (i.gi === null) continue;
    const available = Math.max(0, i.carbsG - i.fiberG) * i.servings;
    carbs += available;
    weighted += i.gi * available;
  }
  return carbs > 0 ? Math.round(weighted / carbs) : null;
}

/** Turns a planned day into the meal objects the plan screens show. Day totals are the sum of the meals shown. */
export function expandDay(day: PlanDay): DietDayOut {
  const out: DietDayOut = { totalCalories: 0, totalProteinG: 0, totalCarbsG: 0, totalFatG: 0, meals: {} };
  for (const slot of MEAL_SLOTS) {
    const meal = day.meals[slot];
    if (!meal?.items.length) continue;
    const t = sumItems(meal.items);
    const gi = mealGi(meal.items);
    const shown: DietMeal = {
      name: meal.name,
      description: meal.items.map((i) => `${i.food}: ${portionLabel(i.portion, i.servings)}`).join("; "),
      calories: Math.round(t.kcal),
      proteinG: Math.round(t.proteinG),
      carbsG: Math.round(t.carbsG),
      fatG: Math.round(t.fatG),
      fiberG: Math.round(t.fiberG),
    };
    if (gi !== null) shown.giIndex = gi;
    out.meals[slot] = shown;
    out.totalCalories += shown.calories;
    out.totalProteinG += shown.proteinG;
    out.totalCarbsG += shown.carbsG;
    out.totalFatG += shown.fatG;
  }
  if (day.hydrationLitres !== undefined) out.hydrationLitres = day.hydrationLitres;
  if (day.dailyNote) out.dailyNote = day.dailyNote;
  return out;
}

const carbSlack = (target: number) => Math.max(target * CARB_TOLERANCE, 15);

/** How far a day is from the targets; calories count most. */
function distance(t: Totals, g: FoodTargets): number {
  const off = Math.abs(t.kcal - g.dailyCalorieTarget) / g.dailyCalorieTarget;
  let cost = off / CALORIE_TOLERANCE + (Math.max(0, off - 0.03) / CALORIE_TOLERANCE) * 10;
  if (g.dailyCarbsG > 0) cost += Math.abs(t.carbsG - g.dailyCarbsG) / carbSlack(g.dailyCarbsG);
  if (g.dailyProteinG > 0) cost += Math.max(0, g.dailyProteinG - t.proteinG) / (g.dailyProteinG * (1 - PROTEIN_MINIMUM));
  if (g.dailyFatG > 0) cost += (Math.abs(t.fatG - g.dailyFatG) / g.dailyFatG) * 1.5;
  return cost;
}

/**
 * Moves a day toward the targets in half-serving steps. Each food stays within about half
 * of the planned portion (or one half-serving step) and inside its limit; foods are never added or removed.
 */
export function adjustToTarget(day: PlanDay, targets: FoodTargets): PlanDay {
  const next: PlanDay = { ...day, meals: {} };
  for (const slot of MEAL_SLOTS) {
    const meal = day.meals[slot];
    if (meal) next.meals[slot] = { ...meal, items: meal.items.map((i) => ({ ...i })) };
  }
  if (!(targets.dailyCalorieTarget > 0)) return next;

  const movable = dayItems(next).map((item) => ({ item, min: Math.max(0.5, Math.min(item.servings - 0.5, item.servings / 1.5)), max: Math.max(item.servings + 0.5, item.servings * 1.5) }));

  for (let step = 0; step < 80; step++) {
    const now = dayTotals(next);
    const moves = movable.flatMap(({ item, min, max }) =>
      [0.5, -0.5].filter((d) => item.servings + d >= min && item.servings + d <= max).map((delta) => ({ item, delta })),
    );
    let best: typeof moves = [];
    let bestCost = distance(now, targets) - 0.01;
    for (const a of moves) {
      const afterA = plus(now, a.item, a.delta);
      const single = distance(afterA, targets);
      if (single < bestCost) [best, bestCost] = [[a], single];
      // Trading a little of one food for another fixes macros without moving the calories much.
      for (const b of moves) {
        if (b.item === a.item || b.delta === a.delta) continue;
        const pair = distance(plus(afterA, b.item, b.delta), targets);
        if (pair < bestCost) [best, bestCost] = [[a, b], pair];
      }
    }
    if (!best.length) break;
    for (const { item, delta } of best) item.servings += delta;
  }
  return next;
}

// ---------------------------------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------------------------------

export interface DietProblem {
  kind: "numbers" | "review";
  text: string;
  /** A plan with a blocking problem is never saved. */
  blocking: boolean;
}

/** Where a day's numbers miss the targets. Whether the food suits the patient is reviewed by Claude. */
export function findNumberProblems(day: PlanDay, targets: FoodTargets): DietProblem[] {
  const problems: DietProblem[] = [];
  const add = (text: string, blocking = false) => problems.push({ kind: "numbers", text, blocking });

  const t = dayTotals(day);
  const { dailyCalorieTarget: kcal, dailyCarbsG: carbs, dailyProteinG: protein } = targets;
  const off = kcal > 0 ? Math.abs(t.kcal - kcal) / kcal : 0;
  if (off > CALORIE_TOLERANCE) add(`calories are ${Math.round(t.kcal)} against a ${kcal} target`, off > CALORIE_LIMIT);
  if (carbs > 0 && Math.abs(t.carbsG - carbs) > carbSlack(carbs)) add(`carbs are ${Math.round(t.carbsG)} g against a ${carbs} g target`);
  if (protein > 0 && t.proteinG < protein * PROTEIN_MINIMUM) add(`protein is ${Math.round(t.proteinG)} g against a ${protein} g target`);
  return problems;
}
