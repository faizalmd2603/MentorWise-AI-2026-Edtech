import { describe, expect, it } from "vitest";
import { TRIAL_DAILY_LIMIT, TRIAL_QUESTION_MAX, TrialInput, isTrialAgent } from "../trial";

describe("free trial answers for signed-out visitors", () => {
  it("allows three free answers per visitor per day", () => {
    expect(TRIAL_DAILY_LIMIT).toBe(3);
  });

  it("rejects questions longer than the cap", () => {
    const tooLong = "a".repeat(TRIAL_QUESTION_MAX + 1);
    expect(TrialInput.safeParse({ agentId: "resume", question: tooLong }).success).toBe(false);
    expect(TrialInput.safeParse({ agentId: "resume", question: "Fix my resume summary" }).success).toBe(true);
  });

  it("keeps the video mentor behind sign-in", () => {
    expect(isTrialAgent("mentor")).toBe(false);
    expect(TrialInput.safeParse({ agentId: "mentor", question: "Hello there" }).success).toBe(false);
  });
});
