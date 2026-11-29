import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Save, CalendarDays, Check, Bell } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { listApplications } from "@/lib/applications.functions";
import { saveConsultationSchedule } from "@/lib/consultation-schedule.functions";
import {
  appointmentDisplay,
  fromKstInput,
  isOverdue,
  publicAppointments,
  editableSchedule,
  EDITABLE_SCHEDULE_KINDS,
  SCHEDULE_LABELS,
  SCHEDULE_MINUTES,
  toKstInput,
  scheduleUrgency,
  urgencyDisplay,
  URGENCY_LABELS,
  type ScheduleUrgency,
} from "@/lib/consultation-schedule";
import { displayName } from "@/lib/clients";

function useScheduleEvents() {
  const list = useServerFn(listApplications);
  const query = useQuery({
    queryKey: ["member", "clients-all"],
    queryFn: () => list(),
    refetchInterval: 60_000,
    refetchOnWindowFocus: "always",
  });
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const update = () => setNow(new Date());
    const timer = window.setInterval(update, 60_000);
    window.addEventListener("focus", update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", update);
    };
  }, []);
  const clients = (query.data ?? []).filter((row) => row.kind === "consulting");
  const events = clients
    .flatMap((row) =>
      publicAppointments(row.consultation_schedule).map((event) => ({
        ...event,
        id: row.id,
        name: displayName(row),
        urgency: scheduleUrgency(event.at, event.done, now),
      })),
    )
    .sort((a, b) => a.at.localeCompare(b.at));
  return { query, now, clients, events };
}

