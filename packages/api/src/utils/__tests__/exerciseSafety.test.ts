import { describe, expect, it } from "vitest";

import {
  BLOCKED_BLOOD_PRESSURE,
  BLOCKED_UNDER_18,
  exerciseLimits,
  findExerciseViolations,
  monthCap,
  safetyPromptSection,
  type CheckedDay,
  type CheckedExercise,
  type ExerciseSafetyInput,
} from "../exerciseSafety.js";

const person = (over: Partial<ExerciseSafetyInput> = {}): ExerciseSafetyInput => ({
  ageYears: 35,
  activityLevel: "MODERATELY_ACTIVE",
  bmi: 24,
  isDiabetic: false,
  systolicBp: 118,
  diastolicBp: 76,
  ...over,
});

const move = (name: string, type: string, intensity: CheckedExercise["intensity"] = "light"): CheckedExercise => ({ name, type, intensity, sets: 2, reps: 10 });

const workout = (exercises: CheckedExercise[], over: Partial<CheckedDay> = {}): CheckedDay => ({
  isRestDay: false,
  intensity: "light",
  effort: 3,
  totalDurationMinutes: 20,
  warmUp: { description: "Easy walk" },
  coolDown: { description: "Gentle stretches" },
  exercises,
  ...over,
});
const rest: CheckedDay = { isRestDay: true, totalDurationMinutes: 0 };

// A gentle week that satisfies the strictest rules.
const gentle = () =>
  workout([move("Seated march", "cardio"), move("Wall-supported heel raise", "balance"), move("Chair stretch", "flexibility")]);
const strength = () =>
  workout([move("Chair sit-to-stand", "strength"), move("Wall push-up", "strength"), move("Supported one-leg stand", "balance")]);
const safeWeek = (): CheckedDay[] => [strength(), gentle(), rest, strength(), gentle(), rest, gentle()];
const month = (week = safeWeek()) => [week, safeWeek(), safeWeek()];

describe("exerciseLimits", () => {
  it("allows vigorous work under 50 but not from 50 on", () => {
    expect(exerciseLimits(person({ ageYears: 49 }))).toMatchObject({ maxIntensity: "vigorous", maxEffort: 8, olderAdult: false });
    expect(exerciseLimits(person({ ageYears: 50 }))).toMatchObject({ maxIntensity: "moderate", maxEffort: 6, olderAdult: true });
    expect(exerciseLimits(person({ ageYears: 65 }))).toMatchObject({ maxIntensity: "moderate", maxEffort: 5, senior: true });
  });

  it("keeps the age cap however active the patient says they are", () => {
    expect(exerciseLimits(person({ ageYears: 72, activityLevel: "EXTRA_ACTIVE" })).maxIntensity).toBe("moderate");
  });

  it("limits to light at 160/100 on either number, and blocks at 180/110", () => {
    expect(exerciseLimits(person({ diastolicBp: 100 }))).toMatchObject({ maxIntensity: "light", maxEffort: 3, blocked: null });
    expect(exerciseLimits(person({ systolicBp: 180 })).blocked).toBe(BLOCKED_BLOOD_PRESSURE);
    expect(exerciseLimits(person({ diastolicBp: 110 })).blocked).toBe(BLOCKED_BLOOD_PRESSURE);
  });

  it("creates no automatic plan under 18", () => {
    expect(exerciseLimits(person({ ageYears: 17 })).blocked).toBe(BLOCKED_UNDER_18);
  });

  it("eases a sedentary patient in with a light first month", () => {
    const limits = exerciseLimits(person({ activityLevel: "SEDENTARY" }));
    expect(monthCap(limits, 0)).toEqual({ intensity: "light", effort: 3 });
    expect(monthCap(limits, 1)).toEqual({ intensity: "vigorous", effort: 8 });
  });
});

describe("safetyPromptSection", () => {
  it("includes only the blocks that apply, without contradictions", () => {
    const older = safetyPromptSection(exerciseLimits(person({ ageYears: 55, isDiabetic: true, systolicBp: 146, bmi: 32 })));
    expect(older).toContain("No vigorous or high-intensity exercise in any month");
    expect(older).toContain("carry fast-acting sugar");
    expect(older).toContain("No heavy lifting, breath-holding");
    expect(older).toContain("Low-impact only");
    expect(older).not.toContain("Vigorous (up to 8/10)");
    expect(older).not.toContain("Maximum 5/10");

    const highBp = safetyPromptSection(exerciseLimits(person({ systolicBp: 165 })));
    expect(highBp).toContain("Light only, 3/10");
    expect(highBp).not.toContain("Vigorous (up to 8/10)");
  });
});

