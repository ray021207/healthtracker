// Exercise safety limits. The app works these out from the patient's data, writes them into the
// prompt, and then checks the generated plan against them, so the AI never decides which limits
// apply. These limits are drawn from general exercise guidance and NEED CLINICIAN SIGN-OFF.

export type Intensity = "light" | "moderate" | "vigorous";

const RANK: Record<Intensity, number> = { light: 1, moderate: 2, vigorous: 3 };

export const OLDER_ADULT_AGE = 50;
export const SENIOR_AGE = 65;
const ADULT_AGE = 18;

// Fixed wording shown with every exercise plan, so the AI can never drop or reword it.
export const EXERCISE_STOP_WARNING =
  "Stop exercising and get medical help right away if you have chest pain, fainting, severe breathlessness or dizziness.";
export const BLOCKED_UNDER_18 =
  "Exercise plans aren't created automatically for patients under 18. Please ask your care team.";
export const BLOCKED_BLOOD_PRESSURE =
  "Your blood pressure reading is very high, so an exercise plan wasn't created. Please contact your care team before starting any exercise.";
export const EXERCISE_FAILED_NOTICE =
  "We couldn't create an exercise plan that met your safety limits. Please try generating again, or ask your care team.";

export interface ExerciseSafetyInput {
  ageYears: number;
  activityLevel: string;
  bmi: number;
  isDiabetic: boolean;
  systolicBp?: number | null;
  diastolicBp?: number | null;
  limitations?: string | null;
}

export interface ExerciseLimits {
  /** Patient-facing reason when no exercise plan should be generated at all. */
  blocked: string | null;
  maxIntensity: Intensity;
  maxEffort: number;
  olderAdult: boolean; // 50+
  senior: boolean; // 65+
  sedentary: boolean;
  diabetic: boolean;
  highBp: boolean; // 140/90 or higher
  veryHighBp: boolean; // 160/100 or higher
  highBmi: boolean; // 30 or higher
  limitations: string | null;
}

const atLeast = (input: ExerciseSafetyInput, systolic: number, diastolic: number) =>
  (input.systolicBp ?? 0) >= systolic || (input.diastolicBp ?? 0) >= diastolic;

export function exerciseLimits(input: ExerciseSafetyInput): ExerciseLimits {
  const olderAdult = input.ageYears >= OLDER_ADULT_AGE;
  const senior = input.ageYears >= SENIOR_AGE;
  const veryHighBp = atLeast(input, 160, 100);

  let maxIntensity: Intensity = olderAdult ? "moderate" : "vigorous";
  let maxEffort = senior ? 5 : olderAdult ? 6 : 8;
  if (veryHighBp) {
    maxIntensity = "light";
    maxEffort = 3;
  }

  let blocked: string | null = null;
  if (input.ageYears < ADULT_AGE) blocked = BLOCKED_UNDER_18;
  else if (atLeast(input, 180, 110)) blocked = BLOCKED_BLOOD_PRESSURE;

  return {
    blocked,
    maxIntensity,
    maxEffort,
    olderAdult,
    senior,
    sedentary: input.activityLevel === "SEDENTARY",
    diabetic: input.isDiabetic,
    highBp: atLeast(input, 140, 90),
    veryHighBp,
    highBmi: input.bmi >= 30,
    limitations: input.limitations?.trim() || null,
  };
}

/** The SAFETY LIMITS section of the prompt (wording approved by the clinic). */
export function safetyPromptSection(limits: ExerciseLimits): string {
  const blocks: string[] = [
    `Maximum intensity: ${limits.maxIntensity}, effort ${limits.maxEffort} out of 10.
Light = can sing. Moderate = can talk, not sing. Vigorous = only a few words.`,
  ];

  // Only offered when nothing stricter applies, so the prompt never contradicts itself.
  if (!limits.olderAdult && limits.maxIntensity === "vigorous") {
    blocks.push("- Vigorous (up to 8/10) only from month 2, at most 2 days a week, never back to back.");
  }
  if (limits.olderAdult) {
    blocks.push(`- No vigorous or high-intensity exercise in any month. Maximum moderate, 6/10.
- Never include HIIT, sprints, running intervals, jumping, burpees, very heavy or
  maximum-effort lifting, or breath-holding while lifting.
- Use low-impact cardio such as walking, cycling, swimming or elliptical.
- Strength on 2 non-consecutive days, light to moderate load, 10-15 reps.
- Balance and flexibility at least 2 days a week.
- At least 2 rest or very light days a week.
- Progress by adding a little time or reps, never by raising intensity.`);
  }
  if (limits.senior) {
    blocks.push(`- Maximum 5/10. Sessions up to 40 minutes.
- Balance at least 3 days a week, holding a chair or wall.
- Offer a seated or supported option for every standing exercise.
- Avoid getting down to or up from the floor.`);
  }
  if (limits.sedentary) blocks.push("- Month 1 is light only, starting with 10-20 minute sessions.");
  if (limits.diabetic) {
    blocks.push(`- No more than 2 days in a row without activity. Suggest easy walks after meals.
- Remind them to check blood sugar as the care team advised, carry fast-acting sugar
  and wear supportive shoes.`);
  }
  if (limits.highBp) blocks.push("- No heavy lifting, breath-holding or head-below-heart positions.");
  if (limits.veryHighBp) blocks.push("- Light only, 3/10.");
  if (limits.highBmi) blocks.push("- Low-impact only. No jumping.");
  if (limits.limitations) {
    blocks.push("- Never include movements that strain those areas. Use a safe alternative.");
  }

  return blocks.join("\n");
}

