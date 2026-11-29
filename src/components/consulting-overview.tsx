import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/client-views";
import { listApplications } from "@/lib/applications.functions";
import { STATUSES, displayName } from "@/lib/clients";
import { ContactInquiryList } from "@/components/contact-inquiry";
import { appointmentDisplay, publicAppointments } from "@/lib/consultation-schedule";

export function ConsultingOverview() {
  const list = useServerFn(listApplications);
  const query = useQuery({ queryKey: ["member", "clients-all"], queryFn: () => list() });
  if (query.isPending) return <p role="status">컨설팅 현황을 불러오는 중…</p>;
  if (query.isError) return <p role="alert">컨설팅 현황을 불러오지 못했습니다. <Button variant="link" onClick={() => void query.refetch()}>다시 불러오기</Button></p>;
  const clients = query.data.filter(row => row.kind === "consulting");
  return <section className="space-y-6">
    <dl className="grid grid-cols-2 gap-4 lg:grid-cols-3">
      {STATUSES.map(status => <div key={status} className="border-b border-border py-3">
        <dt className="text-muted-foreground">{status === "자료 요청" ? "승인 · 자료 요청" : status}</dt>
        <dd className="mt-2 text-2xl font-bold">{clients.filter(row => row.status === status).length}건</dd>
      </div>)}
    </dl>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-bold">업체별 진행 상태 · 약속</h2>
      <Button variant="outline" asChild><Link to="/admin/applications">신청 접수·승인 관리</Link></Button>
    </div>
    {!clients.length ? <p>접수된 컨설팅 신청이 없습니다.</p> : <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left">
        <thead className="bg-secondary"><tr>{["업체명 · 신청번호", "진행 상태", "약속 일정", "상세"].map(label => <th key={label} className="p-3">{label}</th>)}</tr></thead>
        <tbody>{clients.map(row => <tr key={row.id} className="border-b border-border align-top">
          <td className="p-3"><strong>{displayName(row)}</strong><span className="mt-1 block text-sm text-muted-foreground">{row.application_number}</span></td>
          <td className="p-3"><StatusBadge value={row.status === "자료 요청" ? "승인 · 자료 요청" : row.status} /></td>
          <td className="p-3">{publicAppointments(row.consultation_schedule).length ? publicAppointments(row.consultation_schedule).map(event => <p key={event.kind} className="mb-2"><span className="block text-sm text-muted-foreground">{event.label}{event.done ? " · 완료" : ""}</span>{appointmentDisplay(event.at)}</p>) : "약속 미정"}</td>
          <td className="p-3"><Button variant="link" asChild><Link to="/admin/applications/$id" params={{ id: row.id }}>상세 보기</Link></Button></td>
        </tr>)}</tbody>
      </table>
    </div>}
    <ContactInquiryList />
  </section>;
}