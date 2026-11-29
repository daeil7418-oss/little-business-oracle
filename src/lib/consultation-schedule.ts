import { z } from "zod";

export const SCHEDULE_KINDS = ["material", "feedback", "consultation"] as const;
export type ScheduleKind = (typeof SCHEDULE_KINDS)[number];
export const SCHEDULE_LABELS: Record<ScheduleKind, string> = {
  material: "자료 제출 마감",
  feedback: "피드백 약속",
  consultation: "상담 일정",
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
  const schedule = readSchedule(value);
  return SCHEDULE_KINDS.flatMap((kind) => {
    const event = schedule[kind];
    return event ? [{ kind, label: SCHEDULE_LABELS[kind], at: event.at, done: event.done }] : [];
  });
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
