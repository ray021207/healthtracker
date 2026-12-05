import { describe, expect, it } from "vitest";

import { expandToNinetyDays } from "../planGenerationService.js";

describe("expandToNinetyDays", () => {
  it("repeats each 7-day week over its 30 days and numbers the days 1 to 90", () => {
    const week = (prefix: string) => Array.from({ length: 7 }, (_, i) => ({ meal: `${prefix}${i}` }));
    const days = expandToNinetyDays(["foundation", "build", "peak"].map((phaseName) => ({ phaseName, week: week(phaseName) }))) as Array<{ day: number; phase: string; meal: string }>;
    expect(days).toHaveLength(90);
    expect(days.map((d) => d.day)).toEqual(Array.from({ length: 90 }, (_, i) => i + 1));
    expect(days[7]).toMatchObject({ phase: "foundation", meal: "foundation0" });
    expect(days[30]).toMatchObject({ day: 31, phase: "build", meal: "build0" });
  });
});
