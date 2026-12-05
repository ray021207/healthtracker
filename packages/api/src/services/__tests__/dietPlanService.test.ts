import { describe, expect, it, vi } from "vitest";

vi.mock("../../lib/logger.js", () => ({ logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));

import { logger } from "../../lib/logger.js";
import { buildDietUserPrompt, buildReviewPrompt, DIET_REVIEW_PROMPT, generateDietPhases, parseDietResponse, type DietPromptInput } from "../dietPlanService.js";
import type { CompleteFn } from "../exercisePlanService.js";

const input = (over: Partial<DietPromptInput> = {}): DietPromptInput => ({
  ageYears: 50, gender: "FEMALE", heightCm: 165, weightKg: 170, targetWeightKg: 150, bmi: 28.3, bmr: 1361, tdee: 1872, activityLevel: "LIGHTLY_ACTIVE",
  isDiabetic: false, dietStyle: "INDIAN_VEGETARIAN", dietaryRestrictions: [], allergies: [], medicalConditions: [], medications: [],
  includeAyurvedic: false, includeAntiInflammatory: false, dailyCalorieTarget: 1122, dailyProteinG: 64, dailyCarbsG: 135, dailyFatG: 42, ...over,
});

const food = (name: string) => ({ food: name, portion: "1 cup", servings: 1, carbsG: 45, fiberG: 8, proteinG: 21, fatG: 14, gi: 40 });
const makeDay = (lunch = "Rajma bowl") => ({
  meals: {
    breakfast: { name: "Poha", items: [food("Poha")] },
    morningSnack: null,
    lunch: { name: lunch, items: [food(lunch)] },
    afternoonSnack: { name: "", items: [] },
    dinner: { name: "Dal and sabzi", items: [food("Dal and sabzi")] },
  },
  hydrationLitres: 2.5,
  dailyNote: "Eat slowly today.",
});
const reply = (body: object) => ({ text: JSON.stringify(body), stopReason: "end_turn", inputTokens: 1, outputTokens: 1 });
const asked = (user: string) => Number(/exactly (\d) in "days"/.exec(user)?.[1] ?? 7);
const week = (user: string, lunch?: string) => ({ days: Array.from({ length: asked(user) }, () => makeDay(lunch)) });

/** Stands in for Claude: `plan` answers planning requests and `review` answers review requests. */
const claude = (plan: (user: string) => object, review: (user: string) => object = () => ({ problems: [], unsafeNotes: [] })) =>
  vi.fn<CompleteFn>(async (system, user) => reply(system === DIET_REVIEW_PROMPT ? review(user) : plan(user)));
const unsafeIf = (word: string) => (user: string) => ({
  problems: user.split("PLAN TO CHECK")[1]!.split(/\nDay /).flatMap((text, i) => (i > 0 && text.includes(word) ? [{ day: i, severity: "unsafe", problem: `lunch contains ${word}` }] : [])),
  unsafeNotes: [],
});
const plans = (fn: ReturnType<typeof claude>) => fn.mock.calls.filter(([system]) => system !== DIET_REVIEW_PROMPT);

describe("prompts", () => {
  it("give Claude every preference, marker and target, and the reference values as guidance", () => {
    const prompt = buildDietUserPrompt(input({ dietStyle: "KETO", allergies: ["Peanut"], dietaryRestrictions: ["Jain"], medications: ["Metformin"], ldlMgDl: 150, clinicianNotes: "More fiber", dailyCarbsG: 40 }), "build");
    for (const part of ["Diet style: keto", "Peanut", "Jain", "Metformin", "LDL 150", "More fiber", "40 g carbs", "REFERENCE VALUES", "Bread, whole-wheat | 1 slice (1 oz) | 81"]) expect(prompt).toContain(part);
  });

  it("ask for Ayurvedic notes once, and only when they are switched on", () => {
    expect(buildDietUserPrompt(input({ includeAyurvedic: true }), "foundation")).toContain("ayurvedicRecommendations");
    expect(buildDietUserPrompt(input({ includeAyurvedic: true }), "build")).not.toContain("ayurvedicRecommendations");
    expect(buildDietUserPrompt(input(), "foundation")).not.toContain("ayurvedicRecommendations");
  });

  it("show the reviewer the patient, the meals, the tips and the notes", () => {
    const { days } = parseDietResponse(JSON.stringify(week("")));
    const prompt = buildReviewPrompt(input({ allergies: ["Peanut"] }), days, [{ name: "Ginger", suggestion: "Ginger tea", disclaimer: "" }]);
    for (const part of ["Peanut", "Day 7", "Rajma bowl", "tip: Eat slowly today.", "Note 1: Ginger. Ginger tea"]) expect(prompt).toContain(part);
  });
});

describe("generateDietPhases", () => {
  it("returns three reviewed weeks with GI, fat, tips and totals", async () => {
    const complete = claude((user) => week(user));
    const { phases } = await generateDietPhases(input(), complete);
    expect(complete).toHaveBeenCalledTimes(6);
    expect(phases.map((p) => p.phaseName)).toEqual(["foundation", "build", "peak"]);
    expect(phases[0]?.dietWeek[0]).toMatchObject({ totalCalories: 1122, totalFatG: 42, hydrationLitres: 2.5, dailyNote: "Eat slowly today.", meals: { lunch: { giIndex: 40 } } });
  });

  it("redoes only the days the reviewer calls unsafe, without logging why", async () => {
    vi.mocked(logger.warn).mockClear();
    const complete = claude(
      (user) => (user.includes("CORRECTION") ? week(user) : { days: Array.from({ length: 7 }, (_, i) => makeDay(i < 3 ? "Peanut noodles" : undefined)) }),
      unsafeIf("Peanut"),
    );
    const { phases } = await generateDietPhases(input({ allergies: ["nuts"] }), complete);
    expect(plans(complete).at(-1)?.[1]).toContain('Return exactly 3 in "days"');
    expect(JSON.stringify(phases)).not.toContain("Peanut");
    expect(phases[0]?.dietWeek).toHaveLength(7);
    expect(JSON.stringify(vi.mocked(logger.warn).mock.calls)).not.toContain("Peanut");
  });

  it("never returns a plan the reviewer still calls unsafe", async () => {
    await expect(generateDietPhases(input(), claude((user) => week(user, "Peanut noodles"), unsafeIf("Peanut")))).rejects.toThrow("safety review");
  });

  it("never returns a plan that could not be reviewed", async () => {
    await expect(generateDietPhases(input(), claude((user) => week(user), () => ({ oops: true })))).rejects.toThrow("safety review");
  });

  it("keeps a safe week with small misses after one more try", async () => {
    const complete = claude((user) => week(user), (user) => ({ problems: [{ day: 1, severity: "improve", problem: "more fiber" }], unsafeNotes: [] }));
    await expect(generateDietPhases(input(), complete)).resolves.toBeTruthy();
    expect(plans(complete)).toHaveLength(6);
  });

  it("drops wellness notes the reviewer rejects", async () => {
    const notes = [{ name: "Turmeric milk", suggestion: "Daily" }, { name: "Ginger tea", suggestion: "After meals" }];
    const complete = claude(
      (user) => ({ ...week(user), ...(user.includes('"foundation" week') ? { ayurvedicRecommendations: notes } : {}) }),
      (user) => ({ problems: [], unsafeNotes: user.includes("Turmeric milk") ? [1] : [] }),
    );
    const { ayurvedic } = await generateDietPhases(input({ dietStyle: "VEGAN", includeAyurvedic: true }), complete);
    expect(ayurvedic.map((n) => n.name)).toEqual(["Ginger tea"]);
  });

  it("tries again after a dropped connection or a cut-off reply, but not after an API refusal", async () => {
    let calls = 0;
    const flaky: CompleteFn = async (system, user) => {
      if (calls++ < 3) throw new Error("read ECONNRESET");
      return reply(system === DIET_REVIEW_PROMPT ? { problems: [], unsafeNotes: [] } : week(user));
    };
    await expect(generateDietPhases(input(), flaky)).resolves.toBeTruthy();
    const refused = vi.fn<CompleteFn>(async () => {
      throw Object.assign(new Error("invalid key"), { status: 401 });
    });
    await expect(generateDietPhases(input(), refused)).rejects.toThrow("invalid key");
    expect(refused).toHaveBeenCalledTimes(3);
  });
});

describe("parseDietResponse", () => {
  it("rejects short weeks, missing meals and cut-off replies", () => {
    const text = JSON.stringify(week(""));
    expect(parseDietResponse(text).days).toHaveLength(7);
    expect(() => parseDietResponse(text.slice(0, -40))).toThrow();
    expect(() => parseDietResponse(JSON.stringify({ days: [makeDay()] }))).toThrow();
    expect(() => parseDietResponse(text.replace(/"lunch":\{.*?\]\},/, ""))).toThrow();
  });
});
