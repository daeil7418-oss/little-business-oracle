import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Save, CalendarDays, Check } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { listApplications } from "@/lib/applications.functions";
import { saveConsultationSchedule } from "@/lib/consultation-schedule.functions";
import {
  appointmentDisplay,
  fromKstInput,
  isOverdue,
  publicAppointments,
  readSchedule,
  SCHEDULE_KINDS,
  SCHEDULE_LABELS,
  toKstInput,
} from "@/lib/consultation-schedule";
import { displayName } from "@/lib/clients";

export function ScheduleEditor({
  applicationId,
  value,
}: {
  applicationId: string;
  value: unknown;
}) {
  const [schedule, setSchedule] = useState(() => readSchedule(value));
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
      <div className="grid gap-4 lg:grid-cols-3">
        {SCHEDULE_KINDS.map((kind) => (
          <div key={kind} className="min-w-0 space-y-2">
            <label className="block space-y-2">
              <span className="font-bold">{SCHEDULE_LABELS[kind]} (한국시간)</span>
              <input
                type="datetime-local"
                aria-label={SCHEDULE_LABELS[kind]}
                className="min-h-12 w-full min-w-0 rounded-md border border-border bg-card px-3"
                value={schedule[kind] ? toKstInput(schedule[kind].at) : ""}
                onChange={(event) => {
                  const at = event.target.value;
                  setSchedule((current) => ({
                    ...current,
                    [kind]: at
                      ? { at: fromKstInput(at), done: current[kind]?.done ?? false }
                      : null,
                  }));
                  setMessage("");
                }}
              />
            </label>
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
        ))}
      </div>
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

export function ConsultationCalendar() {
  const list = useServerFn(listApplications);
  const query = useQuery({ queryKey: ["member", "clients-all"], queryFn: () => list() });
  const [day, setDay] = useState<Date | undefined>();
  const [month, setMonth] = useState(new Date());
  const [filter, setFilter] = useState("all");
  const [client, setClient] = useState("");
  const [now] = useState(() => new Date());
  const clients = (query.data ?? []).filter((row) => row.kind === "consulting");
  const events = clients
    .flatMap((row) =>
      publicAppointments(row.consultation_schedule).map((event) => ({
        ...event,
        id: row.id,
        name: displayName(row),
      })),
    )
    .sort((a, b) => a.at.localeCompare(b.at));
  const shown = events.filter((event) => {
    const date = toKstInput(event.at).slice(0, 10);
    return (
      (!day || date === format(day, "yyyy-MM-dd")) &&
      (filter === "all" ||
        (filter === "overdue"
          ? isOverdue(event.at, event.done, now)
          : !event.done && !isOverdue(event.at, false, now)))
    );
  });
  const selected = clients.find((row) => row.id === client);
  return (
    <div className="space-y-6 text-[17px] leading-relaxed">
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
          className="w-full rounded-md border border-border [--cell-size:2.6rem]"
          modifiers={{
            appointments: events.map(
              (event) => new Date(`${toKstInput(event.at).slice(0, 10)}T12:00:00`),
            ),
          }}
          modifiersClassNames={{
            appointments: "font-bold underline decoration-primary decoration-2 underline-offset-4",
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
          <ul className="divide-y divide-border">
            {shown.map((event) => (
              <li
                key={`${event.id}-${event.kind}`}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div className="min-w-0">
                  <Link
                    className="font-bold text-primary underline"
                    to="/admin/applications/$id"
                    params={{ id: event.id }}
                  >
                    {event.name}
                  </Link>
                  <p>
                    {event.label} · {appointmentDisplay(event.at)}
                  </p>
                  <p
                    className={
                      isOverdue(event.at, event.done, now)
                        ? "text-destructive"
                        : "text-muted-foreground"
                    }
                  >
                    {event.done
                      ? "완료"
                      : isOverdue(event.at, false, now)
                        ? "기한 지남 · 약속 확인 필요"
                        : "예정"}
                  </p>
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