/** Highest intensity allowed in a given month (0 = foundation, 1 = build, 2 = peak). */
export function monthCap(limits: ExerciseLimits, month: number): { intensity: Intensity; effort: number } {
  let intensity = limits.maxIntensity;
  let effort = limits.maxEffort;
  if (month === 0 && intensity === "vigorous") {
    intensity = "moderate";
    effort = 6;
  }
  if (month === 0 && limits.sedentary) {
    intensity = "light";
    effort = Math.min(effort, 3);
  }
  return { intensity, effort };
}

export interface CheckedExercise {
  name: string;
  type: string;
  intensity: Intensity;
  sets?: number | null;
  reps?: number | string | null;
  durationMinutes?: number | null;
  howTo?: string | null;
  easierOption?: string | null;
}

export interface CheckedDay {
  isRestDay: boolean;
  intensity?: Intensity | null;
  effort?: number | null;
  totalDurationMinutes: number;
  warmUp?: { description: string } | null;
  coolDown?: { description: string } | null;
  exercises?: CheckedExercise[] | null;
}

interface Ban {
  label: string;
  pattern: RegExp;
}

// Checked against everything the patient will read.
const HIGH_IMPACT: Ban[] = [
  { label: "jumping", pattern: /\bjump|\bplyo|\bburpee|\bhops?\b|\bhopping\b|skipping rope/ },
  { label: "sprints", pattern: /\bsprint/ },
];
const HARD_EFFORT: Ban[] = [
  { label: "HIIT or intervals", pattern: /\bhiit\b|high[- ]intensity|\binterval/ },
  { label: "very heavy or maximum-effort lifting", pattern: /\bheavy\b|max(imum)?[- ]effort|\b1\s?rm\b|one[- ]rep max/ },
];
const HIGH_BP: Ban[] = [
  { label: "heavy lifting", pattern: /\bheavy\b|\bdeadlift|\bbarbell/ },
  { label: "head-below-heart positions", pattern: /headstand|handstand|inver(ted|sion)|downward[- ]?(facing )?dog/ },
  { label: "breath-holding", pattern: /hold(ing)? (your )?breath|breath[- ]hold/ },
];
// Checked against exercise names only: these words appear innocently in instructions.
const RUNNING: Ban = { label: "running or jogging", pattern: /\brun(ning)?\b|\bjog(ging)?\b|high knees|mountain climber/ };
const FLOOR: Ban = {
  label: "floor work",
  pattern: /\bfloor\b|\bplank|push[- ]?up|\bcrunch|sit[- ]?up|\bbridge|dead ?bug|bird[- ]?dog|superman/,
};
const SUPPORTED = /wall|chair|seated|standing|incline|counter|\bbed\b/;

