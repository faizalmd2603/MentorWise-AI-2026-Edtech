import { describe, expect, it } from "vitest";
import { formatDay, formatDayTime } from "../format-date";

describe("public dates use a consistent India time zone", () => {
  it("shows the next day when a UTC evening crosses midnight in India", () => {
    expect(formatDay("2026-12-11T20:30:00Z")).toBe("12 December 2026");
    expect(formatDayTime("2026-12-11T20:30:00Z")).toContain("2:00");
    expect(formatDayTime("2026-12-11T20:30:00Z")).toContain("IST");
  });
  it("does not throw when a date is unavailable", () => {
    expect(formatDay("invalid")).toBe("");
  });
});
