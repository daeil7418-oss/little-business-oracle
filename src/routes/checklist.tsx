import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Printer } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { useBusinessState } from "@/components/business-context";
import { getMyChecklist, updateChecklistItem } from "@/lib/diagnosis.functions";
import { AUDIENCE_CHECKLISTS, CHECKLIST_STATUSES, checklistProgress } from "@/lib/diagnosis";
import { PageContextImage } from "@/components/page-context-image";
import checklistImage from "@/assets/startup-checklist.jpg.asset.json";

export const Route = createFileRoute("/checklist")({
  ssr: false,
  head: () => ({ meta: [
    { title: "실행 체크리스트 | 더 위드 사장님나침반" },
    { name: "description", content: "내 창업 준비 과정을 한 단계씩 확인하세요." },
    { property: "og:title", content: "실행 체크리스트 | 더 위드 사장님나침반" },
    { property: "og:description", content: "내 창업 준비 과정을 한 단계씩 확인하세요." },
    { property: "og:image", content: checklistImage.url }, { name: "twitter:image", content: checklistImage.url },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Checklist,
});

function Checklist() {
  const { user } = useBusinessState();
  const [audience, setAudience] = useState<"startup" | "owner">("startup");
  return <SiteShell><section className="home-section"><div className="home-container site-narrow">
    <p className="home-eyebrow">실행 체크리스트</p><h1 className="site-page-title">내 사업 준비와 관리, 하나씩 체크해요.</h1>
    <PageContextImage src={checklistImage.url} alt="창업 준비 목록을 한 항목씩 확인하는 안내 이미지" />
    <div className="site-button-row" role="group" aria-label="체크리스트 유형"><Button variant={audience === "startup" ? "default" : "outline"} aria-pressed={audience === "startup"} onClick={() => setAudience("startup")}>예비창업자</Button><Button variant={audience === "owner" ? "default" : "outline"} aria-pressed={audience === "owner"} onClick={() => setAudience("owner")}>기존 자영업자</Button><Button variant="outline" onClick={() => window.print()}><Printer /> 인쇄·PDF 저장</Button></div>
    {user ? <Items key={audience + user.id} audience={audience} userId={user.id} /> : <GuestItems key={audience} audience={audience} />}
  </div></section></SiteShell>;
}

function Items({ audience, userId }: { audience: "startup" | "owner"; userId: string }) {
  const [createError, setCreateError] = useState("");
  const load = useServerFn(getMyChecklist);
  const save = useServerFn(updateChecklistItem);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["my-checklist", userId, audience], queryFn: () => load({ data: { audience } }) });
  const m = useMutation({ mutationFn: (d: { id: string; done: boolean; status: (typeof CHECKLIST_STATUSES)[number]; targetDate: string }) => save({ data: d }), onSettled: () => qc.invalidateQueries({ queryKey: ["my-checklist", userId, audience] }) });
  type Change = { id: string; done: boolean; status: (typeof CHECKLIST_STATUSES)[number]; targetDate: string };
  const change = async (d: Change) => { await qc.cancelQueries({ queryKey: ["my-checklist", userId, audience] }); qc.setQueryData(["my-checklist", userId, audience], (old: typeof q.data) => old?.map((i) => i.id === d.id ? { ...i, done: d.done, status: d.done ? "완료" : d.status, target_date: d.targetDate || null } : i)); m.mutate(d); };
  if (q.isLoading) return <p>불러오는 중이에요…</p>;
  if (q.isError || !q.data) return <p className="dx-error" role="alert">체크리스트를 불러오지 못했어요. 새로고침해 주세요.</p>;
  const items = q.data;
  async function create() {
    const { error } = await supabase.from("action_checklists").insert(AUDIENCE_CHECKLISTS[audience].map((title, sort_order) => ({ title, sort_order, user_id: userId, audience })));
    if (error) { setCreateError("체크리스트를 저장하지 못했어요. 다시 시도해 주세요."); return; }
    await qc.invalidateQueries({ queryKey: ["my-checklist", userId, audience] });
  }
  if (!items.length) return <div className="dx-card"><ul className="list-disc pl-6">{AUDIENCE_CHECKLISTS[audience].map(title => <li key={title}>{title}</li>)}</ul><Button size="lg" onClick={() => void create()}>내 체크리스트 만들기</Button>{createError && <p role="alert">{createError}</p>}</div>;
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

function GuestItems({ audience }: { audience: "startup" | "owner" }) {
  const [checked, setChecked] = useState<string[]>([]);
  useEffect(() => {
    try { const values: unknown = JSON.parse(localStorage.getItem(`thewith-checklist-${audience}`) || "[]"); if (Array.isArray(values)) setChecked(values.filter((v): v is string => typeof v === "string")); } catch { /* Browser storage may be unavailable. */ }
  }, [audience]);
  const titles = AUDIENCE_CHECKLISTS[audience];
  const progress = checklistProgress(titles.map(title => ({ done: checked.includes(title) })));
  const [storageError, setStorageError] = useState(false);
  function toggle(title: string) {
    const next = checked.includes(title) ? checked.filter(v => v !== title) : [...checked, title];
    setChecked(next);
    try { localStorage.setItem(`thewith-checklist-${audience}`, JSON.stringify(next)); } catch { setStorageError(true); }
  }
  return <div className="dx-card"><p>진행률 {progress}% · {titles.filter(t => checked.includes(t)).length} / {titles.length} 완료</p><p className="dx-help">비회원은 이 기기의 브라우저에만 저장합니다. 다른 기기에서도 보려면 로그인해 새 체크리스트를 만드세요.</p><ul className="site-checklist">{titles.map(title => <li key={title} className={checked.includes(title) ? "done" : ""}><label className="site-check"><input type="checkbox" checked={checked.includes(title)} onChange={() => toggle(title)} /><span>{title}</span></label></li>)}</ul>{storageError && <p role="alert">이 브라우저에서는 저장할 수 없어요. 인쇄해서 보관해 주세요.</p>}<Button variant="outline" asChild><Link to="/auth">로그인 / 회원가입</Link></Button></div>;
}
