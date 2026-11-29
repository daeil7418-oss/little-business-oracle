import { z } from "zod";

export const SCHEDULE_KINDS = ["material", "feedback", "consultation"] as const;
export const EDITABLE_SCHEDULE_KINDS = ["material", "feedback"] as const;
export const SCHEDULE_MINUTES = ["00", "10", "20", "30", "40", "50"] as const;
export type ScheduleKind = (typeof SCHEDULE_KINDS)[number];
export const SCHEDULE_LABELS: Record<ScheduleKind, string> = {
  material: "추가 자료 제출 마감",
  feedback: "피드백 및 상담 약속",
  consultation: "기존 별도 상담 일정",
};
const appointment = z.object({
  at: z.string().datetime({ offset: true }),
  done: z.boolean().default(false),
});
export const scheduleSchema = z.object({
  material: appointment.nullable().default(null),
  feedback: appointment.nullable().default(null),
  consultation: appointment.nullable().default(null),
  note: z.string().trim().max(1000).default(""),
});
export type ConsultationSchedule = z.infer<typeof scheduleSchema>;
export function readSchedule(value: unknown): ConsultationSchedule {
  const parsed = scheduleSchema.safeParse(value);
  return parsed.success ? parsed.data : scheduleSchema.parse({});
}
export function publicAppointments(value: unknown) {
  const schedule = editableSchedule(value);
  return SCHEDULE_KINDS.flatMap((kind) => {
    const event = schedule[kind];
    return event ? [{ kind, label: SCHEDULE_LABELS[kind], at: event.at, done: event.done }] : [];
  });
}
// Migrate consultation-only/duplicate appointments without discarding distinct legacy dates.
export function editableSchedule(value: unknown): ConsultationSchedule {
  const schedule = readSchedule(value);
  if (!schedule.feedback && schedule.consultation) {
    return { ...schedule, feedback: schedule.consultation, consultation: null };
  }
  if (
    schedule.feedback &&
    schedule.consultation &&
    new Date(schedule.feedback.at).getTime() === new Date(schedule.consultation.at).getTime() &&
    schedule.feedback.done === schedule.consultation.done
  ) {
    return { ...schedule, consultation: null };
  }
  return schedule;
}
export type ScheduleUrgency = "five" | "three" | "one" | "overdue" | "future" | "done";
export const URGENCY_LABELS: Record<ScheduleUrgency, string> = {
  five: "5일 전 알림",
  three: "3일 전 알림",
  one: "1일 전 · 오늘 알림",
  overdue: "기한 경과",
  future: "예정",
  done: "완료",
};
export function daysUntil(at: string, now: Date): number {
  const day = (value: string) => Date.parse(`${toKstInput(value).slice(0, 10)}T00:00:00Z`);
  return Math.round((day(at) - day(now.toISOString())) / 86400000);
}
export function scheduleUrgency(at: string, done: boolean, now: Date): ScheduleUrgency {
  if (done) return "done";
  if (isOverdue(at, false, now)) return "overdue";
  const days = daysUntil(at, now);
  if (days <= 1) return "one";
  if (days <= 3) return "three";
  if (days <= 5) return "five";
  return "future";
}
export function urgencyDisplay(at: string, done: boolean, now: Date): string {
  const urgency = scheduleUrgency(at, done, now);
  if (urgency === "done") return "완료";
  if (urgency === "overdue") return "기한 경과 · 확인 필요";
  const days = daysUntil(at, now);
  return days === 0 ? "오늘 예정" : `D-${days} · ${URGENCY_LABELS[urgency]}`;
}
export function isOverdue(at: string, done: boolean, now: Date): boolean {
  return !done && new Date(at).getTime() < now.getTime();
}
export function appointmentDisplay(at: string): string {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(at));
}
export function toKstInput(at: string): string {
  return new Date(new Date(at).getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 16);
}
export function fromKstInput(value: string): string {
  return new Date(`${value}:00+09:00`).toISOString();
}
