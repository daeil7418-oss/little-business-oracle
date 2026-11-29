import { describe, expect, it } from "vitest";
import {
  fromKstInput,
  isOverdue,
  publicAppointments,
  readSchedule,
  scheduleSchema,
  toKstInput,
  editableSchedule,
  scheduleUrgency,
  daysUntil,
  SCHEDULE_MINUTES,
  EDITABLE_SCHEDULE_KINDS,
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
      {
        kind: "material",
        label: "추가 자료 제출 마감",
        at: "2026-12-01T09:00:00+09:00",
        done: false,
      },
      {
        kind: "feedback",
        label: "피드백 및 상담 약속",
        at: "2026-12-03T14:00:00+09:00",
        done: false,
      },
      {
        kind: "consultation",
        label: "기존 별도 상담 일정",
        at: "2026-12-04T10:00:00+09:00",
        done: true,
      },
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

describe("two-stage schedules and advance reminders", () => {
  const now = new Date("2026-11-29T14:40:00Z"); // Nov 29 23:40 KST
  it("offers two stages with optional material deadline", () => {
    expect(EDITABLE_SCHEDULE_KINDS).toEqual(["material", "feedback"]);
    expect(
      scheduleSchema.parse({ feedback: { at: "2026-12-01T10:00:00+09:00" } }).material,
    ).toBeNull();
  });
  it("offers exactly six ten-minute values", () => {
    expect(SCHEDULE_MINUTES).toEqual(["00", "10", "20", "30", "40", "50"]);
  });
  it("starts the blue five-day reminder at D-5 and retains it on D-4", () => {
    expect(scheduleUrgency("2026-12-04T09:00:00+09:00", false, now)).toBe("five");
    expect(scheduleUrgency("2026-12-03T09:00:00+09:00", false, now)).toBe("five");
    expect(scheduleUrgency("2026-12-05T09:00:00+09:00", false, now)).toBe("future");
  });
  it("changes to green at D-3 and retains it on D-2", () => {
    expect(scheduleUrgency("2026-12-02T09:00:00+09:00", false, now)).toBe("three");
    expect(scheduleUrgency("2026-12-01T09:00:00+09:00", false, now)).toBe("three");
  });
  it("changes to orange at D-1 and retains it until the due time", () => {
    expect(scheduleUrgency("2026-11-30T09:00:00+09:00", false, now)).toBe("one");
    expect(scheduleUrgency("2026-11-29T23:50:00+09:00", false, now)).toBe("one");
  });
  it("turns red immediately after the scheduled time", () => {
    expect(scheduleUrgency("2026-11-29T23:30:00+09:00", false, now)).toBe("overdue");
  });
  it("excludes completed appointments from every reminder tier", () => {
    for (const at of ["2026-12-04", "2026-12-02", "2026-11-30", "2026-11-28"]) {
      expect(scheduleUrgency(`${at}T10:00:00+09:00`, true, now)).toBe("done");
    }
  });
  it("counts KST calendar days rather than rolling 24-hour windows", () => {
    expect(daysUntil("2026-12-04T09:00:00+09:00", now)).toBe(5);
    expect(daysUntil("2026-11-30T00:00:00+09:00", new Date("2026-11-29T14:59:59Z"))).toBe(1);
    expect(daysUntil("2026-11-30T09:00:00+09:00", new Date("2026-11-29T15:00:00Z"))).toBe(0);
  });
  it("retains a legacy consultation-only date in the unified appointment", () => {
    const item = { at: "2026-12-03T14:20:00+09:00", done: false };
    expect(editableSchedule({ consultation: item }).feedback).toEqual(item);
    expect(publicAppointments({ consultation: item }).map((event) => event.kind)).toEqual([
      "feedback",
    ]);
  });
  it("deduplicates matching legacy appointments but keeps distinct dates and completion", () => {
    const item = { at: "2026-12-03T14:20:00+09:00", done: false };
    expect(publicAppointments({ consultation: item, feedback: item })).toHaveLength(1);
    expect(
      publicAppointments({ consultation: { ...item, done: true }, feedback: item }),
    ).toHaveLength(2);
    expect(
      editableSchedule({
        consultation: item,
        feedback: { ...item, at: "2026-12-04T14:20:00+09:00" },
      }).consultation,
    ).toEqual(item);
  });
});
