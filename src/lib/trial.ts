import { z } from "zod";

/** Mentors a signed-out visitor may try. The video mentor and unreleased mentors need an account. */
export const TRIAL_AGENT_IDS = [
  "core",
  "resume",
  "interview",
  "linkedin",
  "internship",
  "courses",
  "projects",
  "exam",
  "email",
  "humaniser",
  "instagram",
] as const;

/** Free answers per visitor address per day, and the ceiling for the whole site per day. */
export const TRIAL_DAILY_LIMIT = 3;
export const TRIAL_SITE_DAILY_LIMIT = 400;
export const TRIAL_QUESTION_MAX = 600;

export const TrialInput = z.object({
  agentId: z.enum(TRIAL_AGENT_IDS),
  question: z.string().trim().min(3).max(TRIAL_QUESTION_MAX),
});

export type TrialResult =
  | { ok: true; reply: string }
  | { ok: false; reason: "limit" | "unavailable" };

export function isTrialAgent(id: string): id is (typeof TRIAL_AGENT_IDS)[number] {
  return (TRIAL_AGENT_IDS as readonly string[]).includes(id);
}