describe("findExerciseViolations", () => {
  const older = exerciseLimits(person({ ageYears: 56 }));
  const senior = exerciseLimits(person({ ageYears: 70 }));
  const expectProblem = (weeks: CheckedDay[][], limits: ReturnType<typeof exerciseLimits>, text: string) =>
    expect(findExerciseViolations(weeks, limits).join(" | ")).toContain(text);

  it("passes a gentle week for every age group", () => {
    for (const age of [30, 56, 70]) {
      expect(findExerciseViolations(month(), exerciseLimits(person({ ageYears: age })))).toEqual([]);
    }
  });

  it("rejects vigorous intensity and high effort over 50", () => {
    const week = safeWeek();
    week[1] = { ...gentle(), intensity: "vigorous", effort: 8 };
    expectProblem(month(week), older, "intensity is above moderate");
    expectProblem(month(week), older, "effort 8 is above 6/10");
  });

  it.each(["Jumping jacks", "HIIT circuit", "Hill sprints", "Burpees", "Heavy squats", "Easy jog"])(
    "rejects %s over 50",
    (name) => {
      const week = safeWeek();
      week[1] = workout([move(name, "cardio"), move("Chair stretch", "flexibility"), move("Seated march", "cardio")]);
      expect(findExerciseViolations(month(week), older).length).toBeGreaterThan(0);
    },
  );

  it("does not mistake 'no jumping' or 'instead of running' for the movement", () => {
    const week = safeWeek();
    week[1] = workout([
      { ...move("Step jacks", "cardio"), howTo: "Step side to side, no jumping", easierOption: "Walk instead of running" },
      move("Chair stretch", "flexibility"),
      move("Supported leg swing", "balance"),
    ]);
    expect(findExerciseViolations(month(week), older)).toEqual([]);
  });

  it("rejects unsupported floor work at 65+, but allows supported versions", () => {
    const week = safeWeek();
    week[1] = workout([move("Plank hold", "strength"), move("Chair stretch", "flexibility"), move("Supported leg swing", "balance")]);
    expectProblem(month(week), senior, "floor work");
    expect(findExerciseViolations(month(week), older).join()).not.toContain("floor work");
  });

  it("enforces rest days, spaced strength days, balance and session length", () => {
    expectProblem(month(Array.from({ length: 7 }, gentle).map((d) => ({ ...d, intensity: "moderate" as const, effort: 5 }))), older, "at least 2 rest or light days");
    expectProblem(month([strength(), strength(), rest, gentle(), gentle(), rest, gentle()]), older, "strength days are back to back");
    const noBalance = safeWeek().map((d) => (d.isRestDay ? d : { ...d, exercises: [move("Seated march", "cardio"), move("Easy cycle", "cardio"), move("Slow walk", "cardio")] }));
    expectProblem(month(noBalance), senior, "needs balance on at least 3 days");
    const long = safeWeek();
    long[1] = { ...gentle(), totalDurationMinutes: 50 };
    expectProblem(month(long), senior, "over 40 minutes");
  });

  it("rejects an exercise with no sets, reps or minutes", () => {
    const week = safeWeek();
    week[1] = workout([{ name: "Slow walk", type: "cardio", intensity: "light" }, move("Chair stretch", "flexibility"), move("Supported leg swing", "balance")]);
    expectProblem(month(week), older, "has no sets and reps or minutes");
  });

  it("stops 50+ plans getting harder in later months, while a sedentary patient may step up within the cap", () => {
    const at = (effort: number) => safeWeek().map((d) => (d.isRestDay ? d : { ...d, effort }));
    expectProblem([at(3), at(3), at(4)], older, "month 3: raises intensity above month 1");
    expect(findExerciseViolations([at(3), at(3), at(3)], older)).toEqual([]);
    expect(findExerciseViolations([at(3), at(4), at(5)], exerciseLimits(person({ ageYears: 30 })))).toEqual([]);

    const sedentary = exerciseLimits(person({ ageYears: 70, activityLevel: "SEDENTARY" }));
    expect(findExerciseViolations([at(3), at(4), at(5)], sedentary)).toEqual([]);
    expectProblem([at(3), at(4), at(6)], sedentary, "effort 6 is above 5/10");
    expectProblem([at(4), at(4), at(4)], sedentary, "month 1, day 1: effort 4 is above 3/10");
  });

  it("allows a short light recovery day, but not a short or unwarmed moderate day", () => {
    const recovery = workout([move("Slow walk", "cardio")], { warmUp: null, coolDown: null });
    const week = safeWeek();
    week[4] = recovery;
    expect(findExerciseViolations(month(week), older)).toEqual([]);
    week[4] = { ...recovery, intensity: "moderate", effort: 5 };
    expectProblem(month(week), older, "needs 3-6 exercises");
    expectProblem(month(week), older, "needs a warm-up and a cool-down");
  });

  it("limits vigorous days under 50 and keeps them out of month 1", () => {
    const adult = exerciseLimits(person({ ageYears: 30 }));
    const hard = () => ({ ...gentle(), intensity: "vigorous" as const, effort: 8 });
    expectProblem(month([hard(), gentle(), rest, gentle(), gentle(), rest, gentle()]), adult, "month 1, day 1: intensity is above moderate");
    expectProblem([safeWeek(), [hard(), hard(), rest, gentle(), gentle(), rest, gentle()], safeWeek()], adult, "back to back");
  });

  it("does not let a diabetic patient go 3 days without activity, counting the week wrapping round", () => {
    const diabetic = exerciseLimits(person({ isDiabetic: true }));
    expectProblem(month([rest, gentle(), gentle(), gentle(), gentle(), rest, rest]), diabetic, "more than 2 days in a row");
  });
});
