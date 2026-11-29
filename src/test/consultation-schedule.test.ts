import { describe, expect, it } from "vitest";
import {
  fromKstInput,
  isOverdue,
  publicAppointments,
  readSchedule,
  scheduleSchema,
  toKstInput,
} from "@/lib/consultation-schedule";
describe("consultation appointment rules", () => {
  it("stores all three appointments without exposing the internal note", () => {
    const schedule = {
      material: { at: "2026-12-01T09:00:00+09:00", done: false },
      feedback: { at: "2026-12-03T14:00:00+09:00", done: false },
      consultation: { at: "2026-12-04T10:00:00+09:00", done: true },
      note: "운영자 전용 메모",
    };
    expect(publicAppointments(schedule)).toEqual([
      { kind: "material", label: "자료 제출 마감", at: "2026-12-01T09:00:00+09:00", done: false },
      { kind: "feedback", label: "피드백 약속", at: "2026-12-03T14:00:00+09:00", done: false },
      { kind: "consultation", label: "상담 일정", at: "2026-12-04T10:00:00+09:00", done: true },
    ]);
    expect(JSON.stringify(publicAppointments(schedule))).not.toContain("운영자 전용");
  });
  it("round-trips a Korea-time appointment regardless of browser timezone", () => {
    expect(fromKstInput("2026-12-03T14:00")).toBe("2026-12-03T05:00:00.000Z");
    expect(toKstInput("2026-12-03T05:00:00.000Z")).toBe("2026-12-03T14:00");
  });
  it("marks only unfinished elapsed appointments overdue", () => {
    const now = new Date("2026-11-29T14:06:00Z");
    expect(isOverdue("2026-11-28T14:00:00Z", false, now)).toBe(true);
    expect(isOverdue("2026-11-28T14:00:00Z", true, now)).toBe(false);
    expect(isOverdue("2026-12-01T14:00:00Z", false, now)).toBe(false);
  });
  it("leaves legacy applications unscheduled and rejects invalid timestamps", () => {
    expect(readSchedule({}).feedback).toBeNull();
    expect(scheduleSchema.safeParse({ feedback: { at: "not a date", done: false } }).success).toBe(
      false,
    );
  });
});