export function ScheduleEditor({
  applicationId,
  value,
}: {
  applicationId: string;
  value: unknown;
}) {
  const [schedule, setSchedule] = useState(() => editableSchedule(value));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const save = useServerFn(saveConsultationSchedule);
  const cache = useQueryClient();
  async function submit() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await save({ data: { applicationId, schedule } });
      await Promise.all([
        cache.invalidateQueries({ queryKey: ["member", "clients-all"] }),
        cache.invalidateQueries({ queryKey: ["member", "application", applicationId] }),
      ]);
      setMessage("일정을 저장했습니다. 신청 결과 확인에서도 약속을 볼 수 있습니다.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "일정을 저장하지 못했습니다.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      className="space-y-4 border-y border-border py-6 text-[17px]"
      aria-label="업체 약속 일정"
    >
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <CalendarDays /> 업체 약속 일정
      </h2>
      <div className="grid gap-6 lg:grid-cols-2">
        {EDITABLE_SCHEDULE_KINDS.map((kind, index) => {
          const parts = schedule[kind] ? toKstInput(schedule[kind].at) : "";
          const date = parts.slice(0, 10),
            hour = parts.slice(11, 13) || "09",
            minute = parts.slice(14, 16) || "00";
          const update = (nextDate: string, nextHour: string, nextMinute: string) => {
            setSchedule((current) => ({
              ...current,
              [kind]: nextDate
                ? {
                    at: fromKstInput(`${nextDate}T${nextHour}:${nextMinute}`),
                    done: current[kind]?.done ?? false,
                  }
                : null,
            }));
            setMessage("");
          };
          return (
            <div key={kind} className="min-w-0 space-y-3">
              <h3 className="font-bold">
                {index + 1}. {SCHEDULE_LABELS[kind]}
                {kind === "material" ? " (선택)" : ""}
              </h3>
              <p className="text-base text-muted-foreground">
                {kind === "material"
                  ? "추가 자료를 요청할 때만 정해 주세요."
                  : "분석 결과를 전달하고 상담하기로 정한 약속입니다."}
              </p>
              <label className="block space-y-2">
                <span>날짜 (한국시간)</span>
                <input
                  type="date"
                  aria-label={`${SCHEDULE_LABELS[kind]} 날짜`}
                  className="min-h-12 w-full min-w-0 rounded-md border border-border bg-card px-3"
                  value={date}
                  onChange={(event) =>
                    update(
                      event.target.value,
                      hour,
                      SCHEDULE_MINUTES.includes(minute as (typeof SCHEDULE_MINUTES)[number])
                        ? minute
                        : "00",
                    )
                  }
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-2">
                  <span>시</span>
                  <select
                    aria-label={`${SCHEDULE_LABELS[kind]} 시`}
                    disabled={!date}
                    className="min-h-12 w-full rounded-md border border-border bg-card px-3"
                    value={hour}
                    onChange={(event) =>
                      update(
                        date,
                        event.target.value,
                        SCHEDULE_MINUTES.includes(minute as (typeof SCHEDULE_MINUTES)[number])
                          ? minute
                          : "00",
                      )
                    }
                  >
                    {Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0")).map((h) => (
                      <option key={h} value={h}>
                        {h}시
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-2">
                  <span>분</span>
                  <select
                    aria-label={`${SCHEDULE_LABELS[kind]} 분`}
                    disabled={!date}
                    className="min-h-12 w-full rounded-md border border-border bg-card px-3"
                    value={minute}
                    onChange={(event) => update(date, hour, event.target.value)}
                  >
                    {!SCHEDULE_MINUTES.includes(minute as (typeof SCHEDULE_MINUTES)[number]) && (
                      <option value={minute}>{minute}분 (기존 일정)</option>
                    )}
                    {SCHEDULE_MINUTES.map((m) => (
                      <option key={m} value={m}>
                        {m}분
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="size-5 accent-primary"
                  disabled={!schedule[kind]}
                  checked={schedule[kind]?.done ?? false}
                  onChange={(event) => {
                    const done = event.target.checked;
                    setSchedule((current) => {
                      const item = current[kind];
                      return item ? { ...current, [kind]: { ...item, done } } : current;
                    });
                    setMessage("");
                  }}
                />
                {SCHEDULE_LABELS[kind]} 완료
              </label>
            </div>
          );
        })}
      </div>
      {schedule.consultation && (
        <div className="border-y border-border py-3 text-base">
          <p>
            기존 별도 상담 일정: {appointmentDisplay(schedule.consultation.at)}
            {schedule.consultation.done ? " · 완료" : ""}
          </p>
          <p className="text-muted-foreground">
            기존 약속은 유지됩니다. 통합 약속에 반영했다면 별도 일정을 삭제해 주세요.
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setSchedule((current) => ({ ...current, consultation: null }));
              setMessage("");
            }}
          >
            기존 별도 일정 삭제
          </Button>
        </div>
      )}
      <label className="block space-y-2">
        <span className="font-bold">내부 일정 메모 (고객에게 표시되지 않음)</span>
        <textarea
          className="min-h-24 w-full rounded-md border border-border bg-card p-3"
          maxLength={1000}
          value={schedule.note}
          onChange={(event) => setSchedule((current) => ({ ...current, note: event.target.value }))}
        />
      </label>
      <Button onClick={() => void submit()} disabled={busy} className="min-h-12 text-base">
        <Save />
        {busy ? "저장 중…" : "약속 일정 저장"}
      </Button>
      {message && (
        <p role="status" className="text-primary">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}

const ALERT_LEVELS = ["overdue", "one", "three", "five"] as const;
export function ScheduleReminders() {
  const { query, now, events } = useScheduleEvents();
  const reminders = events.filter((event) => ALERT_LEVELS.some((level) => level === event.urgency));
  return (
    <section
      aria-label="다가오는 일정 알림"
      className="space-y-4 border-y border-border py-5 text-[17px]"
    >
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <Bell /> 마감·피드백 일정 알림 <span className="text-base">{reminders.length}건</span>
      </h2>
      <p className="text-base text-muted-foreground">
        5일·3일·1일 전에 화면 알림이 바뀝니다. 완료 전까지 표시되며, 문자·카카오톡 발송은 아닙니다.
      </p>
      {query.isPending && <p role="status">일정을 확인하는 중…</p>}
      {query.isError && (
        <p role="alert">
          일정 알림을 불러오지 못했습니다.{" "}
          <Button variant="link" onClick={() => void query.refetch()}>
            다시 확인
          </Button>
        </p>
      )}
      {query.isSuccess && reminders.length === 0 && (
        <p>5일 이내 예정이거나 기한이 지난 미완료 일정이 없습니다.</p>
      )}
      <ul className="grid gap-3 md:grid-cols-2">
        {ALERT_LEVELS.flatMap((level) =>
          reminders
            .filter((event) => event.urgency === level)
            .map((event) => (
              <li
                key={`${event.id}-${event.kind}`}
                className={`schedule-alert schedule-${event.urgency}`}
              >
                <Link
                  to="/admin/applications/$id"
                  params={{ id: event.id }}
                  className="block space-y-1 rounded-md p-4"
                >
                  <strong className="block underline">{event.name}</strong>
                  <span className="block">{event.label}</span>
                  <span className="block text-base">{appointmentDisplay(event.at)}</span>
                  <strong className="block text-base">
                    {urgencyDisplay(event.at, event.done, now)}
                  </strong>
                </Link>
              </li>
            )),
        )}
      </ul>
    </section>
  );
}

export function ConsultationCalendar() {
  const { query, now, clients, events } = useScheduleEvents();
  const [day, setDay] = useState<Date | undefined>();
  const [month, setMonth] = useState(new Date());
  const [filter, setFilter] = useState("all");
  const [client, setClient] = useState("");
  const shown = events.filter(
    (event) =>
      (!day || toKstInput(event.at).slice(0, 10) === format(day, "yyyy-MM-dd")) &&
      (filter === "all" ||
        (filter === "overdue"
          ? isOverdue(event.at, event.done, now)
          : !event.done && !isOverdue(event.at, false, now))),
  );
  const selected = clients.find((row) => row.id === client);
  const dayLevels = new Map<string, ScheduleUrgency>();
  const priority = ["overdue", "one", "three", "five", "future", "done"];
  for (const event of events) {
    const date = toKstInput(event.at).slice(0, 10),
      previous = dayLevels.get(date);
    if (!previous || priority.indexOf(event.urgency) < priority.indexOf(previous))
      dayLevels.set(date, event.urgency);
  }
  const modifier = (level: ScheduleUrgency) => (date: Date) =>
    dayLevels.get(format(date, "yyyy-MM-dd")) === level;
  return (
    <div className="space-y-6 text-[17px] leading-relaxed">
      <ScheduleReminders />
      <div className="flex flex-wrap gap-3 text-base" aria-label="일정 색상 안내">
        {(["five", "three", "one", "overdue"] as const).map((level) => (
          <span key={level} className={`schedule-legend schedule-${level}`}>
            <span className="schedule-dot" />
            {URGENCY_LABELS[level]}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" aria-label="일정 필터">
        {[
          ["all", "전체 일정"],
          ["upcoming", "예정"],
          ["overdue", "기한 지남"],
        ].map(([key, label]) => (
          <Button
            key={key}
            variant={filter === key ? "default" : "outline"}
            aria-pressed={filter === key}
            onClick={() => setFilter(key ?? "all")}
          >
            {label}
          </Button>
        ))}
        <Button
          variant="ghost"
          onClick={() => {
            setDay(undefined);
            setMonth(new Date());
          }}
        >
          모든 날짜
        </Button>
      </div>
      {query.isPending && <p role="status">일정을 불러오는 중…</p>}
      {query.isError && (
        <p role="alert">
          일정을 불러오지 못했습니다.{" "}
          <Button variant="link" onClick={() => void query.refetch()}>
            다시 불러오기
          </Button>
        </p>
      )}
      <div className="grid items-start gap-6 xl:grid-cols-[350px_1fr]">
        <Calendar
          locale={ko}
          mode="single"
          month={month}
          onMonthChange={setMonth}
          selected={day}
          onSelect={setDay}
          className="schedule-calendar w-full rounded-md border border-border [--cell-size:2.6rem]"
          modifiers={{
            five: modifier("five"),
            three: modifier("three"),
            one: modifier("one"),
            overdue: modifier("overdue"),
            appointments: (date) => dayLevels.has(format(date, "yyyy-MM-dd")),
          }}
          modifiersClassNames={{
            five: "schedule-five schedule-date",
            three: "schedule-three schedule-date",
            one: "schedule-one schedule-date",
            overdue: "schedule-overdue schedule-date",
            appointments: "font-bold underline underline-offset-4",
          }}
        />
        <section aria-label="약속 목록" className="min-w-0">
          <h2 className="mb-4 text-xl font-bold">
            {day ? format(day, "yyyy년 M월 d일") : "업체별 약속"} · {shown.length}건
          </h2>
          {query.isSuccess && !shown.length && (
            <p className="border-y border-border py-8 text-muted-foreground">
              등록된 일정이 없습니다.
            </p>
          )}
          <ul className="space-y-3">
            {shown.map((event) => (
              <li
                key={`${event.id}-${event.kind}`}
                className={`schedule-alert schedule-${event.urgency} flex flex-wrap items-center justify-between gap-3 p-4`}
              >
                <div className="min-w-0">
                  <Link
                    className="font-bold underline"
                    to="/admin/applications/$id"
                    params={{ id: event.id }}
                  >
                    {event.name}
                  </Link>
                  <p>
                    {event.label} · {appointmentDisplay(event.at)}
                  </p>
                  <p className="font-bold">{urgencyDisplay(event.at, event.done, now)}</p>
                </div>
                <Button variant="outline" onClick={() => setClient(event.id)}>
                  <Check />
                  일정 관리
                </Button>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <label className="block space-y-2">
        <span className="font-bold">약속을 등록할 업체</span>
        <select
          aria-label="일정 업체 선택"
          className="min-h-12 w-full rounded-md border border-border bg-card px-3"
          value={client}
          onChange={(event) => setClient(event.target.value)}
        >
          <option value="">업체를 선택해 주세요</option>
          {clients.map((row) => (
            <option key={row.id} value={row.id}>
              {displayName(row)} · {row.status}
            </option>
          ))}
        </select>
      </label>
      {selected && (
        <ScheduleEditor
          key={selected.id}
          applicationId={selected.id}
          value={selected.consultation_schedule}
        />
      )}
    </div>
  );
}
