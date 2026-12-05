import Anthropic from "@anthropic-ai/sdk";
import {
  PlanStatus,
  Prisma,
  Role,
} from "@prisma/client";

import { prisma } from "../lib/prisma.js";
import { decryptHealthProfileFields } from "../utils/healthProfileCrypto.js";
import { generateDietPhases } from "./dietPlanService.js";
import { anthropicComplete, generateExercisePhases, type ExercisePhase } from "./exercisePlanService.js";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
export const PLAN_MODEL = "claude-sonnet-5";
// A diet week usually takes 1 to 3 minutes; past this the connection has stalled and it is tried again.
export const DIET_REPLY_TIMEOUT_MS = 240 * 1000;

function calculateAge(dateOfBirth: Date): number {
  const now = new Date();
  let age = now.getFullYear() - dateOfBirth.getFullYear();
  const monthDelta = now.getMonth() - dateOfBirth.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && now.getDate() < dateOfBirth.getDate())) {
    age -= 1;
  }
  return age;
}

// Each phase is a 7-day template repeated over its 30 days.
export function expandToNinetyDays<T extends object>(weeks: Array<{ phaseName: string; week: T[] }>) {
  const days: Prisma.InputJsonValue[] = [];
  for (const { phaseName, week } of weeks) {
    for (let d = 0; d < 30; d++) {
      days.push({ ...week[d % 7], day: days.length + 1, phase: phaseName } as Prisma.InputJsonValue);
    }
  }
  return days;
}

export async function generatePatientPlan(patientId: string, generatedBy: string): Promise<void> {
  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
    include: { healthProfile: true },
  });

  if (!patient?.healthProfile) {
    throw new Error("This patient's health profile has not been entered yet, so a plan can't be generated.");
  }

  const profile = decryptHealthProfileFields(patient.healthProfile);

  const input = { ...profile, ageYears: calculateAge(patient.dateOfBirth), gender: patient.gender };
  // Separate calls, run side by side: each reply fits within the token limit, and each part can be
  // checked and retried on its own.
  const [diet, exercise] = await Promise.all([
    // The app adds up and fine-tunes the diet numbers, so the model does not need to reason at length.
    generateDietPhases(input, anthropicComplete(anthropic, PLAN_MODEL, { effort: "low", timeoutMs: DIET_REPLY_TIMEOUT_MS })),
    generateExercisePhases(input, anthropicComplete(anthropic, PLAN_MODEL)),
  ]);

  const dietPlan = expandToNinetyDays(diet.phases.map((p) => ({ phaseName: p.phaseName, week: p.dietWeek })));
  const exercisePlan = exercise.phases
    ? expandToNinetyDays(exercise.phases.map((p: ExercisePhase) => ({ phaseName: p.phaseName, week: p.exerciseWeek })))
    : [];
  const exerciseNotice = exercise.notice;

  const ayurvedicNotes = diet.ayurvedic.length ? diet.ayurvedic : Prisma.JsonNull;

  await prisma.generatedPlan.upsert({
    where: { patientId },
    create: {
      patientId,
      generatedBy,
      aiModel: PLAN_MODEL,
      startDate: new Date(),
      totalDays: 90,
      dietPlan,
      exercisePlan,
      exerciseNotice,
      ayurvedicNotes,
      status: PlanStatus.ACTIVE,
    },
    update: {
      regeneratedAt: new Date(),
      generatedBy,
      aiModel: PLAN_MODEL,
      startDate: new Date(),
      totalDays: 90,
      dietPlan,
      exercisePlan,
      exerciseNotice,
      ayurvedicNotes,
      status: PlanStatus.ACTIVE,
    },
  });
}

export async function getAdminPatientPlan(patientId: string, clinicId: string) {
  const patient = await prisma.patient.findFirst({
    where: { id: patientId, clinicId },
    include: { generatedPlan: true },
  });

  if (!patient) return null;
  return patient.generatedPlan;
}

export async function getPatientPlan(patientId: string) {
  return prisma.generatedPlan.findUnique({ where: { patientId } });
}

export async function ensurePatientInClinic(patientId: string, clinicId: string) {
  return prisma.patient.findFirst({
    where: { id: patientId, clinicId },
    select: { id: true },
  });
}

export const defaultActorRole = Role.ADMIN;
