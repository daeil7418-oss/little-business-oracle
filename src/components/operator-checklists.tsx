import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { listOperatorChecklists, saveChecklistNote } from "@/lib/operator-checklists.functions";

export function OperatorChecklists() {
  const load = useServerFn(listOperatorChecklists);
  const q = useQuery({ queryKey: ["operator-checklists"], queryFn: () => load() });
  const [owner, setOwner] = useState("");
  const rows = q.data ?? [];
  const owners = [...new Set(rows.map(row => row.user_id))];
  return <section className="mt-8 border-t border-border pt-6">
    <h2 className="site-sub">회원 실행 체크리스트 · 담당자 메모</h2>
    {q.isLoading ? <p>불러오는 중…</p> : q.isError ? <p role="alert">체크리스트를 불러오지 못했어요.</p> : !rows.length ? <p>회원이 만든 체크리스트가 아직 없습니다.</p> : <>
      <label className="dx-field">회원 식별번호<select aria-label="회원 식별번호" value={owner} onChange={e => setOwner(e.target.value)}><option value="">회원을 선택하세요</option>{owners.map(id => <option key={id} value={id}>{id}</option>)}</select></label>
      {rows.filter(row => row.user_id === owner).map(row => <ChecklistNote key={row.id} row={row} />)}
    </>}
  </section>;
}
function ChecklistNote({ row }: { row: Awaited<ReturnType<typeof listOperatorChecklists>>[number] }) {
  const [note, setNote] = useState(row.admin_note);
  const save = useServerFn(saveChecklistNote);
  const qc = useQueryClient();
  const m = useMutation({ mutationFn: () => save({ data: { id: row.id, note } }), onSuccess: async () => {
    await Promise.all([qc.invalidateQueries({ queryKey: ["operator-checklists"] }), qc.invalidateQueries({ queryKey: ["my-checklist"] })]);
  } });
  return <div className="my-5 border-b border-border pb-5"><p><strong>{row.title}</strong> · {row.done ? "완료" : "미완료"}</p><label className="dx-field">담당자 메모<textarea rows={2} maxLength={2000} value={note} onChange={e => setNote(e.target.value)} /></label><Button variant="outline" disabled={m.isPending} onClick={() => m.mutate()}>메모 저장</Button>{m.isSuccess && <p role="status">저장했어요.</p>}{m.isError && <p role="alert">저장하지 못했어요.</p>}</div>;
}