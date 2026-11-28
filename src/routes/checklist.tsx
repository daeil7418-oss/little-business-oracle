import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { useBusinessState } from "@/components/business-context";
import { getMyChecklist, updateChecklistItem } from "@/lib/diagnosis.functions";
import { CHECKLIST_STATUSES, checklistProgress } from "@/lib/diagnosis";
import { PageContextImage } from "@/components/page-context-image";
import checklistImage from "@/assets/startup-checklist.jpg.asset.json";

export const Route = createFileRoute("/checklist")({
  ssr: false,
  head: () => ({ meta: [
    { title: "실행 체크리스트 | 더 위드 사장님나침반" },
    { name: "description", content: "내 창업 준비 과정을 한 단계씩 확인하세요." },
    { property: "og:title", content: "실행 체크리스트 | 더 위드 사장님나침반" },
    { property: "og:description", content: "내 창업 준비 과정을 한 단계씩 확인하세요." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Checklist,
});

function Checklist() {
  const { user } = useBusinessState();
  return <SiteShell><section className="home-section"><div className="home-container site-narrow">
    <p className="home-eyebrow">실행 체크리스트</p><h1 className="site-page-title">창업 준비, 하나씩 체크해요.</h1>
    <PageContextImage src={checklistImage.url} alt="창업 준비 목록을 한 항목씩 확인하는 안내 이미지" />
    {user ? <Items /> : <div className="dx-card"><p>내 체크리스트는 로그인한 뒤에 저장하고 볼 수 있어요.</p><Button size="lg" asChild><Link to="/auth">로그인 / 회원가입</Link></Button></div>}
  </div></section></SiteShell>;
}

function Items() {
  const load = useServerFn(getMyChecklist);
  const save = useServerFn(updateChecklistItem);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["my-checklist"], queryFn: () => load() });
  const m = useMutation({ mutationFn: (d: { id: string; done: boolean; status: (typeof CHECKLIST_STATUSES)[number]; targetDate: string }) => save({ data: d }), onSettled: () => qc.invalidateQueries({ queryKey: ["my-checklist"] }) });
  type Change = { id: string; done: boolean; status: (typeof CHECKLIST_STATUSES)[number]; targetDate: string };
  const change = (d: Change) => { qc.setQueryData(["my-checklist"], (old: typeof q.data) => old?.map((i) => i.id === d.id ? { ...i, done: d.done, status: d.done ? "완료" : d.status, target_date: d.targetDate || null } : i)); m.mutate(d); };
  if (q.isLoading) return <p>불러오는 중이에요…</p>;
  if (q.isError || !q.data) return <p className="dx-error" role="alert">체크리스트를 불러오지 못했어요. 새로고침해 주세요.</p>;
  const items = q.data;
  return <div className="dx-card">
    <div className="dx-progress"><div className="dx-progress-text"><strong>진행률 {checklistProgress(items)}%</strong><span>{items.filter((i) => i.done).length} / {items.length} 완료</span></div><div className="dx-bar"><span style={{ width: `${checklistProgress(items)}%` }} /></div></div>
    {m.isError && <p className="dx-error" role="alert">저장하지 못했어요. 다시 눌러 주세요.</p>}
    <ul className="site-checklist">{items.map((i) => { const base = { id: i.id, done: i.done, status: i.status as (typeof CHECKLIST_STATUSES)[number], targetDate: i.target_date ?? "" }; return <li key={i.id} className={i.done ? "done" : ""}>
      <label className="site-check"><input type="checkbox" checked={i.done} onChange={(e) => change({ ...base, done: e.target.checked, status: e.target.checked ? "완료" : "진행 중" })} /><span>{i.title}</span></label>
      <div className="site-check-meta">
        <label>진행 상태<select value={i.status} onChange={(e) => change({ ...base, status: e.target.value as never, done: e.target.value === "완료" })}>{CHECKLIST_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label>목표 날짜<input type="date" value={i.target_date ?? ""} onChange={(e) => change({ ...base, targetDate: e.target.value })} /></label>
      </div>
      {i.admin_note && <p className="site-note">담당자 메모: {i.admin_note}</p>}
    </li>; })}</ul>
  </div>;
}