// "No jumping" or "walk instead of running" must not count as including the movement.
const withoutNegations = (text: string) =>
  text.toLowerCase().replace(/\b(no|not|never|without|avoid|don't|do not|instead of)\s+(\w+\s+)?[\w-]+/g, " ");

function bannedMovements(limits: ExerciseLimits, day: CheckedDay): string[] {
  const exercises = day.exercises ?? [];
  const names = [...exercises.map((e) => e.name), day.warmUp?.description ?? "", day.coolDown?.description ?? ""];
  const allText = withoutNegations(
    [...names, ...exercises.flatMap((e) => [e.howTo ?? "", e.easierOption ?? ""])].join(" . "),
  );
  const nameText = withoutNegations(names.join(" . "));

  const found = new Set<string>();
  const anyText: Ban[] = [
    ...(limits.olderAdult ? [...HIGH_IMPACT, ...HARD_EFFORT] : []),
    ...(limits.highBmi ? HIGH_IMPACT : []),
    ...(limits.highBp ? HIGH_BP : []),
  ];
  for (const ban of anyText) if (ban.pattern.test(allText)) found.add(ban.label);
  if ((limits.olderAdult || limits.highBmi) && RUNNING.pattern.test(nameText)) found.add(RUNNING.label);
  if (limits.senior) {
    for (const exercise of exercises) {
      const name = exercise.name.toLowerCase();
      if (FLOOR.pattern.test(name) && !SUPPORTED.test(name)) found.add(`${FLOOR.label} (${exercise.name})`);
    }
  }
  return [...found];
}

/**
 * Every way a generated plan breaks the limits. An empty list means the checks passed; it does
 * not prove the plan is safe (injuries, for one, can't be checked reliably from names).
 */
export function findExerciseViolations(weeks: CheckedDay[][], limits: ExerciseLimits): string[] {
  const problems: string[] = [];

  weeks.forEach((week, month) => {
    const cap = monthCap(limits, month);
    const label = (day: number) => `month ${month + 1}, day ${day + 1}`;

    week.forEach((day, index) => {
      if (day.isRestDay) return;
      const where = label(index);
      const exercises = day.exercises ?? [];

      if (!day.intensity) problems.push(`${where}: intensity is missing`);
      const levels = [day.intensity, ...exercises.map((e) => e.intensity)].filter(Boolean) as Intensity[];
      if (levels.some((l) => RANK[l] > RANK[cap.intensity])) {
        problems.push(`${where}: intensity is above ${cap.intensity}`);
      }
      if (day.effort == null) problems.push(`${where}: effort is missing`);
      else if (day.effort > cap.effort) problems.push(`${where}: effort ${day.effort} is above ${cap.effort}/10`);

      // A gentle recovery day (say, a walk and stretches) may be short; harder days need the full structure.
      const lightDay = day.intensity === "light";
      if (exercises.length > 6 || exercises.length < (lightDay ? 1 : 3)) problems.push(`${where}: needs 3-6 exercises`);
      if (!lightDay && (!day.warmUp || !day.coolDown)) problems.push(`${where}: needs a warm-up and a cool-down`);

      if (limits.senior && day.totalDurationMinutes > 40) problems.push(`${where}: session is over 40 minutes`);
      if (limits.sedentary && month === 0 && day.totalDurationMinutes > 20) {
        problems.push(`${where}: session is over 20 minutes in month 1`);
      }
      for (const e of exercises) {
        if (!(e.sets && e.reps) && !e.durationMinutes) problems.push(`${where}: "${e.name}" has no sets and reps or minutes`);
      }
      for (const ban of bannedMovements(limits, day)) problems.push(`${where}: includes ${ban}`);
    });

    // The 7-day template repeats all month, so day 7 sits right before day 1.
    const adjacent = (flags: boolean[]) => flags.some((on, i) => on && flags[(i + 1) % flags.length]);
    const active = (day: CheckedDay) => (day.isRestDay ? [] : (day.exercises ?? []));

    const vigorous = week.map(
      (d) => !d.isRestDay && (d.intensity === "vigorous" || active(d).some((e) => e.intensity === "vigorous")),
    );
    if (vigorous.filter(Boolean).length > 2) problems.push(`month ${month + 1}: more than 2 vigorous days`);
    if (adjacent(vigorous)) problems.push(`month ${month + 1}: vigorous days are back to back`);

    if (limits.olderAdult) {
      const restOrLight = week.filter((d) => d.isRestDay || d.intensity === "light").length;
      if (restOrLight < 2) problems.push(`month ${month + 1}: needs at least 2 rest or light days`);

      const strength = week.map((d) => active(d).filter((e) => e.type === "strength").length >= 2);
      if (strength.filter(Boolean).length > 2) problems.push(`month ${month + 1}: more than 2 strength days`);
      if (adjacent(strength)) problems.push(`month ${month + 1}: strength days are back to back`);

      const balanceOrFlex = week.filter((d) =>
        active(d).some((e) => e.type === "balance" || e.type === "flexibility"),
      ).length;
      if (balanceOrFlex < 2) problems.push(`month ${month + 1}: needs balance or flexibility on 2 days`);
    }
    if (limits.senior) {
      const balance = week.filter((d) => active(d).some((e) => e.type === "balance")).length;
      if (balance < 3) problems.push(`month ${month + 1}: needs balance on at least 3 days`);
    }
    if (limits.diabetic) {
      const rest = week.map((d) => d.isRestDay);
      if (rest.some((_, i) => rest[i] && rest[(i + 1) % 7] && rest[(i + 2) % 7])) {
        problems.push(`month ${month + 1}: more than 2 days in a row without activity`);
      }
    }
  });

  // 50+: progress with time or reps, never intensity, measured from month 1. Not applied to
  // sedentary patients: their month 1 is deliberately held light, so some step up afterwards is
  // expected. Every month is still held to the age and health caps above.
  if (limits.olderAdult && !limits.sedentary) {
    const hardest = (week: CheckedDay[]) => {
      const days = week.filter((d) => !d.isRestDay);
      return {
        effort: Math.max(0, ...days.map((d) => d.effort ?? 0)),
        rank: Math.max(0, ...days.flatMap((d) => [d.intensity, ...(d.exercises ?? []).map((e) => e.intensity)].map((l) => (l ? RANK[l] : 0)))),
      };
    };
    const [first, ...later] = weeks;
    const start = first ? hardest(first) : null;
    later.forEach((week, index) => {
      const now = hardest(week);
      if (start && (now.rank > start.rank || now.effort > start.effort)) {
        problems.push(
          `month ${index + 2}: raises intensity above month 1 (highest effort ${start.effort}/10 there); add time or reps only`,
        );
      }
    });
  }

  return problems;
}
