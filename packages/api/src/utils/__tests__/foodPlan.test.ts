import { describe, expect, it } from "vitest";

import { adjustToTarget, dayTotals, expandDay, findNumberProblems, kcalFromMacros, mealGi, portionLabel, type PlanDay, type PlanItem } from "../foodPlan.js";

const item = (food: string, portion: string, servings: number, [kcal, carbsG, fiberG, proteinG, fatG]: [number, number, number, number, number], gi: number | null = null): PlanItem => ({
  food, portion, servings, kcal, carbsG, fiberG, proteinG, fatG, gi,
});
const dal = item("Moong dal", "1 cup", 1, [210, 34, 12, 14, 4], 35);
const roti = item("Roti", "1 medium", 2, [110, 20, 3, 4, 2], 55);
const paneer = item("Paneer", "2 oz", 1, [165, 3, 0, 11, 12], null);
const day = (): PlanDay => ({
  meals: {
    breakfast: { name: "Dal and roti", items: [dal, roti] },
    lunch: { name: "Paneer roti", items: [paneer, roti] },
    dinner: { name: "Dal and paneer", items: [dal, paneer] },
  },
  hydrationLitres: 2.5,
  dailyNote: "Eat slowly.",
});
const targetsOf = (d: PlanDay) => {
  const t = dayTotals(d);
  return { dailyCalorieTarget: t.kcal, dailyProteinG: t.proteinG, dailyCarbsG: t.carbsG, dailyFatG: t.fatG };
};

describe("expandDay", () => {
  it("adds up meals and keeps GI, fat, hydration and the tip", () => {
    const out = expandDay(day());
    expect(out.meals.breakfast).toMatchObject({ calories: 430, carbsG: 74, proteinG: 22, fatG: 8, description: "Moong dal: 1 cup; Roti: 2 medium" });
    expect(out.meals.breakfast?.giIndex).toBe(47);
    expect(out.totalCalories).toBe(Object.values(out.meals).reduce((s, m) => s + m.calories, 0));
    expect(out).toMatchObject({ hydrationLitres: 2.5, dailyNote: "Eat slowly." });
  });

  it("gives no GI when nothing in the meal has one", () => {
    expect(mealGi([paneer])).toBeNull();
  });
});

describe("portionLabel", () => {
  it.each([
    ["½ cup", 1.5, "¾ cup"],
    ["1/3 cup", 2.5, "2½ × 1/3 cup"],
    ["1 slice (1 oz)", 2, "2 slices"],
    ["1 slice (1 oz)", 1, "1 slice (1 oz)"],
    ["6 oz", 0.5, "3 oz"],
    ["0.5 cup", 2, "2 × 0.5 cup"],
    ["About 5 oz", 2, "2 × About 5 oz"],
  ])("%s x %s -> %s", (portion, n, label) => {
    expect(portionLabel(portion, n)).toBe(label);
  });
});

describe("kcalFromMacros", () => {
  it("counts fiber at 2 kcal per gram", () => {
    expect(kcalFromMacros({ carbsG: 14, fiberG: 2, proteinG: 4, fatG: 1 })).toBe(77);
  });
});

describe("adjustToTarget", () => {
  it("moves portions toward the target in half steps, keeping the foods and the input", () => {
    const start = day();
    const target = { ...targetsOf(start), dailyCalorieTarget: dayTotals(start).kcal * 1.15 };
    const out = adjustToTarget(start, target);
    expect(Math.abs(dayTotals(out).kcal / target.dailyCalorieTarget - 1)).toBeLessThanOrEqual(0.05);
    for (const slot of ["breakfast", "lunch", "dinner"] as const) {
      expect(out.meals[slot]?.items.map((i) => i.food)).toEqual(start.meals[slot]?.items.map((i) => i.food));
      for (const i of out.meals[slot]?.items ?? []) expect((i.servings * 2) % 1).toBe(0);
    }
    expect(start).toEqual(day());
  });
});

describe("findNumberProblems", () => {
  it("accepts a day on target", () => {
    expect(findNumberProblems(day(), targetsOf(day()))).toEqual([]);
  });

  it("flags calories over 5% off and blocks over 10%", () => {
    const t = targetsOf(day());
    expect(findNumberProblems(day(), { ...t, dailyCalorieTarget: t.dailyCalorieTarget * 1.08 })).toMatchObject([{ blocking: false }]);
    expect(findNumberProblems(day(), { ...t, dailyCalorieTarget: t.dailyCalorieTarget * 1.3 })).toMatchObject([{ blocking: true }]);
  });

  it("flags carbs and protein that are far off", () => {
    const text = (d: PlanDay, over = {}) => findNumberProblems(d, { ...targetsOf(d), ...over }).map((p) => p.text).join(" | ");
    expect(text(day(), { dailyCarbsG: 400, dailyProteinG: 300 })).toMatch(/carbs are .* protein is/);
  });
});
