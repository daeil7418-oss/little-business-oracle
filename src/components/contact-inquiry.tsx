import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { contactInquirySchema } from "@/lib/contact-inquiry";
import { listContactInquiries, markContactInquiry, submitContactInquiry } from "@/lib/contact-inquiry.functions";

const field = "mt-2 w-full rounded-md border border-input bg-background px-4 py-3 text-lg";

export function ContactInquiryForm() {
  const submit = useServerFn(submitContactInquiry);
  const [form, setForm] = useState({ name: "", phone: "", message: "", consent: false });
  const [problem, setProblem] = useState("");
  const mutation = useMutation({ mutationFn: (data: unknown) => submit({ data }) });
  if (mutation.isSuccess) return <p role="status" className="text-lg font-bold">문의가 접수되었습니다. 접수 순서대로 1~2일 안에 남겨 주신 연락처로 연락드립니다.</p>;
  return <form className="grid gap-4" noValidate onSubmit={e => {
    e.preventDefault();
    const parsed = contactInquirySchema.safeParse(form);
    if (!parsed.success) { setProblem(parsed.error.issues[0]?.message ?? "입력 내용을 확인해 주세요."); return; }
    setProblem(""); mutation.mutate(parsed.data);
  }}>
    <label className="font-bold">이름<input className={field} value={form.name} maxLength={50} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
    <label className="font-bold">연락처<input className={field} inputMode="tel" placeholder="010-1234-5678" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></label>
    <label className="font-bold">문의 내용<textarea className={field} rows={5} maxLength={1000} placeholder="궁금한 점, 일정 변경 등을 편하게 적어 주세요." value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></label>
    <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 size-5" checked={form.consent} onChange={e => setForm({ ...form, consent: e.target.checked })} /><span>답변 연락을 위해 이름·연락처·문의 내용을 수집하며, 문의 처리 후 1년간 보관합니다. 이에 동의합니다. (필수)</span></label>
    {(problem || mutation.isError) && <p role="alert" className="text-destructive">{problem || "문의를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요."}</p>}
    <Button type="submit" size="lg" disabled={mutation.isPending}>{mutation.isPending ? "접수 중…" : "문의 접수하기"}</Button>
  </form>;
}

export function ContactInquiryList() {
  const list = useServerFn(listContactInquiries);
  const mark = useServerFn(markContactInquiry);
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ["operator", "contact-inquiries"], queryFn: () => list() });
  const toggle = useMutation({ mutationFn: (data: { id: string; handled: boolean }) => mark({ data }), onSuccess: () => qc.invalidateQueries({ queryKey: ["operator", "contact-inquiries"] }) });
  return <section className="space-y-4">
    <h2 className="text-xl font-bold">문의 접수 목록</h2>
    {query.isPending ? <p role="status">문의를 불러오는 중…</p> : query.isError ? <p role="alert">문의를 불러오지 못했습니다. <Button variant="link" onClick={() => void query.refetch()}>다시 불러오기</Button></p> : !query.data.length ? <p>접수된 문의가 없습니다.</p> :
      <ul className="space-y-3">{query.data.map(row => <li key={row.id} className="border-b border-border pb-3">
        <p><strong>{row.name}</strong> · {row.phone} · <span className="text-muted-foreground">{new Date(row.created_at).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}</span></p>
        <p className="mt-1 whitespace-pre-wrap">{row.message}</p>
        <Button variant="outline" size="sm" className="mt-2" disabled={toggle.isPending} onClick={() => toggle.mutate({ id: row.id, handled: !row.handled })}>{row.handled ? "처리 완료 · 되돌리기" : "처리 완료로 표시"}</Button>
      </li>)}</ul>}
  </section>;
}
