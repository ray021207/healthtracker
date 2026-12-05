import { describe, expect, it, vi } from "vitest";

import { BLOCKED_BLOOD_PRESSURE, EXERCISE_FAILED_NOTICE } from "../../utils/exerciseSafety.js";
import { generateExercisePhases, type CompleteFn, type ExercisePromptInput } from "../exercisePlanService.js";

const input: ExercisePromptInput = {
  ageYears: 58,
  gender: "FEMALE",
  bmi: 27,
  activityLevel: "LIGHTLY_ACTIVE",
  isDiabetic: false,
  medicalConditions: [],
  medications: [],
  exerciseIntensity: "CHALLENGING",
  exerciseLimitations: "left knee pain",
};

const exercise = (name: string, type: string) => ({ name, type, intensity: "light", sets: 2, reps: 10, howTo: "Move slowly", easierOption: "Hold a chair" });
const day = (names: Array<[string, string]>, intensity = "light", effort = 3) => ({
  isRestDay: false,
  intensity,
  effort,
  totalDurationMinutes: 25,
  warmUp: { description: "Easy walk", durationMinutes: 5 },
  exercises: names.map(([n, t]) => exercise(n, t)),
  coolDown: { description: "Gentle stretches", durationMinutes: 5 },
  dayNote: "Nice and steady.",
});
const restDay = { isRestDay: true, totalDurationMinutes: 0, dayNote: "Rest and recover." };
const gentle = () => day([["Seated march", "cardio"], ["Supported heel raise", "balance"], ["Chair stretch", "flexibility"]]);
const plan = (first: unknown) =>
  JSON.stringify({
    phases: ["foundation", "build", "peak"].map((phaseName) => ({
      phaseName,
      exerciseWeek: [first, gentle(), restDay, gentle(), gentle(), restDay, gentle()],
    })),
  });

const reply = (text: string, stopReason = "end_turn") => ({ text, stopReason, inputTokens: 1, outputTokens: 1 });
const unsafe = plan(day([["Jumping jacks", "cardio"], ["Chair stretch", "flexibility"], ["Seated march", "cardio"]], "vigorous", 9));

describe("generateExercisePhases", () => {
  it("returns a plan that passes the checks, and puts the limits in the prompt", async () => {
    const complete = vi.fn<CompleteFn>().mockResolvedValue(reply(plan(gentle())));
    const result = await generateExercisePhases(input, complete);
    expect(result.notice).toBeNull();
    expect(result.phases).toHaveLength(3);
    const [, prompt] = complete.mock.calls[0]!;
    expect(prompt).toContain("Maximum intensity: moderate, effort 6 out of 10.");
    expect(prompt).toContain("Injuries or movements to avoid: left knee pain.");
    expect(prompt).toContain("Intensity: challenging.");
  });

  it("retries once with the broken rules, then accepts a corrected plan", async () => {
    const complete = vi.fn<CompleteFn>().mockResolvedValueOnce(reply(unsafe)).mockResolvedValueOnce(reply(plan(gentle())));
    const result = await generateExercisePhases(input, complete);
    expect(complete).toHaveBeenCalledTimes(2);
    expect(complete.mock.calls[1]![1]).toContain("Your previous plan broke these rules");
    expect(complete.mock.calls[1]![1]).toContain("includes jumping");
    expect(result.phases).toHaveLength(3);
  });

  it("never returns a plan that still breaks the limits", async () => {
    const complete = vi.fn<CompleteFn>().mockResolvedValue(reply(unsafe));
    const result = await generateExercisePhases(input, complete);
    expect(result).toEqual({ phases: null, notice: EXERCISE_FAILED_NOTICE });
  });

  it('keeps the duration when the model writes "minutes"', async () => {
    const walk = { name: "Slow walk", type: "cardio", intensity: "light", minutes: 12, howTo: "Walk slowly" };
    const first = { ...gentle(), exercises: [walk, ...gentle().exercises.slice(1)] };
    const result = await generateExercisePhases(input, vi.fn<CompleteFn>().mockResolvedValue(reply(plan(first))));
    expect(result.phases?.[0]?.exerciseWeek[0]?.exercises?.[0]?.durationMinutes).toBe(12);
  });

  it("rejects a cut-off reply instead of repairing it", async () => {
    const complete = vi.fn<CompleteFn>().mockResolvedValue(reply(plan(gentle()), "max_tokens"));
    expect((await generateExercisePhases(input, complete)).phases).toBeNull();
  });

  it("does not call the AI at all when blood pressure is very high", async () => {
    const complete = vi.fn<CompleteFn>();
    const result = await generateExercisePhases({ ...input, systolicBp: 185, diastolicBp: 95 }, complete);
    expect(result).toEqual({ phases: null, notice: BLOCKED_BLOOD_PRESSURE });
    expect(complete).not.toHaveBeenCalled();
  });
});
