import { ReportDownloads } from "@/components/report-downloads";
import { ServicePriceManager } from "@/components/service-price-manager";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { requireOperator } from "@/lib/operator-guard";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { listDiagnostics, updateDiagnosis, updateProduct } from "@/lib/diagnosis.functions";
import { serviceProductsQuery } from "@/lib/service-products-query";
import { OperatorChecklists } from "@/components/operator-checklists";
import { CustomerReviewManager } from "@/components/customer-review-manager";
import { ConsentRecord } from "@/components/consent-record";

export const Route = createFileRoute("/admin/diagnostics")({
  ssr: false,
  beforeLoad: requireOperator,
  head: () => ({ meta: [
    { title: "상담·상품·후기 관리 | 더 위드 사장님나침반" },
    { name: "description", content: "운영자 전용 창업 진단 신청, 상담, 상품 및 실제 고객 후기 관리 화면입니다." },
    { property: "og:title", content: "상담·상품·후기 관리 | 더 위드 사장님나침반" },
    { property: "og:description", content: "운영자 전용 상담·상품·실제 고객 후기 관리." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: Admin,
});

type Row = Awaited<ReturnType<typeof listDiagnostics>>[number];

function Admin() {
  const load = useServerFn(listDiagnostics);
  const q = useQuery({ queryKey: ["admin-diagnostics"], queryFn: () => load() });
  const [open, setOpen] = useState<string | null>(null);
  const rows = q.data ?? [];
  const count = (s: string) => rows.filter((r) => r.status === s).length;
  const selected = rows.find((r) => r.id === open);
  return <SiteShell><section className="home-section"><div className="home-container">
    <p className="home-eyebrow">관리자 전용</p><h1 className="site-page-title">창업 진단 · 상담 신청 관리</h1>
    <p><Link to="/admin/applications" className="underline">컨설팅·강의 신청 관리로 이동</Link></p>
    <div className="site-stat-grid">
      <div><span>승인 대기</span><strong>{count("승인 대기")}</strong></div>
      <div><span>전체 고객 수</span><strong>{new Set(rows.map((r) => r.phone)).size}</strong></div>
      <div><span>자료 요청</span><strong>{count("자료 요청")}</strong></div>
      <div><span>분석 중</span><strong>{count("분석 중")}</strong></div>
      <div><span>리포트 준비 완료</span><strong>{count("리포트 준비 완료")}</strong></div>
    </div>
    <h2 className="site-sub">고객 목록</h2>
    {q.isLoading ? <p>불러오는 중…</p> : q.isError ? <p className="dx-error">목록을 불러오지 못했어요.</p> : !rows.length ? <p>아직 들어온 신청이 없어요.</p> :
      <div className="site-table-wrap"><table className="site-table"><thead><tr><th>신청일</th><th>이름</th><th>연락처</th><th>상담 방식</th><th>희망 일정</th><th>상태</th><th></th></tr></thead><tbody>
        {rows.map((r) => <tr key={r.id}><td>{r.created_at.slice(0, 10)}</td><td>{r.name}</td><td>{r.phone}</td><td>{r.consult_method}</td><td>{[r.preferred_date, r.preferred_time].filter(Boolean).join(" ") || "-"}</td><td>{r.status}</td><td><Button size="sm" variant="outline" onClick={() => setOpen(open === r.id ? null : r.id)}>{open === r.id ? "닫기" : "상세 보기"}</Button></td></tr>)}
      </tbody></table></div>}
    {selected && <Detail key={selected.id} row={selected} />}
    <h2 className="site-sub">서비스 상품 관리</h2>
    <Products />
    <ServicePriceManager />
    <CustomerReviewManager />
    <OperatorChecklists />
  </div></section></SiteShell>;
}

function Detail({ row }: { row: Row }) {
  const save = useServerFn(updateDiagnosis);
  const qc = useQueryClient();
  const [note, setNote] = useState(row.admin_note);
  const m = useMutation({ mutationFn: () => save({ data: { id: row.id, adminNote: note } }), onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-diagnostics"] }) });
  return <div className="dx-card site-detail"><h3>{row.name} 님 상세</h3>
    <dl className="dx-summary">
      <div><dt>신청번호</dt><dd>{row.application_number}</dd></div>
      <div><dt>연락처</dt><dd>{row.phone}{row.email ? ` · ${row.email}` : ""}</dd></div>
      <div><dt>상담 지역</dt><dd>{row.consult_region || "-"}</dd></div>
      <div><dt>문의 내용</dt><dd>{row.message || "-"}</dd></div>
      {row.summary ? row.summary.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>) : <div><dt>진단</dt><dd>진단 내용을 읽을 수 없어요.</dd></div>}
    </dl>
    <ConsentRecord value={row.consent_record} />
    <p>진행 상태: <strong>{row.status}</strong></p>
    {row.applicationId && <div className="site-button-row"><Button asChild><Link to="/admin/applications/$id" params={{ id: row.applicationId }}>신청 검토 · 약속 일정 · 분석 관리</Link></Button><Button variant="outline" asChild><Link to="/dashboard" search={{ client: row.applicationId }}>이 고객 대시보드</Link></Button></div>}
    <label className="dx-field dx-text">상담 내용 기록 · 메모<textarea rows={4} value={note} onChange={(e) => setNote(e.target.value)} /></label>
    <Button size="lg" disabled={m.isPending} onClick={() => m.mutate()}>{m.isPending ? "저장 중…" : "저장"}</Button>
    {m.isSuccess && <p role="status">저장했어요.</p>}{m.isError && <p className="dx-error">저장하지 못했어요.</p>}
    <ReportDownloads key={`${row.id}-${row.updated_at}`} source={{ kind: "diagnosis", id: row.id }} report={{ businessName: row.name, industry: "상담 진단", confirmedAt: row.updated_at, areas: (row.summary ?? []).map(s => ({ label: s.label, opinion: s.value })), consultantComment: row.admin_note || "상담 분석 기록 없음", sales: [], inventory: [] }} />
  </div>;
}

function Products() {
  const q = useQuery(serviceProductsQuery);
  if (q.isError || q.data?.error) return <p role="alert">상품 안내를 불러오지 못했습니다. <Button variant="link" onClick={() => void q.refetch()}>다시 불러오기</Button></p>;
  if (!q.data) return <p>불러오는 중…</p>;
  return <div className="site-product-grid">{q.data.products.map((p) => <ProductEditor key={p.id} p={p} />)}</div>;
}
function ProductEditor({ p }: { p: { id: string; name: string; summary: string; details: string; price_label: string } }) {
  const save = useServerFn(updateProduct);
  const qc = useQueryClient();
  const [f, setF] = useState({ name: p.name, summary: p.summary, details: p.details, priceLabel: p.price_label });
  const m = useMutation({ mutationFn: () => save({ data: { id: p.id, ...f } }), onSuccess: () => qc.invalidateQueries({ queryKey: ["service-products"] }) });
  return <div className="dx-card">
    <label className="dx-field dx-text">상품 이름<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
    <label className="dx-field dx-text">한 줄 설명<input value={f.summary} onChange={(e) => setF({ ...f, summary: e.target.value })} /></label>
    <label className="dx-field dx-text">상세 내용 (· 로 구분)<textarea rows={3} value={f.details} onChange={(e) => setF({ ...f, details: e.target.value })} /></label>
    <label className="dx-field dx-text">가격 표시<input value={f.priceLabel} onChange={(e) => setF({ ...f, priceLabel: e.target.value })} /></label>
    <Button disabled={m.isPending || !f.name.trim() || !f.priceLabel.trim()} onClick={() => m.mutate()}>{m.isPending ? "저장 중…" : `${p.name} 저장`}</Button>
    {m.isSuccess && <p role="status">저장했어요.</p>}{m.isError && <p className="dx-error">저장하지 못했어요.</p>}
  </div>;
}
